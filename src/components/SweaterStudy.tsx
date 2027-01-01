import { useEffect, useState } from 'react';

export function SweaterStudy({ cursor = -1 }: { cursor?: number }) {
  const [file, setFile] = useState<File>();
  const [src, setSrc] = useState('');
  const [counts, setCounts] = useState(true);
  useEffect(() => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    setSrc(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  return <section className="card" style={{padding: 18, marginBlock: 16}}>
    <strong>Ugly Sweater · Bar 6 · 4/4 · ♩ = 70</strong>
    <p><a className="quest-back" href="/sheet-music/ugly-sweater-samashi-drums" target="_blank" rel="noopener">Open full drum score ↗</a></p>
    <svg viewBox="0 0 360 144" role="img" aria-label="Upper ovals on one and three, rests on two and four. Low X on every eighth, with low ovals on two and four." style={{display:'block',width:'100%',maxWidth:480,margin:'auto'}}>
      {cursor >= 0 && <rect x={13+42*Math.floor(cursor/2)} y="8" width="40" height="135" rx="6" fill="#efdfbf"/>}
      {[32,44,56,68,80].map(y => <path key={y} d={`M8 ${y}h344`} stroke="#978675"/>)}
      <path d="M8 32v48M352 32v48" stroke="currentColor" strokeWidth="2"/>
      {[0,1,2,3,4,5,6,7].map(i => <g key={i} transform={`translate(${33+i*42} 0)`}>
        {i%4===0 && <g fill="#862936"><ellipse cy="50" rx="7" ry="5"/><path d="M6 50V15" stroke="#862936" strokeWidth="2"/></g>}
        {i%4===2 && <>
          <path d="M-4 25l9 12 -6 9 6 8q-13 -6 -6 6q-11 -9 0 -10l-6 -6 6 -9z" fill="#862936"/>
          <ellipse cy="74" rx="7" ry="5" fill="#356354"/>
        </>}
        <path d={`M-6 81l12 10m0 -10l-12 10M-6 ${i%4===2?74:86}V112`} stroke="currentColor" strokeWidth="2"/>
        {i%4===0 && <rect x="-7" y="109" width="128" height="5" fill="currentColor"/>}
        {counts && <text y="137" textAnchor="middle">{i%2?'&':1+i/2}</text>}
      </g>)}
    </svg>
    <p>Red oval · upper note &nbsp; Red squiggle · rest &nbsp; Green · low oval &nbsp; X · every eighth</p>
    <label><input type="checkbox" checked={counts} onChange={e=>setCounts(e.target.checked)}/> Show counts</label>
    <p><label>Use a different recording
      <input style={{display:'block',maxWidth:'100%'}} type="file" accept="audio/*" onChange={e=>setFile(e.target.files?.[0])}/>
    </label></p>
    <audio controls preload="none" aria-label="Ugly Sweater by Samashi" src={src || '/api/library/recording.mp3'} style={{width:'100%'}}/>
  </section>;
}
