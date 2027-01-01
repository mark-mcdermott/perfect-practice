import { HaywyrePlayer } from './HaywyrePlayer';
import { useEffect, useState } from 'react';

const storageKey = 'practice:smooth-criminal:v1';
const blank = { part:'', time:'', target:'', clean:'', notes:'' };
type Entry = typeof blank;
export function CoverLog({id}:{id:string}) {
  const [rows,setRows] = useState<Entry[]>([]);
  const [index,setIndex] = useState(0);
  const [failed,setFailed] = useState(false);
  useEffect(()=>{
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || 'null');
      if (saved?.rows?.length) {
        setRows(saved.rows);
        setIndex(saved.index);
        return;
      }
    } catch { setFailed(true); }
    setRows([blank]);
  },[]);
  function save(next:Entry[], selected:number) {
    setRows(next);
    setIndex(selected);
    try {
      localStorage.setItem(storageKey,JSON.stringify({rows:next,index:selected}));
      setFailed(false);
    } catch { setFailed(true); }
  }
  const row=rows[index];
  function edit(field:keyof Entry,value:string){
    save(rows.map((r,i)=>i===index?{...r,[field]:value}:r),index);
  }
  return <section className="card keys-lab cover-log">
    <HaywyrePlayer/>
    <header><h3>Practice log</h3><a href="https://www.youtube.com/watch?v=vLXS0EGwCZg" target="_blank" rel="noreferrer">Original on YouTube ↗</a></header>
    {row && <>
      <div className="keys-controls">
        <select aria-label="Saved passages" value={index} onChange={e=>save(rows,Number(e.target.value))}>
          {rows.map((r,i)=><option key={i} value={i}>{i+1} · {r.part || 'New passage'} {r.time}</option>)}
        </select>
        <button onClick={()=>save([...rows,blank],rows.length)}>+ Passage</button>
      </div>
      <div className="keys-options">
        <label>Part or phrase<input placeholder="Lead · phrase 1" value={row.part} onChange={e=>edit('part',e.target.value)}/></label>
        <label>Video time range<input placeholder="mm:ss – mm:ss" value={row.time} onChange={e=>edit('time',e.target.value)}/></label>
        <label>Target BPM<input type="number" min="1" step="any" value={row.target} onChange={e=>edit('target',e.target.value)}/></label>
        <label>Clean BPM<input type="number" min="1" step="any" value={row.clean} onChange={e=>edit('clean',e.target.value)}/></label>
      </div>
      {+row.target>0 && <p>Try starting at {Math.max(1,Math.round(+row.target/4))} BPM. {+row.clean>0 && <>Clean at {Math.round(+row.clean/+row.target*100)}% of target.</>}</p>}
      <label>Notes and next steps<textarea rows={4} value={row.notes} placeholder="What did you hear? What needs another pass?" onChange={e=>edit('notes',e.target.value)}/></label>
      {failed?<p role="alert">Browser storage unavailable. Copy your notes before leaving.</p>:<small>Shared across this quest on this browser only. Keep a backup of your work.</small>}
      <p><a download="practice-log.json" href={'data:application/json;charset=utf-8,'+encodeURIComponent(JSON.stringify(rows,null,2))}>Download all passages</a></p>
    </>}
    {id==='sc-duck' && <a href="https://www.image-line.com/fl-studio-learning/fl-studio-online-manual/html/plugins/Fruity%20Limiter.htm" target="_blank" rel="noreferrer">Fruity Limiter manual ↗</a>}
    {id==='sc-vocal' && <a href="https://www.image-line.com/fl-studio-learning/fl-studio-online-manual/html/playlist_stemseparation.htm" target="_blank" rel="noreferrer">Stem separation manual ↗</a>}
    {id==='sc-loop' && <a href="https://www.image-line.com/fl-studio-learning/fl-studio-online-manual/html/playlist_performance.htm" target="_blank" rel="noreferrer">Performance Mode manual ↗</a>}
  </section>;
}
