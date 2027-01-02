import { useEffect, useRef, useState } from 'react';

const names = ['Rhodes Mark I','Wurlitzer 200A','Hohner Clavinet D6','Yamaha CP-70','Hammond B-3','Vox Continental','Farfisa Compact'];
const sets: Record<string, number[]> = {
  'keys-tines':[0,1], 'keys-strings':[2,3], 'keys-wheel':[4,0], 'keys-combo':[5,6], 'keys-review':names.map((_,i)=>i)
};

// Frequency ratio, peak gain and decay time constant. Sustained organ partials omit decay.
type PartialTone = [number,number,number?];
function spectrum(id:number, hard:boolean): PartialTone[] {
  switch(id) {
    case 0: return [[1,.8,1.35],[2,hard?.34:.12,.52],[3,.09,.23],[4.04,hard?.39:.21,.24],[7.1,.08,.065]];
    case 1: return [[1,.71,.92],[2,hard?.56:.33,.62],[3,hard?.43:.17,.38],[4,.14,.24],[5,hard?.24:.06,.22],[7,.08,.12]];
    case 2: return [[1,.57,.36],[2,.46,.27],[3,.36,.23],[5,.31,.18],[6,.22,.13],[9,hard?.33:.16,.12],[12,.23,.06],[16,.21,.025]];
    case 3: return [[1,.42,1.2],[1.003,.34,1.3],[2.002,.28,.74],[3.01,.24,.71],[4.024,.14,.34],[5.04,hard?.26:.12,.25],[8.12,.13,.11]];
    case 4: return [[.5,.35],[1,.56],[1.5,.28],[2,.2],[3,.25,.14],[4,.04]];
    case 5: return [[1,.58],[3,.23],[5,.13],[7,.09],[9,.05]];
    default: return [[1,.48],[2,.32],[3,.23],[4,.13],[5,.11],[6,.09],[7,.08],[8,.07],[9,.06]];
  }
}

function renderTone(ctx:AudioContext,id:number,chord:boolean,hard:boolean,rotary:boolean) {
  const bus=ctx.createGain();
  const t=ctx.currentTime+.02;
  bus.gain.setValueAtTime(chord?.066:.14,t);
  bus.gain.setTargetAtTime(0,t+2,.018);
  bus.connect(ctx.destination);
  const motion=id===4 && rotary ? ctx.createOscillator() : null;
  if(motion){
    motion.frequency.value=4.8;
    const depth=ctx.createGain();
    depth.gain.value=chord?.015:.032;
    motion.connect(depth).connect(bus.gain);
    motion.start(t); motion.stop(t+2.1);
  }
  const bend=ctx.createGain();
  bend.gain.value=10;
  motion?.connect(bend);
  for(const midi of chord?[60,64,67]:[60]){
    for(const [ratio,volume,decay] of spectrum(id,hard)){
      const osc=ctx.createOscillator(), amp=ctx.createGain();
      osc.frequency.value=440*2**((midi-69)/12)*ratio;
      if(motion) bend.connect(osc.detune);
      amp.gain.setValueAtTime(0,t);
      amp.gain.linearRampToValueAtTime(volume,t+.004);
      if(decay) amp.gain.setTargetAtTime(0,t+.004,decay);
      osc.connect(amp).connect(bus);
      osc.start(t); osc.stop(t+2.15);
    }
  }
  return bus;
}

export function KeysLab({id}:{id:string}){
  const choices=sets[id];
  const engine=useRef<AudioContext|null>(null);
  const output=useRef<GainNode|null>(null);
  const [chord,setChord]=useState(false), [hard,setHard]=useState(false), [rotary,setRotary]=useState(false);
  const [answer,setAnswer]=useState<number|null>(null), [guess,setGuess]=useState<number|null>(null);
  const [score,setScore]=useState([0,0]);
  const [error,setError]=useState(false);
  useEffect(()=>()=>{ void engine.current?.close(); engine.current=null; },[]);
  async function play(index:number){
    try {
      const ctx=engine.current ??= new AudioContext();
      await ctx.resume();
      if(ctx!==engine.current) return;
      if(output.current){
        const old=output.current;
        old.gain.setTargetAtTime(0,ctx.currentTime,.003);
        window.setTimeout(()=>old.disconnect(),30);
      }
      output.current=renderTone(ctx,index,chord,hard,rotary);
      setError(false);
    } catch { setError(true); }
  }
  const guessing=answer!==null && guess===null;
  return <section className="card keys-lab" aria-label="Keyboard listening room">
    <header><h3>Listening room</h3><span>{score[0]} / {score[1]} correct</span></header>
    <div className="keys-controls">
      <button aria-pressed={!chord} onClick={()=>setChord(false)}>Note</button>
      <button aria-pressed={chord} onClick={()=>setChord(true)}>Chord</button>
      {choices.some(i=>i<4) && <label><input type="checkbox" checked={hard} onChange={e=>setHard(e.target.checked)}/> Hard strike</label>}
      {choices.includes(4) && <label><input type="checkbox" checked={rotary} onChange={e=>setRotary(e.target.checked)}/> Rotary</label>}
    </div>
    <p>{guessing?'Which keyboard did you hear? Choose your answer.':'Play a reference or try a blind round.'}</p>
    <div className="keys-options">{choices.map(i=><button key={i} onClick={()=>{
      if(guessing){
        setGuess(i);
        setScore(([hits,total])=>[hits+Number(i===answer),total+1]);
      } else void play(i);
    }}>{guessing?'': '▶ '}{names[i]}</button>)}</div>
    <p role="status">{error?'Audio unavailable. Try playing again.':answer!==null && guess!==null ?
      (answer===guess?'Correct! ':'You chose '+names[guess]+'. ')+'You heard '+names[answer]+'.':''}</p>
    <div className="keys-controls">
      <button className="button primary" onClick={()=>{
        const next=choices[Math.floor(Math.random()*choices.length)];
        setAnswer(next);setGuess(null);void play(next);
      }}>{guessing?'Skip & redraw':'Mystery'}</button>
      {answer!==null && <button onClick={()=>void play(answer)}>Replay</button>}
      {guessing && <button onClick={()=>setAnswer(null)}>Back to references</button>}
    </div>
    <small>Synthesized listening examples, not recordings of the original instruments. Quiz scores reset when you leave the lesson.</small>
    {choices.includes(0) && <div className="keys-recordings">
      <strong>On record</strong>
      {choices.includes(4) && <a href="/repertoire/back-at-the-chicken-shack" target="_blank" rel="noreferrer">Hammond B-3 · Jimmy Smith — Back at the Chicken Shack ↗</a>}
      <a href="/repertoire/riders-on-the-storm" target="_blank" rel="noreferrer">Rhodes · The Doors — Riders on the Storm ↗</a>
      {choices.includes(1) && <a href="/repertoire/dreamer" target="_blank" rel="noreferrer">Wurlitzer · Supertramp — Dreamer ↗</a>}
    </div>}
  </section>;
}
