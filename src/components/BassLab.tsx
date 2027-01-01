import {useEffect,useRef,useState} from 'react';

const defaults=[180,2,300,2,0,0];
const controls:[string,number,number,number,string][]=[
  ['Cutoff',70,3200,10,' Hz'],['Sweep',0,4,.1,' oct'],['Decay',40,900,10,' ms'],
  ['Resonance',0,12,.5,' dB'],['Osc 2',0,100,5,'%'],['Detune',0,18,1,' ct']
];
type Patch={square:boolean,values:number[]};
export function BassLab({id}:{id:string}){
  const [patch,setPatch]=useState<Patch>({square:false,values:defaults});
  const [saved,setSaved]=useState<Patch|null>(null);
  const [error,setError]=useState(false);
  const engine=useRef<AudioContext|null>(null);
  const last=useRef<GainNode|null>(null);
  useEffect(()=>()=>{void engine.current?.close();engine.current=null;},[]);
  async function play(sound:Patch,length:number){
    try {
      const ctx=engine.current??=new AudioContext();
      await ctx.resume();
      if(ctx!==engine.current)return;
      const [base,sweep,decay,q,mix,cents]=sound.values;
      const t=ctx.currentTime;
      if(last.current){last.current.gain.cancelScheduledValues(t);last.current.gain.setTargetAtTime(0,t,.003);}
      const filter=ctx.createBiquadFilter(),out=ctx.createGain();
      last.current=out;
      filter.type='lowpass';
      filter.Q.value=q;
      filter.frequency.setValueAtTime(Math.min(16000,base*2**sweep),t);
      filter.frequency.exponentialRampToValueAtTime(base,t+decay/1000);
      filter.connect(out).connect(ctx.destination);
      out.gain.setValueAtTime(0,t);
      out.gain.linearRampToValueAtTime(.12,t+.005);
      out.gain.setValueAtTime(.12,t+length);
      out.gain.linearRampToValueAtTime(0,t+length+.04);
      for(const second of [false,true]){
        const osc=ctx.createOscillator(),level=ctx.createGain();
        osc.type=sound.square?'square':'sawtooth';
        osc.frequency.value=110;
        osc.detune.value=second?cents:0;
        level.gain.value=(second?mix:100)/(100+mix);
        osc.connect(level).connect(filter);
        osc.start(t);osc.stop(t+length+.05);
      }
      setError(false);
    } catch {setError(true);}
  }
  return <section className="card keys-lab effects-lab">
    <header><h3>Bass workshop</h3><button onClick={()=>setPatch({square:false,values:defaults})}>Reset</button></header>
    {id==='funk-phatty'&&<p><a href="https://www.youtube.com/watch?v=a57VrjEOBn4" target="_blank" rel="noreferrer">Open Little Phatty reference ↗</a></p>}
    <small>Single-note study · simplified synth. Adjust a control and replay to hear the change. Sweep starts above cutoff and falls back over the decay time.</small>
    <div className="keys-controls">{['Saw','Square'].map((label,i)=><button key={label} aria-pressed={patch.square===!!i} onClick={()=>setPatch({...patch,square:!!i})}>{label}</button>)}</div>
    {controls.map(([name,min,max,step,unit],i)=><label className="fx-slider" key={name}>{name}
      <input type="range" aria-label={name} min={min} max={max} step={step} value={patch.values[i]} onChange={e=>setPatch({...patch,values:patch.values.map((v,j)=>i===j?+e.target.value:v)})}/>
      <span>{patch.values[i]}{unit}</span></label>)}
    <div className="keys-controls">
      <button className="button primary" onClick={()=>play(patch,.16)}>▶ Tap</button>
      <button className="button primary" onClick={()=>play(patch,2)}>▶ Hold</button>
      <button onClick={()=>setSaved(patch)}>Store A</button>
      {saved&&<button onClick={()=>play(saved,2)}>▶ Compare A</button>}
    </div>
    <small>Store A keeps a snapshot for this lesson. Compare A and Hold use the same pitch and duration. Set Osc 2 above zero to hear detune.</small>
    {error&&<p role="alert">Unable to play. Check audio playback in your browser.</p>}
  </section>;
}
