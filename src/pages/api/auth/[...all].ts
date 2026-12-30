import type { APIRoute } from 'astro';
import { getAuth, provisionAdmin } from '../../../server/auth';

export const prerender = false;
const handle: APIRoute = async ({ request }) => {
  const path = new URL(request.url).pathname.replace(/^\/api\/auth/, '');
  if (path.startsWith('/sign-up')) return Response.json({ message: 'Public account creation is disabled.' }, { status: 404 });
  if (request.method === 'POST' && path === '/sign-in/email') {
    const body = await request.clone().json().catch(() => null);
    try {
      await provisionAdmin(body?.email, body?.password);
    } catch {
      console.error('The configured admin account could not be provisioned.');
      return Response.json({ message: 'Account setup failed. Please try again later.' }, { status: 503 });
    }
  }
  return getAuth().handler(request);
};
export const GET = handle;
export const POST = handle;
