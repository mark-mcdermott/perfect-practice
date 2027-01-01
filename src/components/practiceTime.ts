import type { Entry } from './ProgressPage';
import { questLessons, trackFor } from '../server/quests';

export type ClockAction = 'start' | 'pause' | 'reset';
export function digital(minutes: number) {
  const value = Math.floor(minutes * 60 + 1e-7);
  const parts = [Math.floor(value / 60) % 60, value % 60];
  if (value >= 3600) parts.unshift(Math.floor(value / 3600));
  return parts.map(n => String(n).padStart(2, '0')).join(':');
}
export function duration(minutes: number) {
  const seconds = Math.floor(minutes * 60 + 1e-7);
  if (!seconds) return minutes ? '<1s' : '0 min';
  const h = Math.floor(seconds / 3600), m = Math.floor(seconds / 60) % 60, s = seconds % 60;
  return [h && h+'h', m && m+(h || s ? 'm' : ' min'), s && s+'s'].filter(Boolean).join(' ');
}

type Day = { entry: Entry; ms: number; steps: Set<number>; count: number };
export function practiceLog(events: Entry[], now: number) {
  const days = new Map<string,Day>();
  const entries: Entry[] = [];
  const running = new Map<string,Entry>();
  const today = new Date(now).setHours(0,0,0,0);
  function day(event: Entry, time: number) {
    const key = event.lessonId + ':' + new Date(time).setHours(0,0,0,0);
    let row = days.get(key);
    if (!row) {
      row = {entry: {...event, id:key, practicedAt:new Date(time).toISOString(), note:''}, ms:0, steps:new Set(), count:0};
      days.set(key,row);
    }
    return row;
  }
  function accrue(event: Entry, end: number) {
    let from = Date.parse(event.practicedAt);
    while (from < end) {
      const until = Math.min(new Date(from).setHours(24,0,0,0), end);
      day(event,from).ms += until - from;
      from = until;
    }
  }
  for (const event of [...events].sort((a,b)=>Date.parse(a.practicedAt)-Date.parse(b.practicedAt))) {
    const {lessonId:id, note} = event;
    if (!event.id.startsWith('quest:')) { entries.push(event); continue; }
    const time = Date.parse(event.practicedAt);
    const started = running.get(id);
    if (note === 'start') {
      if (!started) running.set(id,event);
    } else if (note === 'pause' || note === 'reset') {
      if (started) accrue(started,time);
      running.delete(id);
      if (note === 'reset') {
        day(event,time).ms = 0;
        if (started) running.set(id,event);
      }
    } else {
      const {added,removed,count} = JSON.parse(note);
      const row = day(event,time);
      for (const step of added) row.steps.add(step);
      for (const step of removed) row.steps.delete(step);
      row.count = count;
    }
  }
  for (const event of running.values()) accrue(event,now);
  const minutes = new Map<string,number>();
  for (const {entry,ms,steps,count} of days.values()) {
    if (!ms && !steps.size) continue;
    const lesson = questLessons.find(l=>l.id===entry.lessonId);
    entry.minutes = ms/60000;
    if (Date.parse(entry.practicedAt)>=today) minutes.set(entry.lessonId,entry.minutes);
    if (lesson) {
      const phase = trackFor(lesson.id)?.phases[lesson.phase-1];
      const labels = [...steps].map(i=>'✓ '+lesson.exercises[i][0]).join(', ');
      entry.note = [phase, labels, labels && count+' of '+lesson.steps.length+' exercises complete'].filter(Boolean).join(' · ');
    }
    entries.push(entry);
  }
  entries.sort((a,b)=>Date.parse(b.practicedAt)-Date.parse(a.practicedAt));
  return {entries, minutes, running};
}
