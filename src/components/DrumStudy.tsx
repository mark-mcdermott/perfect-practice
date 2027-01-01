import { SweaterStudy } from './SweaterStudy';
import { useEffect, useRef, useState } from 'react';

const kit = {
  Hat: [70, '×'], Ride: [75, '×'], Crash: [60, '×'], Tom: [80, '●'],
  Snare: [90, '●'], Floor: [100, '●'], Kick: [110, '●'], Pedal: [120, '×'],
} as const;
type Voice = keyof typeof kit;
type Row = [Voice, string];
type Study = { rows: Row[]; bpm: number; swing?: boolean };
const quarters: Row = ['Hat', 'x...x...x...x...'];
const eighths: Row = ['Hat', 'x.x.x.x.x.x.x.x.'];
const kick: Row = ['Kick', 'x.......x.......'];
const snare: Row = ['Snare', '....x.......x...'];
const studies: Record<string, Study> = {
  'kit-map': { bpm: 70, rows: [['Snare','x.......x.......'], ['Kick','....x.......x...'], ['Pedal',eighths[1]]] },
  'kit-values': { bpm: 70, rows: [['Snare','x.......x.......'], ['Kick','....x.......x...'], ['Pedal',quarters[1]]] },
  'kit-rests': { bpm: 70, rows: [['Kick','............x...'], ['Pedal','............x.x.']] },
  'kit-sticking': { bpm: 65, rows: [['Tom','................'],['Snare','XxxxXxxxXxxxXxxx'],['Hat','................'],['Kick','................']] },
  'kit-touch': { bpm: 80, rows: [eighths,['Snare','...oX......oX...'],kick] },
  'kit-limbs': { bpm: 75, rows: [eighths,['Tom','................'],snare,['Floor','................'],kick] },
  'kit-rock': { bpm: 95, rows: [eighths,snare,kick] },
  'kit-funk': { bpm: 86, rows: [eighths,['Snare','...oX....o..X...'],['Kick','x......x..x.....']] },
  'kit-swing': { bpm: 90, swing: true, rows: [eighths,['Ride','................'],snare,kick,['Pedal','................']] },
  'kit-fills': { bpm: 75, rows: [['Hat','x.x.x.x.x.x.....'],['Crash','................'],['Tom','.............x..'],['Snare','....x.......x...'],['Floor','..............xx'],kick] },
  'kit-feel': { bpm: 85, rows: [eighths,snare,kick] },
  'kit-song': { bpm: 88, rows: [eighths,['Ride','................'],['Crash','................'],snare,['Kick','x.......x.x.....']] },
};
const count = '1 e & a 2 e & a 3 e & a 4 e & a'.split(' ');
const x = (step: number) => 94 + 34 * step;

function Rest({ division }: { division: number }) {
  if (division === 1) return <path d="M-3 82l6 8-5 7 6 6q-10-5-5 5" fill="none" stroke="currentColor" strokeWidth="2.5"/>;
  return <g stroke="currentColor" fill="currentColor" strokeWidth="1.6">
    <path d="M-4 89Q0 92 4 87L-2 105" fill="none"/><circle cx="-4" cy="88" r="2"/>
    {division === 4 && <><path d="M-6 96Q-2 99 2 94" fill="none"/><circle cx="-6" cy="95" r="2"/></>}
  </g>;
}

