import { getAuth } from './auth';

export async function signedInUser(request: Request) {
  const result = await getAuth().api.getSession({ headers: request.headers });
  return result?.user ?? null;
}
