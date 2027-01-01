import { useEffect, useState } from 'react';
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
      {open && (format==='mp4' ? <video aria-label={title} controls playsInline preload="metadata" src={src}/> :
        format==='mp3' ? <audio aria-label={title} controls preload="none" src={src}/> :
        <iframe loading="lazy" title={title} src={src}/>)}
    </div>
  </section>;
}

export function Repertoire({path,user}:{path:string;user:string}) {
  const match = findSong(path);
  useEffect(()=>{
    const previous = document.title;
    document.title = (match ? [match.song.title,match.song.artist,match.format && formats[match.format]].filter(Boolean).join(' · ') : 'Repertoire')+' | Perfect Practice';
    return ()=>{document.title=previous;};
  },[path]);
  if (!match) return <section className="library-page">
    <h1>Repertoire</h1>
    <ul className="song-index">{songs.map(song=>
      <li key={song.slug}><a href={'/repertoire/'+song.slug}><strong>{song.title}</strong><span>{song.artist}</span></a></li>
    )}</ul>
  </section>;
  const {song,format} = match;
  const visible = format ? [format] : Object.keys(song.files) as Format[];
  return <section className="library-page song-page">
    <h1>{song.title}</h1>
    <div className="song-byline"><em>{song.artist}</em>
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
