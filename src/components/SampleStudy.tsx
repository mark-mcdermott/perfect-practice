import { useEffect, useRef, useState } from 'react';

const phrase = 8 * 60 / 70;
const cues = [['Intro', 0], ['Break', 12], ['Beat', 2]] as const;
const noteKey = 'perfect-practice.sample-sweater.notes';

export function SampleStudy({ recording }: { recording?: string }) {
  const context = useRef<AudioContext | null>(null);
  const buffer = useRef<AudioBuffer | null>(null);
  const voice = useRef<AudioBufferSourceNode | null>(null);
  const clock = useRef({ time: 0, rate: 1, length: phrase });
  const [playing, setPlaying] = useState(false);
  const [cue, setCue] = useState(0);
  const [rate, setRate] = useState(1);
  const [start, setStart] = useState(0);
  const [end, setEnd] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notes, setNotes] = useState('');
  const [stored, setStored] = useState(true);
  const [file, setFile] = useState<File>();
  useEffect(() => {
    try { setNotes(localStorage.getItem(noteKey) ?? ''); } catch { setStored(false); }
    return () => { voice.current?.stop(); void context.current?.close(); context.current = null; };
  }, []);

  function stop() {
    voice.current?.stop();
    voice.current = null;
    setPlaying(false);
  }

  function loop(index = cue, speed = rate, left = start, right = end) {
    const ctx = context.current;
    if (!ctx || !buffer.current || ctx.state === 'closed') return;
    const previous = clock.current;
    const elapsed = voice.current ? ((ctx.currentTime - previous.time) * previous.rate) % previous.length : 0;
    const source = ctx.createBufferSource();
    source.buffer = buffer.current;
    source.loop = true;
    source.loopStart = cues[index][1] * phrase + left / 1000;
    source.loopEnd = (cues[index][1] + 1) * phrase + right / 1000;
    const length = source.loopEnd - source.loopStart;
    const offset = elapsed % length;
    source.playbackRate.value = speed;
    source.connect(ctx.destination);
    voice.current?.stop();
    source.start(0, source.loopStart + offset);
    clock.current = { time: ctx.currentTime - offset / speed, rate: speed, length };
    voice.current = source;
    setPlaying(true);
  }

  async function play() {
    setBusy(true);
    setError('');
    try {
      const ctx = context.current ??= new AudioContext();
      await ctx.resume();
      if (!buffer.current) {
        const bytes = file ? await file.arrayBuffer() : await (await fetch(recording!)).arrayBuffer();
        const decoded = await ctx.decodeAudioData(bytes);
        if (decoded.duration < 90) throw new Error();
        buffer.current = decoded;
      }
      loop();
    } catch { setError('Choose a playable copy of Ugly Sweater at least 90 seconds long.'); }
    finally { setBusy(false); }
  }

  function trim(left: number, right: number) {
    setStart(left);
    setEnd(right);
    if (playing) loop(cue, rate, left, right);
  }

  return <section className="card sample-study">
    <strong>Ugly Sweater · Listening lab</strong>
    {!recording && <label>Choose your local MP3
      <input type="file" accept="audio/*" disabled={busy} onChange={e => {
        stop(); buffer.current = null; setFile(e.target.files?.[0]); setError('');
      }}/>
    </label>}
    <div>
      <button disabled={busy || (!recording && !file)} onClick={playing ? stop : play}>{busy ? 'Loading…' : playing ? 'Stop' : 'Play loop'}</button>
      {cues.map(([name], i) => <button key={name} disabled={busy} aria-pressed={cue === i} onClick={() => {
        setCue(i); if (playing) loop(i);
      }}>{name}</button>)}
    </div>
    {error && <p role="alert">{error}</p>}
    <label>Speed and pitch
      <select disabled={busy} value={rate} onChange={e => {
        const speed = Number(e.target.value);
        setRate(speed); if (playing) loop(cue, speed);
      }}>{[0.8, 0.9, 1, 1.1, 1.2].map(r => <option value={r} key={r}>{r}×</option>)}</select>
    </label>
    <label>Start offset · {start} ms<input type="range" disabled={busy} min={0} max={350} value={start} onChange={e => trim(+e.target.value, end)}/></label>
    <label>End offset · {end} ms<input type="range" disabled={busy} min={-500} max={500} value={end} onChange={e => trim(start, +e.target.value)}/></label>
    <button disabled={busy} onClick={() => trim(0, 0)}>Reset cut</button>
    <details><summary>Reveal timing</summary>
      <p>Eight beats at 70 BPM · {phrase.toFixed(3)} s. Your cut lasts {((phrase + (end-start)/1000)/rate).toFixed(3)} s at this speed.</p>
      <p>Intro 0:00 · Break 1:22.286 · Beat 0:13.714</p>
    </details>
    <label>Source notes · {stored ? 'saved in this browser only' : 'storage unavailable — copy before leaving'}
      <textarea rows={4} placeholder="Listening clue, possible recording, timestamp, evidence for or against…" value={notes} onChange={e => {
        setNotes(e.target.value);
        try { localStorage.setItem(noteKey, e.target.value); } catch { setStored(false); }
      }}/>
    </label>
  </section>;
}
