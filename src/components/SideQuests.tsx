import { Recall } from './Recall';
import { SampleStudy } from './SampleStudy';
import { SweaterStudy } from './SweaterStudy';
import { BassLab } from './BassLab';
import { EffectsLab } from './EffectsLab';
import { CoverLog } from './CoverLog';
import { KeysLab } from './KeysLab';
import { DrumStudy } from './DrumStudy';
import { TimingLab } from './TimingLab';
import { quests, refreshers, type QuestLesson } from '../server/quests';
import type { Progress } from './ProgressPage';

const manual = 'https://static.roland.com/assets/media/pdf/TR-08_eng04_W.pdf';

function QuestArt({ id }: { id: string }) {
  return <svg className="quest-art" viewBox="0 0 120 80" aria-hidden="true">
    {id === 'sampling' ? <>{[8,18,38,23,50,29,15,7,22,40,18,9].map((h,i)=><rect key={i} x={10+i*9} y={40-h/2} width={5} height={h} rx={2} fill={i<6?'#751e20':'#bd822c'}/>)}</> : id === 'tr-08' ? <>
      <rect x="5" y="6" width="110" height="68" rx="5" fill="#332d29"/>
      <path d="M11 22h98" stroke="#dd8446" strokeWidth="2"/>
      {[16, 34, 52, 70, 88, 105].map(x => <g key={x}><circle cx={x} cy="37" r="6" fill="#e6d5b8"/><path d={`M${x} 37l2 -5`} stroke="#362821" strokeWidth="2"/></g>)}
      {Array.from({length:16}, (_, i) => <rect key={i} x={12 + i*6.1} y="55" width="5" height="11" rx="1" fill={['#bb4936','#e8873e','#ecbf55','#f7ecdb'][Math.floor(i/4)]}/>)}
    </> : id === 'vintage-keys' ? <>
      <rect x="4" y="12" width="112" height="57" rx="6" fill="#542623"/>
      <path d="M9 31h102v32H9z" fill="#fff6e4"/>
      {[1,2,3,4,5,6,7].map(i=><path key={i} d={`M${9+i*12.75} 31v32`} stroke="#372821" strokeWidth={[3,7].includes(i)?1:6} strokeDasharray="20 12"/>)}
      {[16,26,36].map(x=><circle key={x} cx={x} cy="22" r="3" fill="#deb071"/>)}
    </> : id === 'smooth-criminal' ? <>
      <circle cx="60" cy="40" r="35" fill="#382922"/>
      <circle cx="60" cy="40" r="26" fill="none" stroke="#bd822c"/>
      <circle cx="60" cy="40" r="15" fill="#912f33"/>
      <path d="M56 32v16l12-8z" fill="#fff5e2"/>
    </> : id === 'funk-bass' ? <>
      <rect x="4" y="10" width="112" height="60" rx="7" fill="#392822"/>
      {[22,47,72,97].map((x,i)=><g key={x}><circle cx={x} cy="30" r="9" fill="#dcc199"/><path d={`M${x} 30l${i*3-5} -7`} stroke="#35251c" strokeWidth="2"/></g>)}
      <path d="M12 60l23-14v14l23-14v14l23-14v14l23-14v14" stroke="#eeb651" strokeWidth="2" fill="none"/>
    </> : id === 'audio-effects' ? <>
      {[20,46,72,98].map((x,i)=><g key={x}><path d={`M${x} 9v62`} stroke="#9f886a" strokeWidth="3"/>
        <rect x={x-9} y={[17,47,30,12][i]} width="18" height="17" rx="4" fill="#761e20"/></g>)}
    </> : id === 'drums' ? <>
      {[29,37,45,53,61].map(y => <path key={y} d={`M6 ${y}H114`} stroke="#b59d80"/>)}
      {[18,46,74,102].map((x,i) => <g key={x} transform={`translate(${x},0)`} fill="#751e20">
        <path d={`M-4 21l8 8m0 -8l-8 8 M4 7V${i%2 ? 41 : 57}`} stroke="#751e20" strokeWidth="2"/>
        <ellipse cy={i%2 ? 41 : 57} rx="5" ry="4"/>
      </g>)}
    </> : id === 'synthesis' ? <>
      <path d="M5 40H115 M60 5V75" stroke="#d9cbb6"/>
      <path d="M5 40 Q19 -16 33 40 T61 40 T89 40 T117 40" stroke="#751e20" strokeWidth="3" fill="none"/>
      <path d="M5 61V19H33V61H61V19H89V61H117" stroke="#bd822c" strokeWidth="2" fill="none"/>
    </> : Array.from({length:32}, (_,i) => <rect key={i} x={6+i%8*14} y={13+Math.floor(i/8)*14} width="11" height="11" rx="2"
      fill={[0,2,4,6,10,14,16,21,24,28].includes(i) ? ['#bd822c','#751e20','#67725a','#332d29'][Math.floor(i/8)] : '#e6d9c6'}/>)}
  </svg>;
}

