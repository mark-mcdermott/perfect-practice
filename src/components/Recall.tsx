import { useEffect, useState } from 'react';
import { cards, type Reviews } from '../tr08Quiz';

const api = '/api/practice/quiz';
const href = '/side-quests?track=tr-08#recall';
type Card = typeof cards[number];
function shuffle<T>(values:T[]) {
  const result = [...values];
  for(let i=result.length-1;i>0;i--) {
    const j=Math.floor(Math.random()*(i+1));
    [result[i],result[j]]=[result[j],result[i]];
  }
  return result;
}
function question(card:Card) {
  return {card,choices:shuffle([...card.steps,...card.extras])};
}
const when = (time:number)=>new Date(time).toLocaleString('en-US',{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'});

export function Recall({reminder=false}:{reminder?:boolean}) {
  const [reviews,setReviews]=useState<Reviews>();
  const [now,setNow]=useState(Date.now);
  const [error,setError]=useState(false);
  const [revealed,setRevealed]=useState(false);
  const [busy,setBusy]=useState(false);
  const [round,setRound]=useState<ReturnType<typeof question>[]>([]);
  const [answer,setAnswer]=useState<string[]>([]);
  const [result,setResult]=useState<boolean>();
  const [score,setScore]=useState({first:0,total:0});
  const [retried,setRetried]=useState<string[]>([]);
  useEffect(()=>{
    const controller=new AbortController();
    async function load(){
      try {
        const r=await fetch(api,{signal:controller.signal});
        if(!r.ok) throw Error();
        const data=await r.json();
        setReviews(data);
        if (!reminder && location.hash==='#recall') requestAnimationFrame(()=>document.getElementById('recall')?.scrollIntoView());
        setError(false);
      } catch { if(!controller.signal.aborted) setError(true); }
    }
    void load();
    const timer=setInterval(()=>setNow(Date.now()),30000);
    return ()=>{controller.abort();clearInterval(timer);};
  },[reminder]);
  if(!reviews) return !reminder && error ? <p role="alert">Quiz unavailable. Refresh to reconnect.</p> : null;
  const due=cards.filter(c=>reviews[c.id]?.due<=now).sort((a,b)=>reviews[a.id].due-reviews[b.id].due);
  const fresh=cards.filter(c=>!reviews[c.id]);
  const next=Math.min(...cards.map(c=>reviews[c.id]?.due ?? Infinity));
  if(reminder) return due.length ? <a className="quest-back recall-reminder" href={href}>TR-08 · {due.length} due for review →</a> : null;
  const current=round[0];
  const pending=[...due,...fresh];
  function reset() {
    setRevealed(false);setAnswer([]);setResult(undefined);setError(false);setNow(Date.now());
  }
  function begin() {
    const batch=pending.length ? pending.slice(0,4) : shuffle(cards).slice(0,4);
    setScore({first:0,total:batch.length});
    setRetried([]);
    setRound(shuffle(batch).map(question));
    reset();
  }
  async function check(response:string[]) {
    if(busy) return;
    setBusy(true);setError(false);
    const id=current.card.id;
    try {
      const r=await fetch(api,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id,answer:response})});
      if(!r.ok) throw Error();
      const {correct,review}=await r.json();
      setReviews(prev=>({...prev,[id]:review}));
      setResult(correct);
      if(!correct) setRetried(prev=>[...prev,id]);
      else if(!retried.includes(id)) setScore(prev=>({...prev,first:prev.first+1}));
    } catch { setError(true); }
    finally {setBusy(false);}
  }
  const {card,choices}=current ?? {};
  const mismatch=card?.steps.findIndex((s,i)=>answer[i]!==s);
  return <section id="recall" className="card recall" aria-label="TR-08 quiz">
    <header><strong>TR-08 · Recall quiz</strong><small>{due.length} due · {fresh.length} new</small></header>
    {!current ? <>
      <h2>{score.total ? 'Round complete' : 'Can you do it from memory?'}</h2>
      {score.total>0 && <p>{score.first} of {score.total} right on the first try. {score.total-score.first>0 && 'You got the rest on review.'}</p>}
      <p>Recall the controls, then tap them in order. Missed questions come back this round. Reviews spread out from one day to three months.</p>
      {!due.length && Number.isFinite(next) && <p>Next review · {when(next)}</p>}
      <button className="primary" onClick={begin}>{pending.length ? (due.length?'Review now':'Start quiz')+' · '+Math.min(4,pending.length) : 'Practice again · 4'}</button>
    </> : <>
      <h2>{card.title}</h2>
      <p>{card.prompt}</p>
      <small>Practice here only. Nothing changes on your TR-08.</small>
      {!revealed ? <div className="recall-options">
        <button className="primary" onClick={()=>setRevealed(true)}>Show controls</button>
        <small>Say the sequence from memory first.</small>
      </div> : <>
      <div className="recall-answer" aria-live="polite">{answer.length ? answer.join(' → ') : 'Choose '+card.steps.length+(card.steps.length===1?' answer':' actions in order')}</div>
      {result===undefined ? <>
        <div className="recall-options">{choices.map(s=><button key={s} disabled={busy || answer.includes(s) || answer.length===card.steps.length} onClick={()=>setAnswer([...answer,s])}>{s}</button>)}</div>
        <div className="recall-options">
          <button className="primary" disabled={busy || answer.length!==card.steps.length} onClick={()=>check(answer)}>Check answer</button>
          <button disabled={busy || !answer.length} onClick={()=>setAnswer(answer.slice(0,-1))}>Undo</button>
          <button disabled={busy} onClick={()=>{setAnswer([]);void check([]);}}>Show me</button>
        </div>
        {error && <p role="alert">Couldn’t save your answer. Try again.</p>}
      </> : <>
        <div role="status">
          <strong>{result ? 'Correct · Next review '+when(reviews[card.id].due) : (answer.length?'Check step '+(mismatch+1)+' · ':'')+'Try this again this round'}</strong>
          {!result && <p>{card.steps.join(' → ')}</p>}
          <p>{card.why}</p>
        </div>
        <div className="recall-options">
          <button className="primary" onClick={()=>{
            setRound(result ? round.slice(1) : [...round.slice(1),question(card)]);
            reset();
          }}>{round.length===1 ? result?'Finish round':'Try again':'Next question'}</button>
          <a href={'/lesson?plan='+card.lesson} target="_blank" rel="noreferrer">Review lesson ↗</a>
        </div>
      </>}
      </>}
      <button className="recall-exit" disabled={busy} onClick={()=>{reset();setRound([]);setScore({first:0,total:0});}}>End early</button>
    </>}
  </section>;
}
