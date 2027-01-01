import { useEffect, useState } from 'react';
import { trackFor } from '../server/quests';
import { findSong, formats, songs, type Format, type Song } from '../repertoire';

function FormatPanel({song,format,user,solo}: {song:Song;format:Format;user:string;solo:boolean}) {
  const key = JSON.stringify(['practice.repertoire',user,song.slug,format]);
  const [open,setOpen] = useState(()=>{
    if (solo) return true;
    try { return localStorage.getItem(key) !== 'closed'; } catch { return true; }
  });
  function toggle() {
    setOpen(!open);
    try { localStorage.setItem(key,open?'closed':'open'); } catch { /* Private browsing may disable storage. */ }
  }
  const file = song.files[format]!;
  const src = format==='score' ? file+'?embed=1' : '/api/library/'+file;
  const title = song.title+' — '+formats[format];
  return <section className="card song-format">
    <header>
      {solo ? <h2>{formats[format]}</h2> :
        <button aria-expanded={open} aria-controls={format} onClick={toggle}>
          <span aria-hidden="true">{open?'−':'+'}</span>{formats[format]}
        </button>}
      <div>
        {!solo && <a href={`/repertoire/${song.slug}/${format}`} aria-label={'Open '+formats[format]+' alone'}>Open alone ↗</a>}
        {format==='score' ? <a href={file}>Print view</a> :
          <a href={src+'?download'} aria-label={'Download '+formats[format]}>Download</a>}
      </div>
    </header>
    <div id={format} hidden={!open}>
      {open && (format==='midi' ? <p>Open the MIDI file in your DAW or notation editor.</p> :
        format==='mp4' ? <video aria-label={title} controls playsInline preload="metadata" src={src}/> :
        format==='mp3' ? <audio aria-label={title} controls preload="none" src={src}/> :
        <iframe loading="lazy" title={title} src={src}/>)}
    </div>
  </section>;
}

const statuses = ['Learned', 'In Progress', 'Unstarted'] as const;
type Status = typeof statuses[number];

function statusKey(user: string, song: Song) {
  return JSON.stringify(['practice.song-status', user, song.slug]);
}

function songStatus(user: string, song: Song, activity: Set<string>): Status {
  try {
    const saved = localStorage.getItem(statusKey(user, song));
    const status = statuses.find(value => value === saved);
    if (status) return status;
  } catch { /* Fall back to logged practice. */ }
  return (song.trackId && activity.has(song.trackId)) || song.lessonIds?.some(id => activity.has(id)) ? 'In Progress' : 'Unstarted';
}

function SongStatus({user, song, initial}: {user: string; song: Song; initial: Status}) {
  const [status, setStatus] = useState(initial);
  const [failed, setFailed] = useState(false);
  return <label className="song-status">Learning status
    <select value={status} onChange={event => {
      const value = event.target.value as Status;
      try {
        localStorage.setItem(statusKey(user, song), value);
        setStatus(value);
        setFailed(false);
      } catch { setFailed(true); }
    }}>
      {statuses.map(value => <option key={value}>{value}</option>)}
    </select>
    {failed && <small role="alert">Couldn’t save this change in your browser.</small>}
  </label>;
}

export function Repertoire({path,user,entries}:{path:string;user:string;entries:{lessonId:string}[]}) {
  const activity = new Set<string>();
  for (const {lessonId} of entries) {
    activity.add(lessonId);
    const track = trackFor(lessonId);
    if (track) activity.add(track.id);
  }
  const match = findSong(path);
  useEffect(()=>{
    const previous = document.title;
    document.title = (match ? [match.song.title,match.song.artist,match.format && formats[match.format]].filter(Boolean).join(' · ') : 'Repertoire')+' | Perfect Practice';
    return ()=>{document.title=previous;};
  },[path]);
  if (!match) {
    const groups: Record<Status, Song[]> = { Learned: [], 'In Progress': [], Unstarted: [] };
    for (const song of songs) groups[songStatus(user, song, activity)].push(song);
    return <section className="library-page">
      <h1>Repertoire</h1>
      {statuses.map(status => <section className="song-group" key={status} aria-label={status}>
        {status !== 'Learned' && <h2>{status}</h2>}
        {groups[status].length ? <ul className="song-index">{groups[status].map(song =>
          <li key={song.slug}><a href={'/repertoire/'+song.slug}><strong>{song.title}</strong><span>{song.artist}</span></a></li>
        )}</ul> : <p>{status === 'Learned' ? 'Mark a song as learned on its page to add it here.' : 'No songs here yet.'}</p>}
      </section>)}
    </section>;
  }
  const {song,format} = match;
  const visible = format ? [format] : Object.keys(song.files) as Format[];
  return <section className="library-page song-page">
    <h1>{song.title}</h1>
    <div className="song-byline"><em>{song.artist}</em>
      {!format && <SongStatus key={song.slug} user={user} song={song} initial={songStatus(user, song, activity)} />}
      <a href={format?'/repertoire/'+song.slug:'/repertoire'}>← {format?'All formats':'Repertoire'}</a>
    </div>
    {visible.map(kind=><FormatPanel key={kind} user={user} song={song} format={kind} solo={!!format}/>)}
    {song.source && <p className="song-source">Source · <a href={song.source.url} target="_blank" rel="noreferrer">
      {song.source.channel} on {song.source.platform} ↗
    </a></p>}
    {!format && song.links.length > 0 && <div className="song-links">{song.links.map(([label,url])=>
      <a key={url} href={url} target={url.startsWith('https:')?'_blank':undefined} rel="noreferrer">{label}</a>)}</div>}
  </section>;
}
