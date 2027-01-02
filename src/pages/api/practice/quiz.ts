import type { APIRoute } from 'astro';
import { and, eq } from 'drizzle-orm';
import { getDb } from '../../../server/db';
import { signedInUser } from '../../../server/account';
import { quizReview } from '../../../server/schema';
import { cards, nextReview } from '../../../tr08Quiz';

const headers = {'Cache-Control':'private, no-store'};
export const GET: APIRoute = async ({request}) => {
  const user = await signedInUser(request);
  if (!user) return new Response(null,{status:401});
  const rows = await getDb().select().from(quizReview).where(eq(quizReview.userId,user.id));
  return Response.json(Object.fromEntries(rows.map(r=>[r.cardId,{stage:r.stage,due:r.due.getTime()}])),{headers});
};

export const POST: APIRoute = async ({request,url}) => {
  const user = await signedInUser(request);
  if (!user || request.headers.get('origin') !== url.origin) return new Response(null,{status:403});
  const body = await request.json().catch(()=>null);
  const card = cards.find(c=>c.id===body?.id);
  if (!card || !Array.isArray(body.answer) || body.answer.length > card.steps.length ||
    !body.answer.every((s:unknown)=>typeof s==='string' && [...card.steps,...card.extras].includes(s)))
    return new Response(null,{status:400});
  const correct = card.steps.length===body.answer.length && card.steps.every((s,i)=>s===body.answer[i]);
  const db = getDb();
  const [old] = await db.select().from(quizReview).where(and(eq(quizReview.userId,user.id),eq(quizReview.cardId,card.id)));
  const review = nextReview(old && {stage:old.stage,due:old.due.getTime()},correct,Date.now());
  const values = {stage:review.stage,due:new Date(review.due)};
  await db.insert(quizReview).values({userId:user.id,cardId:card.id,...values})
    .onConflictDoUpdate({target:[quizReview.userId,quizReview.cardId],set:values});
  return Response.json({correct,review},{headers});
};
