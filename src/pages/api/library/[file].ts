import { get, put, issueSignedToken, presignUrl } from '@vercel/blob';
import { ADMIN_EMAIL } from 'astro:env/server';
import type { APIRoute } from 'astro';
import { createHash } from 'node:crypto';
import { signedInUser } from '../../../server/account';

const recordings = new Map([
  ['back-at-the-chicken-shack.mp3', {type:'audio/mpeg', size:19352599, artist:'jimmy-smith', folder:'back-at-the-chicken-shack'}],
  ['dreamer.mp3', {type:'audio/mpeg', size:8408431, artist:'supertramp', folder:'dreamer'}],
  ['riders-on-the-storm.mp3', {type:'audio/mpeg', size:17415358, artist:'the-doors', folder:'riders-on-the-storm'}],
  ['iambic-5-poetry.mp4', {type:'video/mp4', size:8114403, artist:'squarepusher', folder:'iambic-5-poetry'}],
  ['iambic-5-poetry.mp3', {type:'audio/mpeg', size:13268158, artist:'squarepusher', folder:'iambic-5-poetry'}],
  ['resistance-spor-remix.mp4', {type:'video/mp4', size:20468932, artist:'muse', folder:'resistance-spor-remix'}],
  ['resistance-spor-remix.mp3', {type:'audio/mpeg', size:11295484, artist:'muse', folder:'resistance-spor-remix'}],
  ['saga-of-harrison-crabfeathers.mp4', {type:'video/mp4', size:9060724, artist:'dave-anderson-trio', folder:'saga-of-harrison-crabfeathers'}],
  ['saga-of-harrison-crabfeathers.mp3', {type:'audio/mpeg', size:10612120, artist:'dave-anderson-trio', folder:'saga-of-harrison-crabfeathers'}],
  ['funky-jam.mp4', {type:'video/mp4', size:20576737, artist:'thiago-gomes', folder:'funky-jam'}],
  ['funky-jam.mp3', {type:'audio/mpeg', size:3137965, artist:'thiago-gomes', folder:'funky-jam'}],
  ['smooth-criminal-remix.mp4', {type:'video/mp4', size:31950075, artist:'haywyre', folder:'smooth-criminal-remix'}],
  ['smooth-criminal-remix.mp3', {type:'audio/mpeg', size:9963146, artist:'haywyre', folder:'smooth-criminal-remix'}],
  ['firewood.mp3', {type:'audio/mpeg', size:5548573, artist:'siskyou', folder:'firewood'}],
]);

const recordingPath = (media: {artist:string; folder:string}, file:string) => [media.artist,media.folder,file].join('/');

// Authorize a single private upload without proxying a large video through the app.
export const POST: APIRoute = async ({request,params,url}) => {
  const user = await signedInUser(request);
  if (!user || !ADMIN_EMAIL || user.email.toLowerCase() !== ADMIN_EMAIL.toLowerCase() ||
      request.headers.get('origin') !== url.origin) return new Response(null,{status:403});
  const file = params.file ?? '';
  const media = recordings.get(file);
  if (!media) return new Response(null,{status:404});
  const scope = {pathname:recordingPath(media,file),validUntil:Date.now()+300000,
    allowedContentTypes:[media.type],maximumSizeInBytes:media.size};
  const token = await issueSignedToken({...scope,operations:['put']});
  const upload = await presignUrl(token,{...scope,operation:'put',access:'private',allowOverwrite:false,addRandomSuffix:false});
  return Response.json(upload,{headers:{'Cache-Control':'private, no-store'}});
};

const originals = new Map([
  ['main-loop.json', { type: 'application/json', size: 1364, hash: '7dfe9d947012e0845db252277b0b33edc5ac982949a64a512798c743da36207c' }],
  ['main-loop.pdf', { type: 'application/pdf', size: 19037, hash: '1dae9ca43b450840b01cdba2951f128a710be4285e4489a14833109a019b56a7' }],
  ['main-loop.mid', { type: 'audio/midi', size: 232, hash: '29981c36f0961ee14ff52e62a8839541e2ccab5e680baadcd67bc98daefb0ed6' }],
  ['recording.mp3', { type: 'audio/mpeg', size: 2056228, hash: '5182bf12b64d1220b12c6f7aa22240756c257ec12f997aa98154925100b8e4b6' }],
  ['drums.pdf', { type: 'application/pdf', size: 49751, hash: '4ce5d5a011d569bec097aa0b8abf0b017b905435d6b0921e87618f00b2d4513a' }],
]);

// Only the owner can restore a missing original. Never replace an existing file.
export const PUT: APIRoute = async ({ request, params, url }) => {
  const user = await signedInUser(request);
  if (!user || !ADMIN_EMAIL || user.email.toLowerCase() !== ADMIN_EMAIL.toLowerCase() ||
      request.headers.get('origin') !== url.origin) return new Response(null,{status:403});
  const original = originals.get(params.file ?? '');
  if (!original || Number(request.headers.get('content-length')) !== original.size) return new Response(null,{status:400});
  const bytes = await request.arrayBuffer();
  if (createHash('sha256').update(new Uint8Array(bytes)).digest('hex') !== original.hash) return new Response(null,{status:422});
  await put('samashi/ugly-sweater/'+params.file, bytes, {
    access:'private', contentType:original.type, addRandomSuffix:false, allowOverwrite:false
  });
  return new Response(null,{status:201});
};

export const GET: APIRoute = async ({ request, params, url }) => {
  const headers = new Headers({'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'});
  const user = await signedInUser(request);
  if (!user || !ADMIN_EMAIL || user.email.toLowerCase() !== ADMIN_EMAIL.toLowerCase()) return new Response(null,{status:401,headers});
  const file = params.file ?? '';
  const media = recordings.get(file);
  const original = media ?? originals.get(file);
  if (!original) return new Response(null,{status:404,headers});
  const pathname = media ? recordingPath(media,file) : 'samashi/ugly-sweater/'+file;
  const filename = (media ? media.artist+'-' : 'ugly-sweater-samashi-')+file;
  const size = original.size;
  const range = request.headers.get('range')?.match(/^bytes=(\d*)-(\d*)$/);
  const start = range && range[1] ? Number(range[1]) : range ? Math.max(0,size-Number(range[2])) : 0;
  const end = range?.[1] && range[2] ? Math.min(size-1,Number(range[2])) : size-1;
  if (start > end) {
    headers.set('Content-Range','bytes */'+size);
    return new Response(null,{status:416,headers});
  }
  const result = await get(pathname,{access:'private',abortSignal:request.signal,
    headers:range ? {Range:`bytes=${start}-${end}`} : {}});
  if (!result?.stream) return new Response(null,{status:404,headers});
  headers.set('Content-Type',original.type);
  headers.set('Accept-Ranges','bytes');
  if (url.searchParams.has('download')) headers.set('Content-Disposition','attachment; filename="'+filename+'"');
  const partial = result.headers.get('content-range');
  if (partial) headers.set('Content-Range',partial);
  if (result.blob.size != null && result.blob.size > 0) headers.set('Content-Length',String(result.blob.size));
  return new Response(result.stream,{status:partial ? 206 : 200,headers});
};