function Score({ rows, cursor, sticking }: { rows: Row[]; cursor: number; sticking: boolean }) {
  return <svg viewBox="0 0 628 154" role="img" aria-label="One bar of drum notation. The editable lanes below give the same hits and dynamics.">
    {cursor >= 0 && <rect x={x(cursor)-16} y="3" width="32" height="146" rx="6" fill="#ead9be"/>}
    {[75,85,95,105,115].map(y => <path key={y} d={`M8 ${y}H620`} stroke="currentColor" strokeWidth=".85"/>)}
    <path d="M19 85v20 M27 85v20" stroke="currentColor" strokeWidth="4"/>
    <path d="M620 75v40" stroke="currentColor" strokeWidth="2"/>
    <g fontSize="23" fontFamily="Georgia,serif" fontWeight="bold"><text x="44" y="94">4</text><text x="44" y="114">4</text></g>
    {[0,4,8,12].map(start => {
      const hits = (i: number) => rows.filter(([, row]) => row[i] !== '.');
      const division = hits(start+1).length || hits(start+3).length ? 4 : hits(start+2).length ? 2 : 1;
      const slots = Array.from({length: division}, (_, i) => start + i * 4 / division);
      return <g key={start}>{slots.map((step, i) => {
        const group = hits(step);
        const before = i > 0 && hits(slots[i-1]).length > 0;
        const after = i+1 < division && hits(slots[i+1]).length > 0;
        const flags = division === 4 ? 2 : division === 2 ? 1 : 0;
        return <g key={step} transform={`translate(${x(step)} 0)`}>
          {!group.length ? <Rest division={division}/> : <>
            <path stroke="currentColor" strokeWidth="1.6" d={`M5 30V${Math.max(...group.map(([v]) => kit[v][0]))}`}/>
            {Array.from({length: flags}, (_,n) => after ?
              <path key={n} d={`M4 ${30+n*7}h${x(slots[i+1])-x(step)+2}`} stroke="currentColor" strokeWidth="4"/> :
              !before && <path key={n} d={`M5 ${29+n*7}q16 9 9 19q2-8-9-13Z`} fill="currentColor"/>)}
            {group.some(([,r]) => r[step]==='X') && <path d="M-6 12l13 4-13 4" fill="none" stroke="currentColor" strokeWidth="2"/>}
            {group.map(([v,r]) => <g key={v} transform={`translate(0 ${kit[v][0]})`}>
              {v === 'Crash' && <path d="M-9 5H9" stroke="currentColor"/>}
              {kit[v][1] === '×' ? <path d="M-5-5L5 5M-5 5L5-5" stroke="currentColor" strokeWidth="2"/> :
                <ellipse rx="6" ry="4.6" transform="rotate(-16)" fill="currentColor"/>}
              {r[step] === 'o' && <path d="M-8-6q-5 6 0 12M8-6q5 6 0 12" fill="none" stroke="currentColor"/>}
            </g>)}
          </>}
        </g>;
      })}</g>;
    })}
    {count.map((value,i) => <text key={i} x={x(i)} y="143" textAnchor="middle" fontWeight={i%4 ? 400 : 700} fontSize="14">{sticking ? 'RLRRLRLL'[i%8] : value}</text>)}
  </svg>;
}

// Short synthesized kit sounds for the editable notation exercises.
function trigger(ctx: AudioContext, noise: AudioBuffer, voice: Voice, velocity: string, at: number) {
  const volume = velocity === 'o' ? .26 : velocity === 'X' ? 1.4 : 1;
  const hit = (source: AudioScheduledSourceNode, level: number, tail: number, filter?: BiquadFilterNode) => {
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, at);
    gain.gain.linearRampToValueAtTime(level * volume, at + .002);
    gain.gain.exponentialRampToValueAtTime(.0001, at + tail);
    if (filter) source.connect(filter).connect(gain);
    else source.connect(gain);
    gain.connect(ctx.destination);
    source.start(at);
    source.stop(at + tail);
  };
  const pitches: Partial<Record<Voice, number>> = { Kick: 55, Tom: 165, Floor: 98, Snare: 195, Ride: 2340 };
  const pitch = pitches[voice];
  if (pitch) {
    const osc = ctx.createOscillator();
    osc.frequency.setValueAtTime(pitch * (voice === 'Kick' ? 2.6 : voice === 'Ride' ? 1 : 1.35), at);
    osc.frequency.exponentialRampToValueAtTime(pitch, at + .046);
    hit(osc, voice === 'Ride' ? .045 : .28, voice === 'Snare' ? .13 : .38);
  }
  if (!pitch || voice === 'Snare' || voice === 'Ride') {
    const src = ctx.createBufferSource();
    src.buffer = noise;
    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = voice === 'Snare' ? 1400 : voice === 'Crash' ? 3800 : 6700;
    hit(src, voice === 'Snare' ? .27 : .15, voice === 'Crash' ? .96 : voice === 'Ride' ? .38 : voice === 'Snare' ? .21 : .09, filter);
  }
}

