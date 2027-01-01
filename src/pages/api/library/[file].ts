import { get, put } from '@vercel/blob';
import { ADMIN_EMAIL } from 'astro:env/server';
import type { APIRoute } from 'astro';
import { createHash } from 'node:crypto';
import { signedInUser } from '../../../server/account';

const originals = new Map([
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
  const original = originals.get(params.file ?? '');
  if (!original) return new Response(null,{status:404,headers});
  const result = await get('samashi/ugly-sweater/'+params.file,{access:'private'});
  if (!result?.stream) return new Response(null,{status:404,headers});
  headers.set('Content-Type',original.type);
  headers.set('Accept-Ranges','bytes');
  if (url.searchParams.has('download')) headers.set('Content-Disposition','attachment; filename="ugly-sweater-samashi-'+params.file+'"');
  const range = request.headers.get('range')?.match(/^bytes=(\d+)-(\d*)$/);
  const size = original.size;
  if (range) {
    const start = Number(range[1]);
    const end = range[2] ? Math.min(size-1,Number(range[2])) : size-1;
    if (start > end) {
      await result.stream.cancel();
      headers.set('Content-Range','bytes */'+size);
      return new Response(null,{status:416,headers});
    }
    headers.set('Content-Range',`bytes ${start}-${end}/${size}`);
    headers.set('Content-Length',String(end-start+1));
    const body = start===0 && end===size-1 ? result.stream :
      (await new Response(result.stream).arrayBuffer()).slice(start,end+1);
    return new Response(body,{status:206,headers});
  }
  headers.set('Content-Length',String(size));
  return new Response(result.stream,{headers});
};
