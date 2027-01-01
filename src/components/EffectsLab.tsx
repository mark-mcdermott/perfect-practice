import { useEffect, useMemo, useRef, useState } from 'react';
import { controls,example,rate } from './effectAudio';

export function EffectsLab({id}:{id:string}){
  const knobs=controls[id];
  const defaults=()=>knobs.map(k=>k[4]);
  const [params,setParams]=useState(defaults);
  const [triangle,setTriangle]=useState(false),[match,setMatch]=useState(true);
  const [playing,setPlaying]=useState('');
  const [error,setError]=useState(false);
  const engine=useRef<AudioContext|null>(null);
  const current=useRef<AudioBufferSourceNode|null>(null);
  const {dry,wet,before,after,curve,maximum}=useMemo(()=>example(id,params,triangle,match),[id,params,triangle,match]);
  const eq=id==='fx-eq', chorus=id==='fx-chorus';
  const stop=()=>{current.current?.stop(); current.current=null; setPlaying('');};
  useEffect(()=>()=>{void engine.current?.close();engine.current=null;current.current=null;},[]);
  function play(processed:boolean){
    stop();
    try{
      const ctx=engine.current??=new AudioContext();
      void ctx.resume().catch(()=>setError(true));
      const source=ctx.createBufferSource();
      const buffer=ctx.createBuffer(1,dry.length,rate);
      buffer.getChannelData(0).set(processed?wet:dry);
      source.buffer=buffer;
      source.connect(ctx.destination);
      current.current=source;
      source.onended=()=>{if(current.current===source){current.current=null;setPlaying('');}};
      setError(false);
      setPlaying(processed?'Processed':'Dry');
      source.start();
    } catch { setError(true); }
  }
  const points=(values:number[])=>values.map((v,i)=>i+','+(eq?28-v*1.3:chorus?28-(v-18)*2.4:54-v*92).toFixed(2)).join(' ');
  const caption=eq?'EQ gain · 55 Hz to 5.5 kHz · center line 0 dB':chorus?'Copy delay · center line 18 ms · 0–4 seconds':'Peak level · gray is dry, red is processed · 0–4 seconds';
  return <section className="card keys-lab effects-lab">
    <header><h3>Listening lab</h3><button onClick={()=>{stop();setParams(defaults());setTriangle(false);setMatch(true);}}>Reset</button></header>
    <svg viewBox="0 0 239 56" role="img" aria-label={caption}>
      <path d={curve.length?'M0 28H239':'M0 54H239'} stroke="#d4c2aa" strokeWidth=".6"/>
      {!curve.length && <polyline points={points(before)} stroke="#827c72" strokeWidth="2" fill="none"/>}
      <polyline points={points(curve.length?curve:after)} stroke="#801e23" strokeWidth="1.2" fill="none"/>
    </svg>
    <small>{caption}</small>
    <div className="keys-controls">
      {['Dry','Processed'].map((label,i)=><button key={label} aria-pressed={playing===label} onClick={()=>play(!!i)}>▶ {label}</button>)}
      <button onClick={stop}>Stop</button>
    </div>
    {error&&<p role="alert">Audio unavailable. Check browser playback permissions.</p>}
    {knobs.map(([name,min,max,step,,unit],i)=><label className="fx-slider" key={name}>{name}
      <input type="range" aria-label={name} min={min} max={max} step={step} value={params[i]} onChange={e=>{stop();setParams(params.map((v,j)=>i===j?+e.target.value:v));}}/>
      <span>{params[i]}{unit}</span></label>)}
    {chorus&&<div className="keys-controls">{['Sine','Triangle'].map((label,i)=><button key={label} aria-pressed={triangle===!!i} onClick={()=>{stop();setTriangle(!!i);}}>{label}</button>)}</div>}
    <label><input type="checkbox" checked={match} onChange={e=>{stop();setMatch(e.target.checked);}}/> Match average level (RMS)</label>
    {knobs.length===4&&<p>Maximum gain reduction · {maximum.toFixed(1)} dB</p>}
    <small>Each play starts the same four-second test. After changing a setting, press Processed again.</small>
    {id==='fx-duck'&&<p><a href="/lesson?plan=sc-duck">Try sidechain in FL Studio →</a></p>}
  </section>;
}
