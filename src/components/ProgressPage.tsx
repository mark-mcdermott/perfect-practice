import { duration } from './practiceTime';
import { trackFor } from '../server/quests';
import { useState } from 'react';
import { lessons, phaseNames } from '../server/lessons';

export type Entry = { id: string; lessonId: string; lessonTitle: string; minutes: number; note: string; practicedAt: string };
export type Progress = { lessonId: string; checked: number[]; completedAt: string | null };

export function practiceWeek(entries: Entry[], today: number, offset = 0) {
  const monday = new Date(today);
  monday.setDate(monday.getDate() - (monday.getDay() + 6) % 7 + offset * 7);
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(monday);
    date.setDate(date.getDate() + index);
    const end = new Date(date);
    end.setDate(end.getDate() + 1);
    const sessions = entries.filter(entry => {
      const time = Date.parse(entry.practicedAt);
      return time >= date.getTime() && time < end.getTime();
    });
    return { date, sessions, minutes: sessions.reduce((sum, entry) => sum + entry.minutes, 0) };
  });
}

type Props = {
  entries: Entry[]; progress: Progress[]; today: number; days: number; minutes: number;
  openLesson: (index: number) => void; openCurriculum: () => void;
};

export function ProgressPage({ entries, progress, today, days, minutes, openLesson, openCurriculum }: Props) {
  const [offset, setOffset] = useState(0);
  const week = practiceWeek(entries, today, offset);
  const total = week.reduce((sum, day) => sum + day.minutes, 0);
  const peak = Math.max(15, ...week.map(day => day.minutes));
  const completed = new Set(progress.filter(p => p.completedAt && !trackFor(p.lessonId)).map(p => p.lessonId));
  const next = lessons.findIndex(item => !completed.has(item.id));
  const range = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  const canGoBack = entries.some(entry => Date.parse(entry.practicedAt) < week[0].date.getTime());
  return <div className="library-page practice-report">
    <h1>Progress</h1>
    <dl className="report-totals">
      <div><dt>Days practiced</dt><dd>{days}</dd></div>
      <div><dt>Time logged</dt><dd>{duration(minutes)}</dd></div>
      <div><dt>Main lessons complete</dt><dd>{completed.size} <span>of {lessons.length}</span></dd></div>
    </dl>
    <div className="report-grid">
      <section className="card">
        <header><h2>{offset === 0 ? 'This week' : 'Practice week'}</h2>
          <div className="week-controls">
            <button aria-label="Previous week" disabled={!canGoBack} onClick={() => setOffset(offset - 1)}>←</button>
            <button aria-label="Next week" disabled={!offset} onClick={() => setOffset(offset + 1)}>→</button>
          </div>
        </header>
        <small aria-live="polite">{range.formatRange(week[0].date, week[6].date)} · {duration(total)}</small>
        <div className="report-bars">
          {week.map(({ date, minutes }) => <div key={date.getTime()} aria-current={date.getTime() === today ? 'date' : undefined}>
            <div><b style={{ height: minutes / peak * 80 + '%' }}>{minutes > 0 && <span title={duration(minutes)}>{minutes < 1 ? '<1' : Math.floor(minutes)}</span>}</b></div>
            <span>{date.toLocaleDateString('en-US', {weekday: 'short'})}</span>
          </div>)}
        </div>
      </section>
      <section className="card report-course">
        <header><h2>Curriculum</h2><button onClick={openCurriculum}>View all →</button></header>
        <small>{Math.round(100 * completed.size / lessons.length)}% complete</small>
        <div className="report-track" aria-hidden="true">
          {lessons.map(item => <i key={item.id} className={completed.has(item.id) ? 'done' : ''}/>)}
        </div>
        {next < 0 ? <strong>All lessons complete</strong> : <>
          <small>Up next · Lesson {next + 1}</small>
          <button className="next-practice" onClick={() => openLesson(next)}>{lessons[next].title} →</button>
          <small>{phaseNames[lessons[next].phase - 1]} · {lessons[next].duration} min</small>
        </>}
      </section>
    </div>
    <section className="report-journal">
      <h2>Practice journal</h2>
      <p>Side quests show daily stopwatch time and exercises checked off. Main lessons log their planned time once on completion.</p>
      {entries.length ? <div className="card">
        {entries.map(entry => {
          const index = lessons.findIndex(item => item.id === entry.lessonId);
          const track = trackFor(entry.lessonId);
          return <button className="report-entry" key={entry.id} disabled={index < 0 && !track} onClick={() => track ? window.location.assign(`/lesson?plan=${entry.lessonId}`) : openLesson(index)}>
            <time dateTime={entry.practicedAt}>{range.format(new Date(entry.practicedAt))}</time>
            <strong>{track ? <small>{track.title} · Side Quest</small> : index >= 0 && <small>Main curriculum · Lesson {index + 1}</small>}{entry.lessonTitle}{entry.note && <small>{entry.note}</small>}</strong>
            <span>{entry.minutes ? duration(entry.minutes) : 'Untimed'}</span><span aria-hidden="true">→</span>
          </button>;
        })}
      </div> : <p>Your first practice session will appear here.</p>}
    </section>
  </div>;
}
