import type { APIRoute } from 'astro';
import { getAuth, provisionAdmin } from '../../../server/auth';

export const prerender = false;
const handle: APIRoute = async ({ request }) => {
  const path = new URL(request.url).pathname.replace(/^\/api\/auth/, '');
  if (path.startsWith('/sign-up')) return Response.json({ message: 'Public account creation is disabled.' }, { status: 404 });
  if (request.method === 'POST' && path === '/sign-in/email') {
    const body = await request.clone().json().catch(() => null);
    await provisionAdmin(body?.email, body?.password).catch((error: unknown) => {
      console.error('The configured admin account could not be provisioned.', error);
    });
  }
  return getAuth().handler(request);
};
export const GET = handle;
export const POST = handle;
