import { useEffect, useRef, useState } from 'react';

export function ManualPractice() {
  const now = new Date();
  const today = new Date(now.getTime()-now.getTimezoneOffset()*60000).toISOString().slice(0,10);
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState('');
  const id = useRef('');
  return <details className="manual-log">
    <summary>+ Log practice</summary>
    <form onSubmit={async event => {
      event.preventDefault();
      const fields = new FormData(event.currentTarget);
      const date = fields.get('date');
      const practicedAt = date === today ? new Date() : new Date(date+'T12:00:00');
      id.current ||= crypto.randomUUID();
      setBusy(true);
      try {
        const res = await fetch('/api/practice',{method:'POST',headers:{'Content-Type':'application/json'},
          body:JSON.stringify({action:'manual',id:id.current,title:fields.get('title'),note:fields.get('note'),
            minutes:Number(fields.get('minutes')),practicedAt})});
        if (!res.ok && res.status !== 409) throw Error();
        window.location.reload();
      } catch { setError('Unable to save. Check your connection and try again.'); setBusy(false); }
    }}>
      <label>What did you practice?<input required name="title" maxLength={120} pattern=".*\S.*"/></label>
      <label>Date<input required name="date" type="date" max={today} defaultValue={today}/></label>
      <label>Minutes<input required name="minutes" type="number" min="1" max="1440"/></label>
      <label>Notes (optional)<textarea name="note" maxLength={1500}/></label>
      <small>Independent practice counts toward total time. You can attach audio after saving.</small>
      <button disabled={busy}>{busy?'Saving…':'Save practice'}</button>
      {error && <small role="alert">{error}</small>}
    </form>
  </details>;
}

type Clip = {name:string;entry:string;date:string};
const endpoint = '/api/practice/audio';
export function useClips() {
  const [clips,setClips] = useState<Clip[]>([]);
  const [failed,setFailed] = useState(false);
  useEffect(()=>{
    const controller = new AbortController();
    fetch(endpoint,{signal:controller.signal}).then(async res=>{
      if (!res.ok) throw Error();
      const saved = await res.json();
      setClips(prev=>[...saved,...prev.filter(c=>!saved.some((s:Clip)=>s.name===c.name))]);
    }).catch(()=>{if (!controller.signal.aborted) setFailed(true);});
    return ()=>controller.abort();
  },[]);
  return {clips,failed,remove:(name:string)=>setClips(prev=>prev.filter(c=>c.name!==name)),add:(clip:Clip)=>setClips(prev=>[...prev,clip])};
}

export function EntryAudio({entry,clips,add,remove}:{remove:(name:string)=>void;entry:string;clips:Clip[];add:(clip:Clip)=>void}) {
  const recorder = useRef<MediaRecorder|null>(null);
  const panel = useRef<HTMLDetailsElement>(null);
  const mounted = useRef(false);
  const [draft,setDraft] = useState<Blob>();
  const [preview,setPreview] = useState('');
  const [error,setError] = useState('');
  const [state,setState] = useState<'ready'|'starting'|'recording'|'saving'>('ready');
  useEffect(()=>{
    mounted.current=true;
    return ()=>{
      mounted.current=false;
      recorder.current?.stream.getTracks().forEach(t=>t.stop());
    };
  },[]);
  useEffect(()=>{
    if (!draft) { setPreview(''); return; }
    const url = URL.createObjectURL(draft);
    setPreview(url);
    return ()=>URL.revokeObjectURL(url);
  },[draft]);

  function select(file:Blob) {
    setError('');
    if (!file.size || file.size>100*1024*1024) return setError('Choose a nonempty recording up to 100 MB.');
    setDraft(file);
  }

  async function record() {
    setError('');
    setState('starting');
    let stream: MediaStream | undefined;
    try {
      stream = await navigator.mediaDevices.getUserMedia({audio:true});
      if (!mounted.current || !panel.current?.open) { stream.getTracks().forEach(t=>t.stop()); setState("ready"); return; }
      const mic = new MediaRecorder(stream);
      recorder.current=mic;
      const chunks: Blob[]=[];
      mic.ondataavailable=e=>chunks.push(e.data);
      mic.onstop=()=>{
        mic.stream.getTracks().forEach(t=>t.stop());
        recorder.current=null;
        if (mounted.current) {
          setState('ready');
          select(new Blob(chunks,{type:mic.mimeType}));
        }
      };
      mic.start();
      setState('recording');
    } catch {
      stream?.getTracks().forEach(t=>t.stop());
      setState('ready');
      setError('Microphone unavailable. Check permissions or choose an audio file.');
    }
  }

  async function save() {
    if (!draft) return;
    setState('saving');
    setError('');
    try {
      const type=draft.type.split(';')[0];
      const res=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({entry,type})});
      if (res.status===400) throw Error('Choose MP3, WAV, M4A, OGG or WebM audio.');
      if (!res.ok) throw Error();
      const {name,presignedUrl}=await res.json();
      const uploaded=await fetch(presignedUrl,{method:'PUT',headers:{'Content-Type':type},body:draft});
      if (!uploaded.ok) throw Error();
      add({name,entry,date:new Date().toISOString()});
      setDraft(undefined);
    } catch (e) {
      setError(e instanceof Error && e.message.startsWith('Choose ') ? e.message : 'Upload failed. Your preview is still here. Try again.');
    } finally { setState('ready'); }
  }

  return <div className="entry-audio">
    {clips.map(({name,date},i)=><div key={name}>
      <small>Take {i+1} · {new Date(date).toLocaleString()} <button onClick={async ()=>{
        if (!window.confirm('Permanently delete this recording?')) return;
        const res=await fetch(endpoint+'?file='+encodeURIComponent(name),{method:'DELETE'}).catch(()=>null);
        if (res?.ok) remove(name);
        else window.alert('Could not delete the recording.');
      }}>Delete</button></small>
      <audio controls preload="none" aria-label={'Take '+(i+1)} src={endpoint+'?file='+encodeURIComponent(name)}/>
    </div>)}
    <details ref={panel} onToggle={e=>{if (!e.currentTarget.open && recorder.current?.state==='recording') recorder.current.stop();}}>
      <summary>{state==='recording'?'● Recording…':'+ Add audio'}</summary>
      {draft ? <>
        <audio controls src={preview} aria-label="Preview recording"/>
        <button disabled={state==='saving'} onClick={save}>{state==='saving'?'Saving…':'Save audio'}</button>
        <button disabled={state==='saving'} onClick={()=>{setDraft(undefined);setError('');}}>Discard</button>
      </> : state==='recording' ? <button onClick={()=>recorder.current?.stop()}>Stop recording</button> : <>
        <button disabled={state!=='ready'} onClick={record}>Record with microphone</button>
        <input type="file" aria-label="Choose recording" disabled={state!=='ready'} accept="audio/*" onChange={e=>{
          const file=e.target.files?.[0];
          if(file) select(file);
          e.target.value='';
        }}/>
        <small>Private · MP3, WAV, M4A, OGG or WebM · Up to 100 MB</small>
      </>}
      {error && <small role="alert">{error}</small>}
    </details>
  </div>;
}
