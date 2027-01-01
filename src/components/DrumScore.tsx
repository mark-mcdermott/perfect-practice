import systems from '../scores/ugly-sweater-samashi-drums.json';

// Coordinates are in score points, relative to the middle line of each system.
// Each symbol's origin is its left edge and musical baseline.
const symbols = {
  clef: <path d="M0 -5h2.4V5H0zM4.5 -5h2.4V5H4.5z"/>,
  oval: <ellipse cx="3.22" rx="3.42" ry="2.24" transform="rotate(-23 3.22 0)"/>,
  cross: <path d="M.35 -2.65 6.1 2.65M.35 2.65 6.1 -2.65" stroke="currentColor" strokeWidth="1.05"/>,
  dot: <circle cx="1" r="1"/>,
  wholeRest: <rect width="6.45" height="2.55"/>,
  halfRest: <rect y="-2.55" width="6.45" height="2.55"/>,
  quarterRest: <path d="M.6 -7.4 5 -2.2Q1.8 .4 5 3.1Q-.6 1 3.2 6.7Q-1 4.1 1.3 1.2Q2 .55 3.5 1.5L.1 -2.1 2.6 -4.3Z"/>,
  eighthRest: <path d="M5.6 -3.5 3 5H2L4.3 -2Q.2 .1 0 -2.6A1.35 1.35 0 1 1 2.7 -2.6Q3.7 -2 5.6 -3.5Z"/>,
  sixteenthRest: <path d="M6.9 -6 3 6.6H2L4 -.1Q.1 2 0 -.9A1.3 1.3 0 1 1 2.6 -.9Q4.5 -.3 5.3 -4.9Q1.4 -2.8 1.3 -5.7A1.3 1.3 0 1 1 3.9 -5.7Q5 -5 6.9 -6Z"/>,
  flag: <path d="M0 0H.5C1.2 5 8 6 4.3 13C6 7.5 1.4 6 .1 4Z"/>,
  doubleFlag: <path d="M0 0H.5C1 -2 6 -4 5.6 -9Q5 -6 0 -4ZM0 -4H.5C1 -6 7 -8 5 -14Q5 -10 0 -8Z"/>,
  one: <text x="3.5" y="4">1</text>,
  three: <text x="4.5" y="4">3</text>,
  four: <text x="4.5" y="4">4</text>,
};

type StaffData = {first:number; last:number; lines:Record<string,string>; beams:string; marks:Record<string,number[][]>}[];
export function DrumScore({loop}: {loop?: StaffData}) {
  return <main className="score">
    <header><div><small>Drum kit · 4/4 · ♩ = 70</small>
      <h1>Ugly Sweater</h1><p>Samashi</p></div>
      <a href="/lesson?plan=kit-map">Practice bar 6 →</a>
    </header>
    <section id="main-loop">
      <h2>Main loop</h2>
      {loop && <Staff data={loop} label="Main loop · two measures of 4/4"/>}
      <div className="loop-files">
        <a href="/api/library/main-loop.pdf">View loop PDF</a>
        <a href="/api/library/main-loop.mid?download">Download MIDI ↓</a>
      </div>
    </section>
    <h2>Full transcription</h2>
    <Staff data={systems} label="Full drum score. Scroll horizontally on smaller screens."/>
    <footer>Drum transcription · 37 bars · The source has no kit legend. Check instrument assignments against the recording.</footer>
  </main>;
}

function Staff({data,label}: {data: StaffData | typeof systems; label: string}) {
  return <div className="staves" tabIndex={0} role="region" aria-label={label}>
      {data.map(({first,last,lines,beams,marks}) =>
        <svg key={first} id={data === systems ? 'bar-'+first : 'loop-bars'} viewBox="19 -35 560 69" role="img" aria-label={'Bars '+first+' through '+last}>
          <text x="22" y="-14" fontSize="9" fill="var(--wine)">{first}</text>
          {[-2,-1,0,1,2].map(n=><path key={n} d={`M${first===1?67.3:42.5} ${n*4.96}H569.5`} stroke="currentColor" strokeWidth=".53" opacity=".72"/>)}
          {Object.entries(lines).map(([width,d])=><path key={width} d={d} stroke="currentColor" strokeWidth={width}/>)}
          <path d={beams}/>
          {Object.entries(marks).map(([name,points])=>
            <g key={name} data-mark={name} fontSize="14" fontWeight="bold" textAnchor="middle">
              {points.map(([x,y]: number[],i: number)=><g key={i} transform={`translate(${x} ${y})`}>{symbols[name as keyof typeof symbols]}</g>)}
            </g>)}
        </svg>)}
    </div>;
}
