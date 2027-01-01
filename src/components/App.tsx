import { HaywyrePlayer } from './HaywyrePlayer';
import { FunkyJam } from './FunkyJam';
import { Stopwatch } from './Stopwatch';
import { practiceLog, duration, type ClockAction } from './practiceTime';
import { SideQuests, StepReference } from './SideQuests';
import { trackFor, questLessons } from '../server/quests';
import { examples, LessonStaff } from './LessonNotation';
import { guides } from './practiceGuides';
import { plans } from './sections';
import { useEffect, useMemo, useState, type MouseEvent, type FormEvent } from 'react';
import { lessons as mainLessons, phaseNames, type Lesson } from '../server/lessons';

import { practiceWeek, ProgressPage, type Entry, type Progress } from './ProgressPage';
type Data = { user: { name: string; email: string }; entries: Entry[]; progress: Progress[]; lessons: Lesson[] };

function Brand() {
  return <div className="brand">
    <svg className="piano-mark" viewBox="0 0 36 40" aria-hidden="true">
      <rect x="1" y="1" width="34" height="38" rx="2" fill="#fdf8ee" stroke="currentColor" strokeWidth="2"/>
      <path d="M10 2v36 M18 2v36 M26 2v36" stroke="currentColor"/>
      {[10, 18, 26].map(x => (
        <rect key={x} x={x - 2} y="1" width="4" height="21" rx=".5" fill="currentColor"/>
      ))}
    </svg>
    <strong>Music<br/>Practice</strong><small>Play · Learn · Improvise</small>
  </div>;
}

function AuthScreen({ onSignedIn }: { onSignedIn: () => void }) {
  const [email, setEmail] = useState(''); const [password, setPassword] = useState('');
  const [error, setError] = useState(''); const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent) {
    event.preventDefault(); setError(''); setBusy(true);
    try {
      const response = await fetch('/api/auth/sign-in/email', {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email, password, callbackURL: '/' }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.message || result.error?.message || 'We could not sign you in. Try again.');
      onSignedIn();
    } catch (caught) { setError(caught instanceof Error ? caught.message : 'Could not connect. Check your setup and try again.'); }
    finally { setBusy(false); }
  }
  return <main className="auth-page"><Brand/><div className="auth-card"><p className="eyebrow">PRIVATE PRACTICE ROOM</p><h1>Make room for music.</h1><p className="auth-copy">Sign in to your private practice journal and lesson progress.</p>
    <form onSubmit={submit}><label>Email<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" required /></label><label>Password<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required /></label>
      {error && <div className="form-error" role="alert">{error}</div>}<button className="button primary full" disabled={busy}>{busy ? 'One moment…' : 'Log in'} <span>→</span></button>
    </form><p className="auth-foot">15 minutes is enough to begin.</p></div></main>;
}

function Staff({ type }: { type: 'treble' | 'bass' }) {
  const treble = type === 'treble';
  const rows = [
    { label: 'Lines', notes: treble ? 'EGBDF' : 'GBDFA', bottom: 72 },
    { label: 'Spaces', notes: treble ? 'FACE' : 'ACEG', bottom: 66.5 },
  ];
  return <>{rows.map(({ label, notes, bottom }) => (
    <div className="clef-example" key={label}>
      <div className="staff-label">{label}</div>
      <div className={`staff ${type}`}>
        <div className="staff-lines"/>
        <b>{treble ? '𝄞' : '𝄢'}</b>
        <div className="staff-notes">
          {Array.from(notes, (name, index) => (
            <span key={name}>
              <span className="note" style={{ top: bottom - index * 11 }}/>
              <em>{name}</em>
            </span>
          ))}
        </div>
      </div>
    </div>
  ))}</>;
}

const durations = [3, 2, 3, 4, 3];
const browns = ['#e0c4a2', '#c49b74', '#a47550', '#805335', '#543320'];
const schedule = durations.map((minutes, index) => ({
  minutes, color: browns[index],
  start: durations.slice(index).reduce((sum, value) => sum + value * 60, 0),
}));

function timerBackground(remaining: number) {
  const total = schedule.reduce((sum, part) => sum + part.minutes, 0);
  let end = 0;
  const sections = schedule.map(({ minutes, color }) => {
    end += minutes;
    return `${color} 0 ${end / total * 100}%`;
  });
  const elapsed = (1 - remaining / (total * 60)) * 100;
  return `conic-gradient(var(--wine) 0 ${elapsed}%, transparent 0), conic-gradient(${sections.join(', ')})`;
}

function sectionUrl(id: string, index: number) {
  return `/lesson?plan=${id}&section=${index + 1}`;
}