export function DrumStudy({ id }: { id: string }) {
  const study = studies[id];
  const [rows,setRows] = useState(study.rows);
  const [muted,setMuted] = useState<Voice[]>([]);
  const [tool,setTool] = useState('x');
  const [bpm,setBpm] = useState(study.bpm);
  const [swing,setSwing] = useState(!!study.swing);
  const [cursor,setCursor] = useState(-1);
  const [playing,setPlaying] = useState(false);
  const [error,setError] = useState(false);
  const live = useRef({rows,muted,bpm,swing});
  const engine = useRef<AudioContext | null>(null);
  useEffect(() => { live.current = {rows,muted,bpm,swing}; }, [rows,muted,bpm,swing]);
  useEffect(() => {
    if (!playing) return;
    const ctx = engine.current!;
    const noise = ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);
    const samples = noise.getChannelData(0);
    for (let i=0;i<samples.length;i++) samples[i]=Math.random()*2-1;
    let step = 0, at = ctx.currentTime + .05;
    const pending = new Set<number>();
    function tick() {
      while (at < ctx.currentTime + .09) {
        const {rows,muted,bpm,swing} = live.current;
        const index = step;
        if (at >= ctx.currentTime) {
          for (const [voice, row] of rows) {
            if (!muted.includes(voice) && row[index] !== '.') trigger(ctx,noise,voice,row[index],at);
          }
          const handle = window.setTimeout(() => { pending.delete(handle); setCursor(index); }, (at-ctx.currentTime)*1000);
          pending.add(handle);
        }
        at += 15 / bpm * (swing ? (index%4 < 2 ? 4/3 : 2/3) : 1);
        step = (step+1)%16;
      }
    }
    tick();
    const clock = window.setInterval(tick,20);
    const hide = () => { if (document.hidden) setPlaying(false); };
    document.addEventListener('visibilitychange',hide);
    return () => {
      clearInterval(clock);
      pending.forEach(t => clearTimeout(t));
      document.removeEventListener('visibilitychange',hide);
      void ctx.close();
      engine.current = null;
    };
  },[playing]);
  async function play() {
    if (playing) { setPlaying(false); return; }
    try {
      const ctx = engine.current ??= new AudioContext();
      await ctx.resume();
      setError(false);
      setPlaying(true);
    } catch { setError(true); }
  }
  function edit(lane: number, i: number) {
    setRows(rows.map(([voice, row], index): Row => index !== lane ? [voice,row] :
      [voice,row.slice(0,i)+(row[i] === tool ? '.' : tool)+row.slice(i+1)]));
  }
  const active = playing ? cursor : -1;
  return <section className="drum-study card" aria-label="Drum notation practice">
    {['kit-map','kit-values','kit-rests'].includes(id) && <>
      <SweaterStudy cursor={id === 'kit-rests' ? -1 : active}/>
      <p>{id === 'kit-rests' ? 'Practice grid · Bar 5, lower part only. Bar 6 above follows this pickup.' :
        id === 'kit-values' ? 'Practice grid · Start with quarter notes. Add the missing X marks to match bar 6.' :
        'Practice grid · Bar 6 with shared stems. Try red as snare, green as kick and X as pedal. The PDF gives no kit key.'}</p>
    </>}
    <header><h3>Read &amp; program</h3><button onClick={() => {
      setRows(study.rows); setMuted([]); setSwing(!!study.swing); setBpm(study.bpm); setTool('x');
    }}>Reset example</button></header>
    <div className="drum-tools">
      <button className="button primary" onClick={play}>{playing ? 'Stop loop' : 'Play loop'}</button>
      <label>{bpm} BPM<input aria-label="Loop tempo" type="range" min="45" max="140" value={bpm} onChange={e=>setBpm(+e.target.value)}/></label>
      <label><input type="checkbox" checked={swing} onChange={e=>setSwing(e.target.checked)}/> Swing</label>
    </div>
    {error && <p role="alert">Audio unavailable. You can still edit the grid and read the notation.</p>}
    <div className="drum-scroll">
      <div className="drum-sheet">
        <Score rows={rows} cursor={active} sticking={id==='kit-sticking'}/>
        <div className="drum-row"><span>Step</span>{count.map((_,i)=><span key={i}>{i+1}</span>)}</div>
        {rows.map(([voice,row],lane)=><div className="drum-row" key={voice}>
          <button className="drum-mute" aria-label={`Mute ${voice}`} aria-pressed={muted.includes(voice)}
            onClick={()=>setMuted(muted.includes(voice) ? muted.filter(v=>v!==voice) : [...muted,voice])}>{voice}</button>
          {Array.from(row,(v,i)=><button key={i} data-hit={v} aria-label={`${voice} step ${i+1}, ${v==='.'?'empty':v==='X'?'accent':v==='o'?'soft':'normal'}`}
            aria-pressed={v!=='.'} className={active===i?'on-beat':''} onClick={()=>edit(lane,i)} />)}
        </div>)}
      </div>
    </div>
    <div className="drum-tools velocity"><span>Hit</span>
      {[['o','Soft'],['x','Normal'],['X','Accent']].map(([value,name])=>
        <button key={value} aria-pressed={tool===value} onClick={()=>setTool(value)}>{name}</button>)}
    </div>
    <p>Tap a cell to set the selected hit. Tap again to remove it. Tap a lane name to mute it.</p>
    <details><summary>Drum key &amp; reading tips</summary>
      <p>Read upward from the bottom line. Kick, floor tom, snare and high tom occupy spaces 1–4. The X on the top line is ride, above it is hat, higher still is crash. The low X below the staff is the hi-hat pedal.</p>
      <p>One beam groups eighths, two group sixteenths. Read each beat at the smallest division needed. Empty beats show a quarter rest. Parentheses mean soft. An accent above a stack marks emphasis. The grid shows which drum gets it.</p>
    </details>
    <small>Practice edits last until you reset or leave the lesson. Check off each exercise after you try it.</small>
  </section>;
}
