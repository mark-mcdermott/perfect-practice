import { EntryAudio, ManualPractice, useClips } from './JournalTools';
import { duration } from './practiceTime';
import { quests, trackFor } from '../server/quests';
import { useState } from 'react';
import { lessons, phaseNames } from '../server/lessons';

export type Entry = { id: string; lessonId: string; lessonTitle: string; minutes: number; note: string; practicedAt: string };
export type Progress = { lessonId: string; checked: number[]; completedAt: string | null };

const mainIds = new Set(lessons.map(lesson => lesson.id));
function meetsMainGoal(rows: Entry[]) {
  return rows.reduce((sum, row) => mainIds.has(row.lessonId) ? sum + row.minutes : sum, 0) >= 15;
}

function GoalBadge() {
  const label = '15+ minutes of main curriculum practice';
  return <span className="main-goal" role="img" aria-label={label} title={label}>✓</span>;
}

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

const localDay = (date: string) => new Date(date).setHours(0, 0, 0, 0);

function summarizeDay(rows: Entry[], day: number, completedOn: Map<string, number>) {
  const ids = new Set(rows.map(row => row.lessonId));
  const independent = rows.filter(row => row.lessonId.startsWith('manual:'));
  const tracks = new Set(rows.filter(row => !row.lessonId.startsWith('manual:')).map(row => trackFor(row.lessonId)));
  const titles: string[] = [];
  const details: string[] = [];
  for (const track of tracks) {
    const name = track?.title ?? 'Main curriculum';
    const course = track?.lessons ?? lessons;
    const phases = track?.phases ?? phaseNames;
    const remaining = new Set(course.filter(item => ids.has(item.id)));
    phases.forEach((phase, i) => {
      const group = course.filter(item => item.phase === i + 1);
      if (!group.length || !group.every(item => remaining.has(item) && completedOn.get(item.id) === day)) return;
      titles.push(`${name} · Phase ${i + 1} — ${phase}`);
      details.push(`${group.length} lesson${group.length === 1 ? '' : 's'} complete`);
      group.forEach(item => remaining.delete(item));
    });
    if (remaining.size) {
      titles.push(name);
      const numbers = [...remaining].map(item => course.indexOf(item) + 1);
      details.push(`Lesson${numbers.length > 1 ? 's' : ''} ${numbers.join(', ')}`);
    }
  }
  if (independent.length) {
    titles.push('Independent practice');
    details.push(independent.map(item=>item.lessonTitle).join(', '));
  }
  return {
    title: titles.join(' · ') || 'Practice',
    copy: details.join(' · ') || `${rows.length} entries`,
    total: rows.reduce((sum, row) => sum + row.minutes, 0),
  };
}