function linkedSection() {
  const index = Number(new URLSearchParams(window.location.search).get('section')) - 1;
  return schedule[index] ? index : -1;
}

type SectionClick = (event: MouseEvent<HTMLAnchorElement>, index: number) => void;

function PracticeSchedule({ lessonId, onSelect }: { lessonId: string; onSelect: SectionClick }) {
  const rows = questLessons.find(item => item.id === lessonId)?.exercises ?? plans[lessonId];
  return (
    <ol className="time-split" aria-label="Practice schedule">
      {schedule.map(({ minutes }, index) => (
        <li key={index}>
          <a href={sectionUrl(lessonId, index)} onClick={event => onSelect(event, index)}>
            <b>{minutes} min</b> {rows[index][0]}
          </a>
        </li>
      ))}
    </ol>
  );
}

const pages: Record<string, string> = {
  Dashboard: '/', Lesson: '/lesson', Curriculum: '/curriculum', 'Side Quests': '/side-quests', Repertoire: '/repertoire', Progress: '/progress',
};

function AutumnLeavesLink() {
  return (
    <a className="listening-link" href="https://www.youtube.com/watch?v=sSRLR7DQ6Dg"
      target="_blank" rel="noopener noreferrer" aria-label="Autumn Leaves on YouTube (opens in new tab)">
      YouTube <span aria-hidden="true">↗</span>
    </a>
  );
}

function ScaleChart({ minor }: { minor: boolean }) {
  const notes = minor ? 'ABCDEFGA' : 'CDEFGABC';
  return <figure className="scale-chart">
    <table aria-label={minor ? 'A natural minor ascending' : 'C major ascending'}>
      <thead><tr><th scope="col">Note</th>{Array.from(notes, (note, i) => <th scope="col" key={i}>{note}</th>)}</tr></thead>
      <tbody>{[['Right', '12312345'], ['Left', '54321321']].map(([hand, fingers]) =>
        <tr key={hand}><th scope="row">{hand}</th>{Array.from(fingers, (finger, i) => <td key={i}>{finger}</td>)}</tr>
      )}</tbody>
    </table>
    <figcaption>1 = thumb · 5 = little finger. Read right to left on the way down.</figcaption>
  </figure>;
}

