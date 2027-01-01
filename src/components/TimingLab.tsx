import { useEffect, useRef, useState } from 'react';

type Timing = { swing: number; delay: number; eighths: boolean };

// Each pair retains its total length. Delay only the second subdivision.
function position(step: number, settings: Timing) {
  const division = settings.eighths ? 2 : 1;
  return step + (step / division % 2 === 1 ? division * (settings.swing / 50 - 1) : 0);
}

function click(ctx: AudioContext, time: number, frequency: number, gain: number) {
  const tone = ctx.createOscillator();
  const volume = ctx.createGain();
  tone.frequency.value = frequency;
  volume.gain.setValueAtTime(0, time);
  volume.gain.linearRampToValueAtTime(gain, time + .002);
  volume.gain.exponentialRampToValueAtTime(.0001, time + .04);
  tone.connect(volume).connect(ctx.destination);
  tone.start(time);
  tone.stop(time + .045);
}

export function TimingLab({ pocket }: { pocket: boolean }) {
  const bpm = pocket ? 86 : 90;
  const step = 15 / bpm;
  const [settings, setSettings] = useState<Timing>({ swing: 60, delay: pocket ? 18 : 0, eighths: false });
  const [straight, setStraight] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState(false);
  const current = straight ? { ...settings, swing: 50, delay: 0 } : settings;
  const latest = useRef(current);
  const audio = useRef<AudioContext | null>(null);
  useEffect(() => { latest.current = current; }, [current]);
  useEffect(() => {
    if (!playing) return;
    const ctx = audio.current!;
    let n = 0;
    let time = ctx.currentTime + .08;
    function schedule() {
      while (time < ctx.currentTime + .12) {
        const config = latest.current;
        if (time > ctx.currentTime + .025) {
          if (n % 4 === 0) click(ctx, time, n === 0 ? 330 : 220, .16);
          if (pocket && n % 8 === 4) click(ctx, time + config.delay / 1000, 780, .145);
          if (!config.eighths || n % 2 === 0) {
            click(ctx, time + (position(n, config) - n) * step, 2300, n % 2 ? .042 : .07);
          }
        }
        time += step;
        n = (n + 1) % 16;
      }
    }
    schedule();
    const clock = window.setInterval(schedule, 20);
    const stop = () => { if (document.hidden) setPlaying(false); };
    document.addEventListener('visibilitychange', stop);
    return () => {
      clearInterval(clock);
      document.removeEventListener('visibilitychange', stop);
      void ctx.close();
      audio.current = null;
    };
  }, [playing, pocket, step]);
  const play = async () => {
    if (playing) { setPlaying(false); return; }
    try {
      const ctx = audio.current ??= new AudioContext();
      await ctx.resume();
      setError(false);
      setPlaying(true);
    } catch { setError(true); }
  };
  const shift = Math.round((position(current.eighths ? 2 : 1, current) - (current.eighths ? 2 : 1)) * step * 1000);
  return <section className="timing-lab card" aria-label="Timing comparison">
    <header><h3>Hear the difference</h3><small>{bpm} BPM</small></header>
    <p>Low clicks mark the beat. High clicks mark {current.eighths ? 'eighths' : 'sixteenths'}.{pocket && ' A middle click marks the snare on two and four.'}</p>
    <div className="timing-ruler" aria-hidden="true">
      {Array.from({length:16}, (_,n) => (!current.eighths || n % 2 === 0) &&
        <i key={n} style={{left: position(n,current) * 6.25 + '%'}} />)}
      {pocket && [4,12].map(n => <b key={n} style={{left: (n + current.delay / (step*1000)) * 6.25 + '%'}} />)}
    </div>
    <div className="timing-controls">
      <button className="button primary" onClick={play}>{playing ? 'Stop clicks' : 'Play clicks'}</button>
      <button aria-pressed={straight} onClick={() => setStraight(true)}>Straight</button>
      <button aria-pressed={!straight} onClick={() => setStraight(false)}>Adjusted</button>
    </div>
    <label>Pair split · {current.swing}% <span>+{shift} ms</span>
      <input type="range" min="50" max="66.7" step=".1" value={settings.swing} onChange={event => {
        setStraight(false); setSettings({...settings, swing: event.target.valueAsNumber});
      }}/>
    </label>
    {pocket ? <label>Snare offset <span>{current.delay} ms</span>
      <input type="range" min="-25" max="25" value={settings.delay} onChange={event => {
        setStraight(false); setSettings({...settings, delay: event.target.valueAsNumber});
      }}/>
    </label> : <label><input type="checkbox" checked={settings.eighths} onChange={event => setSettings({...settings,eighths:event.target.checked})}/> Swing eighths instead</label>}
    {error && <p role="alert">Audio unavailable. Try enabling audio for this site.</p>}
  </section>;
}
