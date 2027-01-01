import { questLessons } from '../../../server/quests';
import type { APIRoute } from 'astro';
import { and, desc, eq } from 'drizzle-orm';
import { getDb } from '../../../server/db';
import { signedInUser } from '../../../server/account';
import { lessonProgress, practiceEntry } from '../../../server/schema';
import { lessons } from '../../../server/lessons';

export const prerender = false;

export const GET: APIRoute = async ({ request }) => {
  try {
    const user = await signedInUser(request);
    if (!user) return Response.json({ error: 'Sign in to see your private practice.' }, { status: 401 });
    const db = getDb();
    const [entries, progress] = await Promise.all([
      db.select().from(practiceEntry).where(eq(practiceEntry.userId, user.id)).orderBy(desc(practiceEntry.practicedAt)),
      db.select().from(lessonProgress).where(eq(lessonProgress.userId, user.id)),
    ]);
    return Response.json({ user: { name: user.name, email: user.email }, entries, progress, lessons });
  } catch (error) {
    console.error('Could not load private practice data.', error);
    return Response.json({ error: 'Practice data is not available. Check the database setup.' }, { status: 503 });
  }
};

export const POST: APIRoute = async ({ request }) => {
  try {
    const user = await signedInUser(request);
    if (!user) return Response.json({ error: 'Sign in first.' }, { status: 401 });
    const body = await request.json().catch(() => null);
    if (!body || typeof body.lessonId !== 'string') {
      return Response.json({ error: 'That practice update is not valid.' }, { status: 400 });
    }
    const lesson = [...lessons, ...questLessons].find((item) => item.id === body.lessonId);
    if (!lesson) return Response.json({ error: 'Lesson not found.' }, { status: 404 });
    const db = getDb();
    const quest = questLessons.some(item => item.id === lesson.id);
    // Quest events have no planned minutes. The journal folds them into local calendar days.
    const event = (note: string) => ({
      id: 'quest:' + crypto.randomUUID(), userId: user.id, lessonId: lesson.id,
      lessonTitle: lesson.title, minutes: 0, practicedAt: new Date(), note,
    });
    if (quest && ['start','pause','reset'].includes(body.action)) {
      const entry = event(body.action);
      await db.insert(practiceEntry).values(entry);
      return Response.json({entry});
    }
    if (!Array.isArray(body.checked) || body.checked.some((i: unknown) => !Number.isInteger(i) || (i as number) < 0 || (i as number) >= lesson.steps.length)) {
      return Response.json({ error: 'That practice update is not valid.' }, { status: 400 });
    }
    const checked = [...new Set(body.checked as number[])].sort((a, b) => a - b);
    const [existing] = await db.select().from(lessonProgress).where(and(eq(lessonProgress.userId, user.id), eq(lessonProgress.lessonId, lesson.id)));
    const wasComplete = Boolean(existing?.completedAt);
    const completed = checked.length >= lesson.steps.length;
    const completedAt = existing?.completedAt ?? (completed ? new Date() : null);
    await db.insert(lessonProgress).values({ id: crypto.randomUUID(), userId: user.id, lessonId: lesson.id, checked, completedAt, updatedAt: new Date() })
      .onConflictDoUpdate({ target: [lessonProgress.userId, lessonProgress.lessonId], set: { checked, completedAt, updatedAt: new Date() } });
    if (quest) {
      const previous = existing?.checked ?? [];
      const added = checked.filter(i => !previous.includes(i));
      const removed = previous.filter(i => !checked.includes(i));
      if (added.length || removed.length) {
        const entry = event(JSON.stringify({added, removed, count:checked.length}));
        await db.insert(practiceEntry).values(entry);
        return Response.json({ok:true, checked, completed, entry});
      }
    } else if (completed && !wasComplete) {
      await db.insert(practiceEntry).values({ id: crypto.randomUUID(), userId: user.id, lessonId: lesson.id, lessonTitle: lesson.title, minutes: lesson.duration, practicedAt: new Date() });
    }
    return Response.json({ ok: true, checked, completed });
  } catch (error) {
    console.error('Could not save practice progress.', error);
    return Response.json({ error: 'Could not save that update.' }, { status: 503 });
  }
};