function App() {
  const [data, setData] = useState<Data | null>(null); const [loading, setLoading] = useState(true); const [error, setError] = useState('');
  const [preview, setPreview] = useState(false);
  const [timerHovered, setTimerHovered] = useState(false);
  const [restart, setRestart] = useState(0);
  const [timer, setTimer] = useState(15 * 60); const [running, setRunning] = useState(false); const [view, setView] = useState('Dashboard'); const [notice, setNotice] = useState('');
  const [expanded, setExpanded] = useState(false); const [settingsOpen, setSettingsOpen] = useState(false);
  const [selectedLesson, setSelectedLesson] = useState<string | null>(null);
  const [dayStart, setDayStart] = useState(() => new Date().setHours(0, 0, 0, 0));
  useEffect(() => {
    if (running || (timer !== 900 && !trackFor(selectedLesson))) return;
    const tomorrow = new Date(dayStart);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tick = window.setTimeout(() => setDayStart(new Date().setHours(0, 0, 0, 0)), Math.max(0, tomorrow.getTime() - Date.now()));
    return () => window.clearTimeout(tick);
  }, [dayStart, running, timer, selectedLesson]);
  const [trackId, setTrackId] = useState<string | null>(null);
  const quest = view === 'Lesson' ? trackFor(selectedLesson) : undefined;
  const lessons: Lesson[] = quest?.lessons ?? mainLessons;
  const pending = lessons.findIndex(item => !data?.progress.some(record =>
    record.lessonId === item.id && record.completedAt && Date.parse(record.completedAt) < dayStart));
  const todayIndex = pending < 0 ? lessons.length - 1 : pending;
  const lesson = lessons.find(item => item.id === selectedLesson) ?? lessons[todayIndex];
  const lessonIndex = lessons.indexOf(lesson);
  const offset = lessonIndex - todayIndex;
  const date = new Date(dayStart);
  date.setDate(date.getDate() + offset);
  const dayTitle = offset === 0 ? 'Today' : offset === 1 ? 'Tomorrow'
    : date.toLocaleDateString('en-US', { weekday: 'long' }) + '’s Lesson';
  const lessonUrl = (index: number) => !quest && index === todayIndex ? '/lesson' : '/lesson?plan=' + lessons[index].id;
  const progress = data?.progress.find((item) => item.lessonId === lesson.id);
  const checked = progress?.checked ?? [];
  const completedLessons = data?.progress.filter((item) => item.completedAt && mainLessons.some(l => l.id === item.lessonId)).length ?? 0;
  const [now,setNow] = useState(Date.now);
  const [saving,setSaving] = useState(false);
  const log = useMemo(()=>practiceLog(data?.entries ?? [], now),[data?.entries,now]);
  useEffect(()=>{
    if (!log.running.size) return;
    const tick = window.setInterval(()=>setNow(Date.now()),500);
    return ()=>clearInterval(tick);
  },[log.running.size]);
  const totalMinutes = log.entries.reduce((sum,item)=>sum+item.minutes,0);
  const statsDays = new Set(log.entries.map(item=>new Date(item.practicedAt).toDateString())).size;
  const week = practiceWeek(log.entries, dayStart);
  async function updatePractice(change: {action: ClockAction} | {checked:number[]}) {
    if (saving) return;
    setSaving(true);
    try {
      const response = await fetch('/api/practice', {method:'POST',keepalive:true,headers:{'content-type':'application/json'},body:JSON.stringify({lessonId:lesson.id,...change})});
      if (!response.ok) throw new Error();
      const {entry,completed} = await response.json();
      setNow(Date.now());
      if (entry) setData(prev=>prev && {...prev,entries:[entry,...prev.entries]});
      if (completed) {
        setNotice('Lesson complete. Nice, steady work.');
        if (!quest) await loadData(true);
      }
    } catch {
      setNotice('Could not confirm that change. Check your connection.');
      await loadData(true);
    } finally { setSaving(false); }
  }
  const weeklyMinutes = week.map(day => day.minutes);
  async function loadData(background = false) {
    if (!background) setLoading(true); setError('');
    try { const response = await fetch('/api/practice'); const json = await response.json(); if (response.status === 401) { setData(null); setError(''); } else if (!response.ok) throw new Error(json.error || 'Could not load your practice data.'); else {
      if (new URLSearchParams(location.search).get('open') === 'drum-score') {
        location.replace('/sheet-music/ugly-sweater-samashi-drums');
        return;
      }
      setNow(Date.now()); setData(json); setError(''); } }
    catch (caught) { setData(null); setError(caught instanceof Error ? caught.message : 'Practice setup needs attention.'); }
    finally { setLoading(false); }
  }
  useEffect(() => {
    function syncRoute() {
      const path = window.location.pathname.replace(/\/$/, '') || '/';
      setTrackId(new URLSearchParams(window.location.search).get('track'));
      const index = path === pages.Lesson ? linkedSection() : -1;
      setPreview(index >= 0);
      if (path === pages.Lesson) {
        setSelectedLesson(new URLSearchParams(window.location.search).get('plan'));
        setRunning(false);
        setTimer(schedule[index]?.start ?? 900);
      }
      setView(Object.keys(pages).find(name => pages[name] === path) ?? 'Dashboard');
      setSettingsOpen(false);
    }
    syncRoute();
    window.addEventListener('popstate', syncRoute);
    return () => window.removeEventListener('popstate', syncRoute);
  }, []);
  useEffect(() => { void loadData(); }, []);
  useEffect(() => { setTimer(schedule[linkedSection()]?.start ?? lesson.duration * 60); setRunning(false); setNotice(''); }, [lesson.id]);
  useEffect(() => { if (!running) return; const tick = window.setInterval(() => setTimer((value) => { if (value <= 1) { setRunning(false); setNotice('Beautiful work. Your 15 minutes are up.'); return 0; } return value - 1; }), 1000); return () => window.clearInterval(tick); }, [running, restart]);
  async function toggleStep(index: number) {
    if (!data || saving) return;
    const next = checked.includes(index) ? checked.filter(i=>i!==index) : [...checked,index].sort((a,b)=>a-b);
    const completedAt = progress?.completedAt ?? (next.length === lesson.steps.length ? new Date().toISOString() : null);
    setData({...data,progress:[...data.progress.filter(item=>item.lessonId!==lesson.id),{lessonId:lesson.id,checked:next,completedAt}]});
    await updatePractice({checked:next});
  }
  async function signOut() { await fetch('/api/auth/sign-out', { method: 'POST' }); setData(null); }
  function navigate(label: string, index = lessonIndex) {
    if (label === 'Settings') { setSettingsOpen(true); return; }
    setPreview(false);
    setTrackId(null);
    if (quest && label !== 'Lesson') setSelectedLesson(null);
    const path = label === 'Lesson' ? lessonUrl(index) : pages[label];
    if (label === 'Lesson') setSelectedLesson(!quest && index === todayIndex ? null : lessons[index].id);
    if (window.location.pathname + window.location.search !== path) window.history.pushState(null, '', path);
    setView(label);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  const isLesson = view === 'Lesson';
  const activeLesson = isLesson && (running || preview);
  const [navOpen, setNavOpen] = useState(false);
  const collapsed = activeLesson && !navOpen;
  useEffect(() => {
    if (!activeLesson) setNavOpen(false);
  }, [activeLesson]);
  const sectionIndex = schedule.findIndex(({ start, minutes }, index) =>
    timer > start - minutes * 60 || index === schedule.length - 1);
  const section = schedule[sectionIndex];
  const questLesson = quest?.lessons[lessonIndex];
  const exercise = questLesson?.exercises[sectionIndex];
  const [label, instruction] = exercise ?? plans[lesson.id][sectionIndex];
  const indices = plans[lesson.id]?.[sectionIndex][2] ?? [sectionIndex];
  const [practice, check] = exercise?.slice(2) ?? guides[lesson.id][sectionIndex];
  const showScale = (lesson.id === 'keyboard-geography' && sectionIndex === 2) ||
    (lesson.id === 'a-minor' && sectionIndex < 2);
  const showClefs = lesson.id === 'keyboard-geography' && sectionIndex === 1;
  const showTriad = lesson.id === 'keyboard-geography' && sectionIndex === 3;
  useEffect(() => {
    if (!isLesson || loading || !data || preview) return;
    const path = running ? sectionUrl(lesson.id, sectionIndex) : lessonUrl(lessonIndex);
    if (location.pathname + location.search !== path) window.history.replaceState(null, '', path);
  }, [isLesson, loading, !!data, preview, running, lessonIndex, sectionIndex, todayIndex]);

  function openSection(event: MouseEvent<HTMLAnchorElement>, index: number) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (activeLesson && index === sectionIndex) return;
    window.history.pushState(null, '', sectionUrl(lesson.id, index));
    setSelectedLesson(lesson.id);
    setView('Lesson');
    setPreview(!running);
    setTimer(schedule[index].start);
    setRestart(value => value + 1);
    setNotice('');
    window.scrollTo(0, 0);
  }
  const nextSection = schedule[sectionIndex + 1];
  const sectionComplete = indices.every(index => checked.includes(index));
  function advanceSection() {
    if (!nextSection) { setRunning(false); setPreview(false); }
    else if (preview) window.history.pushState(null, '', sectionUrl(lesson.id, sectionIndex + 1));
    setTimer(nextSection?.start ?? 0);
    setRestart(value => value + 1);
  }
  function resetTimer(whole: boolean) {
    if (whole) { setRunning(false); setPreview(false); }
    setTimer(whole ? lesson.duration * 60 : section.start);
    setRestart(value => value + 1);
    setNotice('');
  }
  if (loading) return <div className="loading-screen"><Brand/><span className="loading-dot"/>Getting your practice room ready…</div>;
  if (!data) return <><AuthScreen onSignedIn={() => void loadData()}/>{error && <aside className="setup-toast" role="status">{error}</aside>}</>;
  const firstName = data.user.name.split(' ')[0] || 'Musician';
  const displayEntries = week.flatMap(day => day.sessions).sort((a,b) => Date.parse(b.practicedAt) - Date.parse(a.practicedAt)).slice(0, 4);
  const phaseCompleted = (phase: number) => data.progress.filter((p) => p.completedAt && lessons.find((l) => l.id === p.lessonId)?.phase === phase).length;
  const lessonPicker = (
    <div className="lesson-select-row">{!isLesson && <span className="lesson-tag">Lesson {lessons.findIndex((item) => item.id === lesson.id) + 1} of {lessons.length}</span>}<label className="lesson-picker-label" htmlFor="lesson-picker">Choose lesson</label><select className="lesson-picker" id="lesson-picker" value={lesson.id} onChange={(event) => isLesson ? navigate('Lesson', event.target.selectedIndex) : setSelectedLesson(event.target.value)}>{lessons.map((item, index) => <option key={item.id} value={item.id}>Lesson {index + 1} · {item.title}</option>)}</select></div>
  );
  function pageLink(index: number, text: string) {
    return <a rel={index < lessonIndex ? "prev" : "next"} href={lessonUrl(index)} onClick={event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      navigate('Lesson', index);
    }}>{text}</a>;
  }
  const timerPanel = quest ? (
    <div className="timer-panel">
      <Stopwatch minutes={log.minutes.get(lesson.id) ?? 0} running={log.running.has(lesson.id)}
        busy={saving} act={action=>void updatePractice({action})}/>
      {!activeLesson && <PracticeSchedule lessonId={lesson.id} onSelect={openSection}/>}
    </div>
  ) : (
      <div className="timer-panel" onPointerLeave={() => setTimerHovered(false)}>
        <div className="timer-ring" onPointerEnter={event => setTimerHovered(event.pointerType === 'mouse')} style={isLesson ? { background: timerBackground(timer) } : undefined}><div><strong>{String(Math.floor(timer / 60)).padStart(2, '0')}:{String(timer % 60).padStart(2, '0')}</strong><small>min</small></div>
          {running && <button className="timer-pause" aria-label="Pause practice" title="Pause practice" onClick={() => setRunning(false)} />}
        </div>
        {!running && (
          <button className="button primary timer-start" onClick={() => {
            if (timer === 0) setTimer(lesson.duration * 60);
            setPreview(false);
            setRunning(true);
          }}>
            {preview ? '▶ Start section' : timer > 0 && timer < lesson.duration * 60 ? '▶ Resume' : isLesson
              ? <><span className="play-icon" aria-hidden="true">▶</span>Start Practice</>
              : '▶ Start Practice'}
          </button>
        )}
        {!isLesson && <button className="button outline overview" onClick={() => setExpanded(!expanded)}>{expanded ? '⌃ Hide lesson notes' : '▶ Lesson Overview'}</button>}
      {isLesson && (running || timer < lesson.duration * 60) && (
        <div className="timer-actions" data-revealed={timerHovered}>
          {timer > 0 && (
            <button aria-label="Restart section timer" title="Restart section timer" onClick={() => resetTimer(false)}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5v14M19 5 9 12l10 7Z"/></svg>
            </button>
          )}
          <button aria-label="Reset whole timer" title="Reset whole timer" onClick={() => resetTimer(true)}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4v6h6M3.5 10a9 9 0 1 1 1.6 7M12 7v5l3 2"/></svg>
          </button>
        </div>
      )}
      {isLesson && !activeLesson && (timer === lesson.duration * 60 || timer === 0) && <PracticeSchedule lessonId={lesson.id} onSelect={openSection} />}
    </div>
  );
  const navView = quest ? 'Side Quests' : view;
  return <div className={collapsed ? 'app-shell nav-collapsed' : 'app-shell'}>
    {activeLesson && (
      <button className="sidebar-toggle" aria-controls="practice-nav" aria-expanded={navOpen}
        aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} onClick={() => setNavOpen(!navOpen)}>
        <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="2" y="4" width="20" height="16" rx="3"/>
          <path d="M8 4v16"/>
          <path d={collapsed ? 'm14 9 3 3-3 3' : 'm17 9-3 3 3 3'}/>
        </svg>
      </button>
    )}
    <aside id="practice-nav" className="sidebar">
      <a className="brand-link" href="/" aria-label="Music Practice Dashboard" onClick={event => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        navigate('Dashboard');
      }}><Brand/></a>
      <nav aria-label="Main navigation">{[['⌂', 'Dashboard'], ['☀', 'Lesson'], ['▤', 'Curriculum'], ['✧', 'Side Quests'], ['♫', 'Repertoire'], ['▥', 'Progress'], ['⚙', 'Settings']].map(([icon, label]) => <button key={label} aria-current={navView === label ? 'page' : undefined} className={navView === label ? 'nav-active' : ''} onClick={() => {
        if (quest && label === 'Lesson') { window.location.assign('/lesson'); return; }
        navigate(label);
      }}><span aria-hidden="true">{icon}</span>{label}</button>)}</nav><button className="profile" onClick={signOut}><span className="avatar">{firstName.slice(0, 1).toUpperCase()}</span><span>{data.user.name}</span><small>Log out</small><span className="profile-chevron">⌄</span></button></aside>
    <main className="main-content">
      {view === 'Side Quests' ? (
        <SideQuests trackId={trackId} progress={data.progress} />
      ) : view === 'Progress' ? (
        <ProgressPage entries={log.entries} progress={data.progress} today={dayStart} days={statsDays} minutes={totalMinutes}
          openLesson={index => navigate('Lesson', index)} openCurriculum={() => navigate('Curriculum')} />
      ) : view === 'Repertoire' ? (
        <section className="library-page">
          <h1>{view}</h1>
          <article className="card" id="smooth-criminal-remix" style={{padding:24,marginBottom:20}}>
            <small>Haywyre · 4:09 · 720p</small>
            <h2>Smooth Criminal (Remix)</h2>
            <HaywyrePlayer/>
            <p>Download originals · <a href="/api/library/smooth-criminal-remix.mp4?download">MP4</a> · <a href="/api/library/smooth-criminal-remix.mp3?download">MP3</a></p>
            <a className="quest-back" href="/side-quests?track=smooth-criminal">Practice with the Smooth Criminal lessons →</a>
          </article>
          <article className="card" id="firewood" style={{padding:24,marginBottom:20}}>
            <small>Siskyou · 5:47</small>
            <h2>Firewood (feat. Leo Goh)</h2>
            <audio controls preload="none" aria-label="Siskyou — Firewood featuring Leo Goh" src="/api/library/firewood.mp3" style={{width:'100%'}}/>
            <p><a href="/api/library/firewood.mp3?download">Download original MP3</a></p>
          </article>
          <section className="card" id="funky-jam" style={{padding:24,marginBottom:20}}>
            <FunkyJam/>
            <p><a className="quest-back" href="/lesson?plan=funk-phatty">Practice with the Little Phatty lesson →</a></p>
          </section>
          <article className="card" style={{padding:24}}>
            <small>Samashi · Drum kit · 70 BPM</small><h2>Ugly Sweater</h2>
            <audio controls preload="none" aria-label="Ugly Sweater" src="/api/library/recording.mp3" style={{width:'100%',marginBlock:16}}/>
            <p><a className="quest-back" href="/sheet-music/ugly-sweater-samashi-drums">Read the drum score →</a></p>
            <p><a href="/lesson?plan=kit-map">Practice bar 6</a> · <a href="/lesson?plan=sample-sweater">Explore the sample</a></p>
            <p>Download originals · <a href="/api/library/recording.mp3?download">MP3</a> · <a href="/api/library/drums.pdf?download">PDF</a></p>
          </article>
        </section>
      ) : view === 'Curriculum' ? (
        <div className="library-page">
          <h1>Curriculum</h1>
          <p>{completedLessons} of {lessons.length} lessons complete</p>
          {phaseNames.map((name, index) => {
            const phase = lessons.filter(item => item.phase === index + 1);
            return (
              <section className="course-phase" key={name}>
                <header>
                  <span>Phase {index + 1}</span>
                  <h2>{name}</h2>
                  <small>{phaseCompleted(index + 1)} / {phase.length} complete</small>
                </header>
                <div className="card">
                  {phase.map(item => {
                    const record = data.progress.find(entry => entry.lessonId === item.id);
                    return (
                      <button className="course-lesson" key={item.id} onClick={() => {
                        navigate('Lesson', lessons.indexOf(item));
                      }}>
                        <span className="course-number">{String(lessons.indexOf(item) + 1).padStart(2, '0')}</span>
                        <span><strong>{item.title}</strong><small>{item.subtitle}</small></span>
                        <span className="course-status">{record?.completedAt ? '✓ Complete' :
                          record?.checked.length ? `${record.checked.length} of ${item.steps.length} steps` : `${item.duration} min`}</span>
                        <span aria-hidden="true">→</span>
                      </button>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      ) : <>
      {!isLesson && <header className="hero"><div className="hero-piano" aria-hidden="true"><div className="hero-keys"/></div><div className="hero-copy"><span className="eyebrow pill">Jazz, Funk, Beatmaking, Theory &amp; Synthesis Curriculum</span><h1>A little time at the keys.</h1><p>Build the habit. Hear the progress.</p></div><button className="week-pill" onClick={() => navigate('Progress')}><span>▦</span> This Week</button></header>}
      <div className={quest ? 'dashboard today quest-practice' : isLesson ? 'dashboard today' : 'dashboard'}><section className="lesson-column">
        {!isLesson && !data.progress.some(p => p.lessonId === 'sample-sweater' && p.completedAt) &&
          <a className="card quest-card" style={{gridTemplateColumns:"1fr auto", marginBottom:16}} href="/lesson?plan=sample-sweater">
            <div><small>Optional side quest · Sampling · 15 min</small><h2>Rebuild the piano loop in Ugly Sweater</h2>
            <p>Compare the intro, break and beat. Investigate the source.</p></div><span aria-hidden="true">→</span>
          </a>}
        {!isLesson && !data.progress.some(p => p.lessonId === 'kit-sweater' && p.completedAt) &&
          <a className="card quest-card" style={{gridTemplateColumns:"1fr auto", marginBottom:16}} href="/lesson?plan=kit-sweater">
            <div><small>Optional side quest · Drums · 15 min</small><h2>Read drum music with Samashi’s Ugly Sweater</h2>
            <p>Start here or come back after your keyboard lesson.</p></div><span aria-hidden="true">→</span>
          </a>}
        {isLesson && <header className={activeLesson ? 'today-header active' : 'today-header'}>
          {activeLesson ? (
            <div className="section-title" aria-live="polite">
              <h1>{label}</h1><span>{section.minutes} min</span>
            </div>
          ) : <h1>{quest?.title ?? dayTitle}</h1>}
          <div className="lesson-controls">
            {quest && !activeLesson && <a className="quest-back" href={`/side-quests?track=${quest.id}`}>← {quest.title}</a>}
            {activeLesson ? (
              <button className="back-overview" onClick={() => {
                setRunning(false);
                setTimer(lesson.duration * 60);
                navigate('Lesson');
              }}>← Lesson overview</button>
            ) : lessonPicker}
            {!activeLesson && <nav className="lesson-pagination" aria-label="Lesson navigation">
              {(quest || offset !== 0) && lessonIndex > 0 && pageLink(lessonIndex - 1, !quest && offset === 1 ? '← Today' : '← Previous Lesson')}
              {lessonIndex < lessons.length - 1 && pageLink(lessonIndex + 1, !quest && offset === 0 ? 'Tomorrow →' : !quest && offset === -1 ? 'Today →' : 'Next Lesson →')}
            </nav>}
          </div>
          {activeLesson && <nav className="section-nav" aria-label="Lesson sections">
            {(questLesson?.exercises ?? plans[lesson.id]).map(([name], index) => (
              <a key={index} href={sectionUrl(lesson.id, index)}
                aria-current={index === sectionIndex ? 'step' : undefined}
                onClick={event => openSection(event, index)}>{name}</a>
            ))}
          </nav>}
        </header>}
        {activeLesson ? (
          <div className="lesson-heading section-guide">
            <p className="guide-intro">{instruction}</p>
            {showScale && <ScaleChart minor={lesson.id === 'a-minor' && sectionIndex === 1} />}
            {((lesson.id === 'keyboard-geography' && label === 'listening') || lesson.id === 'autumn-leaves') && (
              <div className="listening-resource">Autumn Leaves <AutumnLeavesLink /></div>
            )}
            <div className="guide-detail"><h3>Practice</h3><p>{practice}</p></div>
            <div className="guide-detail"><h3>Check yourself</h3><p>{check}</p></div>
          </div>
        ) : <div className="lesson-heading">{!isLesson && lessonPicker}<h2>{lesson.title}</h2><p>{lesson.subtitle}</p></div>}
        <div className="lesson-work">{!quest && (!activeLesson || showClefs || showTriad) && (
          <div className={`notation lesson-examples ${lesson.id === 'keyboard-geography' ? 'foundation' : ''}`}>
            {(showClefs || (!activeLesson && ['keyboard-geography', 'reading-grand-staff'].includes(lesson.id))) && <>
              <div className="notation-panel"><h3>Treble clef</h3><Staff type="treble"/></div>
              <div className="notation-panel"><h3>Bass clef</h3><Staff type="bass"/></div>
            </>}
            {(!activeLesson || showTriad) && examples[lesson.id].map(example =>
              <LessonStaff key={example.title} example={example} />)}
          </div>
        )}
          {isLesson && timerPanel}
        </div>
        {!activeLesson && (isLesson || expanded) && <div className="overview-card"><h3>{quest || (isLesson && offset !== 0) ? 'Lesson focus' : 'Today’s focus'} · {lesson.duration} minutes</h3><p>{lesson.notes}</p>{!isLesson && <PracticeSchedule lessonId={lesson.id} onSelect={openSection} />}</div>}
        {quest && <StepReference id={lesson.id} />}
        <section className="checklist card" aria-label="Lesson checklist">{!activeLesson && <div className="checklist-head"><h2>Lesson Checklist</h2><span><i className="tiny-check">✓</i> Mark complete to earn progress</span></div>}<ul>{lesson.steps.map((step, index) => activeLesson && !indices.includes(index) ? null : <li key={step}><button className={`check-circle ${checked.includes(index) ? 'checked' : ''}`} aria-label={`${checked.includes(index) ? 'Unmark' : 'Mark'} ${step}`} disabled={saving} onClick={() => void toggleStep(index)}>{checked.includes(index) ? '✓' : ''}</button><button className={`step-text ${checked.includes(index) ? 'step-done' : ''}`} disabled={saving} onClick={() => void toggleStep(index)}>{step}</button>
          {!activeLesson && lesson.id === 'keyboard-geography' && index === 6 && <AutumnLeavesLink />}
          {checked.includes(index) && <span className="hand-note">{index === 0 ? 'Great!' : 'Solid!'}</span>}</li>)}</ul>{notice && <p className="notice" role="status">{notice}<button onClick={() => setNotice('')}>×</button></p>}
        </section>
          {activeLesson && sectionComplete && (
            <div className="section-actions">
              <button className="button primary" onClick={advanceSection}>
                {nextSection ? 'Next' : 'Finish'} <span aria-hidden="true">→</span>
              </button>
            </div>
          )}
      </section>
      {!isLesson && <>
      <aside className="right-column"><section className="card progress-card" id="progress"><h2>Your Progress</h2><div className="progress-summary"><div className="progress-ring" style={{ background: `conic-gradient(var(--gold) ${100 * completedLessons / lessons.length}%, #f5e9d5 0)` }}><div><strong>{Math.min(100, Math.round((completedLessons / lessons.length) * 100))}%</strong><small>Overall</small></div></div><div className="stats"><div><span>▦</span><p><strong>{statsDays}</strong><small>Days Practiced</small></p></div><div><span>◷</span><p><strong>{duration(totalMinutes)}</strong><small>Time Logged</small></p></div><div><span>☆</span><p><strong>{completedLessons}</strong><small>Lessons Complete</small></p></div></div></div><div className="week-chart">{['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, index) => <div key={day}><span className={`bar ${index === (new Date().getDay() + 6) % 7 ? 'today-bar' : ''}`} style={{ height: `${weeklyMinutes[index] ? Math.max(12, Math.min(70, weeklyMinutes[index] * 2)) : 0}px` }}/><small>{day}</small></div>)}</div></section>
        {timerPanel}
      </aside>
      <div className="lower-grid"><section className="card journal" id="journal"><div className="card-title"><h2>Weekly Practice Journal</h2><button onClick={() => navigate('Progress')}>View All <b>→</b></button></div>{displayEntries.length ? displayEntries.map(entry => <div className="journal-row" key={entry.id}><time>{new Date(entry.practicedAt).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}</time><i className="tiny-check">✓</i><span>{entry.minutes ? duration(entry.minutes) : "Untimed"} · {entry.lessonTitle}</span>{entry.note && <em>{entry.note}</em>}</div>) : <div className="empty-journal"><span>♫</span><p>No lessons logged this week.</p><small>Use a side quest stopwatch or finish a checklist.</small></div>}</section><section className="card repertoire" id="repertoire"><div className="card-title"><h2>Repertoire</h2><button onClick={() => navigate('Repertoire')}>View All <b>→</b></button></div><div className="rep-content"><div className="album-art" aria-label="Abstract blue jazz club artwork"><span>JAZZ<br/>STANDARDS</span><i/></div><div><h3>Autumn<br/>Leaves</h3><p>Key: G minor · Tempo: 72 BPM</p><ul><li><i className="tiny-check">✓</i> Learn melody</li><li><i className="tiny-check">✓</i> Play chords</li><li><span className="empty-check"/> Add improvisation</li></ul></div></div></section><section className="card roadmap" id="curriculum"><div className="card-title"><h2>Curriculum Roadmap</h2><button onClick={() => navigate('Curriculum')}>See all <b>→</b></button></div><div className="roadmap-list">{phaseNames.map((name, index) => <button key={name} className={`roadmap-item ${index === 0 ? 'roadmap-current' : ''}`} onClick={() => { const target = lessons.find((l) => l.phase === index + 1); if (target) setSelectedLesson(target.id); setExpanded(true); }}><i className="road-dot"/><span><strong>Phase {index + 1} – {name}</strong><small>{index === 0 ? `In Progress · ${phaseCompleted(1)} / ${lessons.filter((l) => l.phase === 1).length} lessons` : phaseCompleted(index + 1) ? `${phaseCompleted(index + 1)} lessons complete` : index === 1 ? 'Next up' : 'Coming up'}</small></span></button>)}</div></section></div>
      <section className="quote-banner"><b>“</b><em>Consistency over intensity. Your 15 minutes count.</em><span>— Jazz Practice</span><div className="quote-staff" aria-hidden="true"/></section>
      </>}
      </div>
      </>}
    </main>
    {settingsOpen && <div className="modal-backdrop" onClick={() => setSettingsOpen(false)}><section className="settings-dialog" role="dialog" aria-modal="true" aria-labelledby="settings-title" onClick={(event) => event.stopPropagation()}><button className="modal-close" aria-label="Close settings" onClick={() => setSettingsOpen(false)}>×</button><p className="eyebrow">YOUR ACCOUNT</p><h2 id="settings-title">Practice stays yours.</h2><p>Your practice journal and lesson progress are saved privately to this account.</p><div className="account-detail"><small>Signed in as</small><strong>{data.user.name}</strong><span>{data.user.email}</span></div><button className="button outline full" onClick={() => void signOut()}>Log out</button></section></div>}
  </div>;
}

export default App;
