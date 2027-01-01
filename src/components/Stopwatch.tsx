import { digital, type ClockAction } from './practiceTime';

export function Stopwatch({minutes, running, busy, act}: {
  minutes: number; running: boolean; busy: boolean; act: (action: ClockAction)=>void;
}) {
  return <div className="quest-watch">
    <button className="watch-face" aria-label={running?'Pause stopwatch':'Start stopwatch'}
      aria-pressed={running} disabled={busy} onClick={()=>act(running?'pause':'start')}>
      <small>Today</small><strong>{digital(minutes)}</strong>
      <small>{running?'Ⅱ Pause':minutes?'▶ Resume':'▶ Start'}</small>
    </button>
    <button className="watch-reset" aria-label="Reset today’s stopwatch" title="Reset today’s stopwatch"
      disabled={busy} onClick={()=>{if (window.confirm('Clear today’s time for this lesson? Your checklist stays saved.' + (running?' The clock will keep running.':''))) act('reset');}}>↺</button>
  </div>;
}
