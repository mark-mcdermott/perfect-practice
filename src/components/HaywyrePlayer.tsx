export function HaywyrePlayer() {
  return <div>
    <video aria-label="Haywyre — Smooth Criminal (Haywyre cover)" controls playsInline preload="metadata"
      src="/api/library/smooth-criminal-remix.mp4" style={{width:'100%',aspectRatio:'16/9',background:'#211b16',borderRadius:10}}/>
    <details>
      <summary style={{cursor:'pointer',marginBlock:12}}>Listen without video</summary>
      <audio aria-label="Smooth Criminal (Haywyre cover) audio" controls preload="none" src="/api/library/smooth-criminal-remix.mp3" style={{width:'100%'}}/>
    </details>
  </div>;
}