export function SideQuests({ progress, trackId }: { progress: Progress[]; trackId: string | null }) {
  const track = quests.find(q => q.id === trackId);
  const basics = refreshers.find(q => q.id === trackId);
  const saved = (id: string) => progress.find(p => p.lessonId === id);
  const count = (items: QuestLesson[]) => items.filter(item => saved(item.id)?.completedAt).length;
  if (!track) return <section className="library-page quest-library">
    <h1>Side Quests</h1>
    <p>Pick a track and explore it at your own pace.</p>
    <div className="quest-list">{quests.map(q =>
      <a key={q.id} className="card quest-card" href={`/side-quests?track=${q.id}`}>
        <QuestArt id={q.id}/>
        <div><h2>{q.title}</h2><p>{q.description}</p>
          <small>{count(q.lessons)} of {q.lessons.length} lessons complete</small></div>
        <span aria-hidden="true">→</span>
      </a>)}</div>
  </section>;
  return <section className="library-page quest-library">
    <h1>{track.title}</h1><p>{track.description}</p>
    <div className="quest-meta">{count(track.lessons)} of {track.lessons.length} lessons complete · 15 min each</div>
    <a className="quest-back" href="/side-quests">← Side Quests</a>
    {track.id==='synthesis' && <p><a className="quest-back" href="/side-quests?track=funk-bass">Build a funk bass →</a></p>}
    {track.id==='synthesis' && <a className="quest-back" href="/lesson?plan=fx-chorus">Hear how chorus works →</a>}
    {track.id==='smooth-criminal' && <a className="quest-back" href="/lesson?plan=fx-compression">Learn compression before sidechaining →</a>}
    {track.id === 'drums' && <p><a className="quest-back" href="/sheet-music/ugly-sweater-samashi-drums">Ugly Sweater · Full drum score →</a></p>}
    {track.id === 'tr-08' && <Recall/>}
    {track.phases.map((phase, i) => {
      const items = track.lessons.filter(l => l.phase === i + 1);
      return <section className="course-phase" key={phase}>
        <header><span>Phase {i+1}</span><h2>{phase}</h2><small>{count(items)} / {items.length} complete</small></header>
        <div className="card">{items.map(item => {
          const record = saved(item.id);
          return <a key={item.id} href={`/lesson?plan=${item.id}`} className="course-lesson">
            <span className="course-number">{String(track.lessons.indexOf(item)+1).padStart(2,'0')}</span>
            <span><strong>{item.title}</strong><small>{item.subtitle}</small></span>
            <span className="course-status">{record?.completedAt ? '✓ Complete' : record?.checked.length ? `${record.checked.length} of 5 steps` : '15 min'}</span>
            <span aria-hidden="true">→</span>
          </a>;
        })}</div>
      </section>;
    })}
    {basics && <details className="quest-review">
      <summary>Optional review · Foundations</summary>
      {basics.lessons.map(item => <a key={item.id} href={`/lesson?plan=${item.id}`}>
        {item.title} {saved(item.id)?.completedAt ? '✓' : '→'}
      </a>)}
    </details>}
    {track.id === 'tr-08' && <a className="manual-link" href={manual} target="_blank" rel="noopener noreferrer">Roland TR-08 owner’s manual ↗</a>}
  </section>;
}

const patterns: Record<string, [string, number[]][]> = {
  'tr08-build': [['BD · A', [1,9]], ['SD · A', [5,13]], ['BD · B', [1,9]], ['SD · B', [5,13,16]]],
  'tr08-two-parts': [['BD · 1', [1,9]], ['SD · 1', [5,13]], ['BD · 2', [1,9]], ['SD · 2', [5,13,16]]],
  'tr08-cues': [['Snare', [13,15,16]]],
  'beats-trap': [['Kick', [1,7,12]], ['Clap', [9]], ['Hat', [1,3,5,9,11,13,15]]],
  'beats-phonk': [['Kick', [1,8,11]], ['Snare', [5,13]], ['Drift kick', [1,5,9,13]], ['Offbeat', [3,7,11,15]]],
  'tr08-steps': [['BD', [1,9]], ['SD', [5,13]], ['Hat', [1,5,9,13]]],
  'drums-grid': [['Beat', [1,5,9,13]], ['And', [3,7,11,15]]],
  'drums-backbeat': [['Kick', [1,9]], ['Snare', [5,13]], ['Hat', [1,3,5,7,9,11,13,15]]],
  'drums-space': [['Early', [1,8]], ['On beat', [1,9]], ['Late', [1,10]]],
  'drums-fill': [['Kick', [1,9]], ['Snare', [5,13]], ['Tom', [15]]],
};

export function StepReference({ id }: { id: string }) {
  if (id.startsWith('funk-')) return <BassLab key={id} id={id}/>;
  if (id.startsWith('fx-')) return <EffectsLab key={id} id={id}/>;
  if (id.startsWith('sc-')) return <CoverLog id={id}/>;
  if (id.startsWith('keys-')) return <KeysLab key={id} id={id}/>;
  if (id === 'sample-sweater') return <SampleStudy recording="/api/library/recording.mp3"/>;
  if (id === 'kit-sweater') return <SweaterStudy/>;
  if (id.startsWith('kit-')) return <DrumStudy key={id} id={id}/>;
  if (['beats-pocket','beats-swing','tr08-pocket'].includes(id)) return <TimingLab key={id} pocket={id === 'beats-pocket'} />;
  const rows = patterns[id];
  if (!rows) return null;
  return <figure className="step-reference">
    <figcaption>{id === 'tr08-build' ? 'Variations A and B · listen for the extra snare on 16' : id === 'tr08-two-parts' ? 'Parts 1 and 2 · local step numbers' : id === 'tr08-cues' ? 'Fill · snare pickup' : id === 'beats-phonk' ? 'Loose pocket vs. drift · compare pairs' : id === 'beats-trap' ? 'Half-time · before the roll' : id === 'drums-space' ? 'Compare the second kick' : id === 'drums-fill' ? 'Bar four' : 'One bar · 16 steps'}</figcaption>
    <div aria-hidden="true"><span/>{Array.from({length:16}, (_,i) => <span key={i}>{i+1}</span>)}</div>
    {rows.map(([name, steps]) => <div key={name} aria-label={name + ' on steps ' + steps.join(', ')}>
      <strong>{name}</strong>{Array.from({length:16}, (_,i) => <i key={i} className={steps.includes(i+1) ? 'hit' : ''}/>)}
    </div>)}
  </figure>;
}
