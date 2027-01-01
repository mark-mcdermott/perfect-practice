export function FunkyJam() {
  return <article className="funky-jam">
    <small>Thiago Gomes · 1:18 · 720p</small>
    <h2>Funky Jam</h2>
    <video aria-label="Thiago Gomes performing Funky Jam" controls playsInline preload="metadata"
      src="/api/library/funky-jam.mp4" style={{width:'100%',aspectRatio:'16/9',background:'#211b16',borderRadius:10}}/>
    <details>
      <summary style={{cursor:'pointer',marginBlock:12}}>Listen without video</summary>
      <audio aria-label="Funky Jam audio" controls preload="none" src="/api/library/funky-jam.mp3" style={{width:'100%'}}/>
    </details>
    <p>Download originals · <a href="/api/library/funky-jam.mp4?download">MP4</a> · <a href="/api/library/funky-jam.mp3?download">MP3</a></p>
    <a className="quest-back" href="https://www.youtube.com/watch?v=a57VrjEOBn4" target="_blank" rel="noreferrer">Original on YouTube ↗</a>
  </article>;
}