export function ProgressPage({ entries, progress, today, days, minutes, openLesson, openCurriculum }: Props) {
  const audio = useClips();
  const [offset, setOffset] = useState(0);
  const week = practiceWeek(entries, today, offset);
  const total = week.reduce((sum, day) => sum + day.minutes, 0);
  const peak = Math.max(15, ...week.map(day => day.minutes));
  const completed = new Set(progress.filter(p => p.completedAt && !trackFor(p.lessonId)).map(p => p.lessonId));
  const next = lessons.findIndex(item => !completed.has(item.id));
  const range = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  const journal = new Map<number, Entry[]>();
  for (const entry of entries) {
    const day = localDay(entry.practicedAt);
    const rows = journal.get(day) ?? [];
    rows.push(entry);
    journal.set(day, rows);
  }
  const practiced = new Set(entries.map(entry => entry.lessonId));
  const completedOn = new Map<string, number>();
  for (const item of progress) {
    if (item.checked.length) practiced.add(item.lessonId);
    if (item.completedAt) completedOn.set(item.lessonId, localDay(item.completedAt));
  }
  const questStatus = quests.flatMap(quest => {
    const done = quest.lessons.filter(lesson => completedOn.has(lesson.id)).length;
    if (!done && !quest.lessons.some(lesson => practiced.has(lesson.id))) return [];
    return [{ quest, done, complete: done === quest.lessons.length }];
  });
  const completedQuests = questStatus.filter(status => status.complete).length;
  const canGoBack = entries.some(entry => Date.parse(entry.practicedAt) < week[0].date.getTime());
  return <div className="library-page practice-report">
    <h1>Progress</h1>
    <dl className="report-totals">
      <div><dt>Days practiced</dt><dd>{days}</dd></div>
      <div><dt>Time logged</dt><dd>{duration(minutes)}</dd></div>
      <div><dt>Main lessons complete</dt><dd>{completed.size} <span>of {lessons.length}</span></dd></div>
      <div><dt>Side Quests complete</dt><dd>{completedQuests} <span>of {quests.length}</span></dd></div>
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
          {week.map(({ date, minutes, sessions }) => {
            const met = meetsMainGoal(sessions);
            const label = duration(minutes) + (met ? ' · Main curriculum goal met' : ' · Under 15 min of main curriculum');
            return <div key={date.getTime()} aria-current={date.getTime() === today ? 'date' : undefined}>
              <div><b className={met ? undefined : "below-goal"} title={label} style={{ height: minutes / peak * 80 + '%' }}>{minutes > 0 && <span aria-label={label}>{minutes < 1 ? '<1' : Math.floor(minutes)}</span>}</b></div>
              <span>{date.toLocaleDateString('en-US', {weekday: 'short'})}</span>
            </div>;
          })}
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
    {questStatus.length > 0 && <section className="report-quests">
      <h2>Side Quests</h2>
      {questStatus.map(({ quest, done, complete }) =>
        <a key={quest.id} href={`/side-quests?track=${quest.id}`}>
          <strong>{quest.title}</strong>
          <progress aria-label={quest.title} value={done} max={quest.lessons.length} />
          <small>{done} of {quest.lessons.length} lessons · {complete ? '✓ Complete' : 'In progress'}</small>
          <span aria-hidden="true">→</span>
        </a>
      )}
    </section>}
    <section className="report-journal">
      <h2>Practice journal</h2>
      <ManualPractice/>
      {audio.failed && <small role="alert">Recordings couldn’t load. Refresh to try again.</small>}
      <p><GoalBadge /> 15+ minutes of main curriculum practice. Main lessons log planned time on completion. Side quests use the stopwatch.</p>
      {entries.length ? <div className="card">
        {Array.from(journal, ([day, rows]) => {
          const badge = meetsMainGoal(rows) && <GoalBadge />;
          const items = rows.map(entry => {
            const index = lessons.findIndex(item => item.id === entry.lessonId);
            const track = trackFor(entry.lessonId);
            return <div key={entry.id} className="journal-item">
              <button className="report-entry" disabled={index < 0 && !track} onClick={() => track ? window.location.assign(`/lesson?plan=${entry.lessonId}`) : openLesson(index)}>
              <time dateTime={entry.practicedAt}>{range.format(new Date(entry.practicedAt))}{rows.length === 1 && badge}</time>
              <strong>{track ? <small>{track.title} · Side Quest · Lesson {track.lessons.findIndex(item => item.id === entry.lessonId) + 1}</small> : index >= 0 ? <small>Main curriculum · Lesson {index + 1}</small> : <small>Independent practice</small>}{entry.lessonTitle}{entry.note && <small>{entry.note}</small>}</strong>
              <span>{entry.minutes ? duration(entry.minutes) : 'Untimed'}</span><span aria-hidden="true">{track || index >= 0 ? '→' : ''}</span>
              </button>
              <EntryAudio entry={entry.id} clips={audio.clips.filter(c=>c.entry===entry.id)} add={audio.add} remove={audio.remove}/>
            </div>;
          });
          if (rows.length === 1) return items[0];
          const { title, copy, total } = summarizeDay(rows, day, completedOn);
          return <details className="journal-day" key={day} onToggle={e=>{
            if (!e.currentTarget.open) e.currentTarget.querySelectorAll('details').forEach(el=>el.open=false);
          }}>
            <summary className="report-entry">
              <time>{range.format(day)}{badge}</time>
              <strong><span>{title}</span><small>{copy}</small></strong>
              <span>{total ? duration(total) : 'Untimed'}</span>
              <span aria-hidden="true">⌄</span>
            </summary>
            {items}
          </details>;
        })}
      </div> : <p>Your first practice session will appear here.</p>}
    </section>
  </div>;
}
