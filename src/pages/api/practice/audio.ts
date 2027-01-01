import type { APIRoute } from 'astro';
import { del, get, list, issueSignedToken, presignUrl } from '@vercel/blob';
import { signedInUser } from '../../../server/account';

const validName = /^[\w-]+\/[a-f0-9-]{36}\.(webm|m4a|ogg|mp3|wav)$/;
const types = new Map([
  ['audio/webm','webm'], ['audio/mp4','m4a'], ['audio/x-m4a','m4a'],
  ['audio/ogg','ogg'], ['audio/mpeg','mp3'], ['audio/wav','wav'], ['audio/x-wav','wav'],
]);
const privateHeaders = {'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'};
const prefix = (userId:string) => 'practice-audio/'+Buffer.from(userId).toString('base64url')+'/';

export const POST: APIRoute = async ({request,url}) => {
  const user = await signedInUser(request);
  if (!user || request.headers.get('origin') !== url.origin) return new Response(null,{status:403});
  const {entry,type} = await request.json().catch(()=>null) ?? {};
  const ext = types.get(type);
  if (!ext || typeof entry !== 'string' || !/^[a-zA-Z0-9_:-]{1,160}$/.test(entry))
    return new Response(null,{status:400});
  const name = Buffer.from(entry).toString('base64url')+'/'+crypto.randomUUID()+'.'+ext;
  // Blob checks the extension's canonical MIME type as well as the browser type.
  const aliases: Record<string,string[]> = {
    webm:['video/webm'], m4a:['audio/mp4','audio/x-m4a','audio/m4a'],
    wav:['audio/wav','audio/x-wav'], ogg:['application/ogg'],
  };
  const scope = {pathname:prefix(user.id)+name,validUntil:Date.now()+300000,
    allowedContentTypes:[...new Set([type,...(aliases[ext] ?? [])])],maximumSizeInBytes:100*1024*1024};
  const token = await issueSignedToken({...scope,operations:['put']});
  const {presignedUrl} = await presignUrl(token,{...scope,operation:'put',access:'private',allowOverwrite:false,addRandomSuffix:false});
  return Response.json({name,presignedUrl},{headers:privateHeaders});
};

export const GET: APIRoute = async ({request,url}) => {
  const user = await signedInUser(request);
  if (!user) return new Response(null,{status:401});
  const root = prefix(user.id);
  const name = url.searchParams.get('file');
  if (!name) {
    const clips = [];
    let cursor: string | undefined;
    do {
      const page = await list({prefix:root,cursor});
      for (const blob of page.blobs) {
        const key = blob.pathname.slice(root.length);
        clips.push({name:key,entry:Buffer.from(key.split('/')[0],'base64url').toString(),date:blob.uploadedAt});
      }
      cursor = page.hasMore ? page.cursor : undefined;
    } while (cursor);
    return Response.json(clips.sort((a,b)=>a.date.getTime()-b.date.getTime()),{headers:privateHeaders});
  }
  if (!validName.test(name)) return new Response(null,{status:400});
  const range = request.headers.get('range');
  const file = await get(root+name,{access:'private',abortSignal:request.signal,
    headers:range ? {Range:range} : {}});
  if (!file?.stream) return new Response(null,{status:404});
  const headers = new Headers(privateHeaders);
  for (const key of ['content-range','content-length','content-type','accept-ranges']) {
    const value = file.headers.get(key);
    if (value) headers.set(key,value);
  }
  if (name.endsWith('.webm')) headers.set('content-type','audio/webm');
  return new Response(file.stream,{headers,status:headers.has('content-range') ? 206 : 200});
};

export const DELETE: APIRoute = async ({request,url}) => {
  const user = await signedInUser(request);
  if (!user || request.headers.get('origin') !== url.origin) return new Response(null,{status:403});
  const name = url.searchParams.get('file');
  if (!name || !validName.test(name)) return new Response(null,{status:400});
  await del(prefix(user.id)+name);
  return new Response(null,{status:204});
};
