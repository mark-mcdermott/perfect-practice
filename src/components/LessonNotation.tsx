type Example = { title: string; pitches: string; chord?: boolean; bass?: boolean };
const scale = (title: string, pitches: string, bass = false): Example => ({ title, pitches, bass });
const chord = (title: string, pitches: string): Example => ({ title, pitches, chord: true });

export const examples: Record<string, Example[]> = {
  'keyboard-geography': [chord('C major triad', 'C4 E4 G4')],
  'a-minor': [
    scale('C major', 'C4 D4 E4 F4 G4 A4 B4 C5'),
    scale('A natural minor', 'A3 B3 C4 D4 E4 F4 G4 A4'),
  ],
  'triad-inversions': [
    chord('Root position', 'C4 E4 G4'), chord('First inversion', 'E4 G4 C5'), chord('Second inversion', 'G4 C5 E5'),
  ],
  'reading-grand-staff': [
    scale('Middle C · treble', 'E4 D4 C4'), scale('Middle C · bass', 'A3 B3 C4', true),
  ],
  'key-g-major': [
    scale('G major', 'G4 A4 B4 C5 D5 E5 F♯5 G5'),
    scale('E natural minor', 'E4 F♯4 G4 A4 B4 C5 D5 E5'),
    chord('G major triad', 'G4 B4 D5'), chord('E minor triad', 'E4 G4 B4'),
  ],
  'key-f-major': [
    scale('F major', 'F4 G4 A4 B♭4 C5 D5 E5 F5'),
    scale('D natural minor', 'D4 E4 F4 G4 A4 B♭4 C5 D5'),
    chord('F major triad', 'F4 A4 C5'), chord('D minor triad', 'D4 F4 A4'),
  ],
  'triad-colors': [
    chord('C major', 'C4 E4 G4'), chord('C minor', 'C4 E♭4 G4'),
    chord('C diminished', 'C4 E♭4 G♭4'), chord('C augmented', 'C4 E4 G♯4'),
  ],
  'seventh-chords': [
    chord('Cmaj7', 'C4 E4 G4 B4'), chord('C7', 'C4 E4 G4 B♭4'), chord('Cm7', 'C4 E♭4 G4 B♭4'),
  ],
  'circle-fifths': [
    scale('Ascending fifths', 'C4 G4 D5'), scale('Relative minors', 'A3 E4 B4'),
    scale('G major', 'G4 A4 B4 C5 D5 E5 F♯5 G5'), scale('D major', 'D4 E4 F♯4 G4 A4 B4 C♯5 D5'),
  ],
  'major-ii-v-i': [
    chord('ii · Dm7', 'D4 F4 A4 C5'), chord('V · G7', 'G4 B4 D5 F5'), chord('I · Cmaj7', 'C4 E4 G4 B4'),
  ],
  'minor-scales': [
    scale('A natural minor', 'A3 B3 C4 D4 E4 F4 G4 A4'),
    scale('A harmonic minor', 'A3 B3 C4 D4 E4 F4 G♯4 A4'),
    scale('A jazz melodic minor', 'A3 B3 C4 D4 E4 F♯4 G♯4 A4'),
  ],
  'minor-ii-v-i': [
    chord('ii · Bø7', 'B3 D4 F4 A4'), chord('V · E7', 'E4 G♯4 B4 D5'), chord('i · Am', 'A4 C5 E5'),
  ],
  'autumn-leaves': [
    chord('Major seventh shell · Cmaj7', 'C4 E4 B4'),
    chord('Minor seventh shell · Cm7', 'C4 E♭4 B♭4'),
  ],
  'phrasing-blues': [
    scale('C blues scale', 'C4 E♭4 F4 G♭4 G♮4 B♭4 C5'), chord('Landing tones · C', 'C4 E4 G4'),
  ],
  'creative-grooves': [
    chord('Example loop · Cmaj7', 'C4 E4 G4 B4'), chord('Second chord · Am7', 'A3 C4 E4 G4'),
    scale('Bass roots', 'C3 A2', true),
  ],
};

// One diatonic step is half a staff space. Clef reference lines are E4 and G2.
function staffStep(pitch: string, bass: boolean) {
  return 'CDEFGAB'.indexOf(pitch[0]) + Number(pitch.slice(-1)) * 7 - (bass ? 18 : 30);
}

export function LessonStaff({ example }: { example: Example }) {
  const { title, pitches, chord, bass = false } = example;
  const notes = pitches.split(' ');
  const names = notes.map(note => note.slice(0, -1));
  // Reserve space before each altered pitch so its accidental clears the previous note.
  const spacing = Math.max(26, 120 / notes.length);
  let cursor = 42;
  const centers = names.map(name => {
    if (name.length > 1) cursor += 13;
    const center = cursor + spacing / 2;
    cursor += spacing;
    return center;
  });
  const width = chord ? 166 : cursor + 5;
  const y = (step: number) => 68 - step * 5.5;
  return <div className="notation-panel lesson-staff">
    <h3>{title}</h3>
    <svg viewBox={`0 0 ${width} 113`} role="img" aria-label={`${bass ? 'Bass' : 'Treble'} clef: ${notes.join(', ')}`}>
      {[0, 2, 4, 6, 8].map(step =>
        <path key={step} d={`M0 ${y(step)}h${width}`} stroke="currentColor" strokeWidth=".9" />)}
      <text x="2" y={bass ? 57 : 64} fontSize={bass ? 42 : 54}>{bass ? '𝄢' : '𝄞'}</text>
      {notes.map((note, index) => {
        const step = staffStep(note, bass);
        const x = chord ? width / 2 : centers[index];
        const accidental = names[index].slice(1);
        const ledger = [];
        for (let line = -2; line >= step; line -= 2) ledger.push(line);
        for (let line = 10; line <= step; line += 2) ledger.push(line);
        return <g key={index}>
          {ledger.map(line => <path key={line} d={`M${x - 12} ${y(line)}h24`} stroke="currentColor" />)}
          {accidental && <text x={x - 9 - (chord && names[index - 1]?.length > 1 ? 12 : 0)}
            y={y(step) + 6} textAnchor="end" fontSize="17">{accidental}</text>}
          <ellipse cx={x} cy={y(step)} rx="7" ry={chord ? 4.5 : 5.4}
            transform={`rotate(-14 ${x} ${y(step)})`} stroke={chord ? 'currentColor' : 'none'}
            strokeWidth="2" fill={chord ? 'none' : 'currentColor'} />
          {!chord && <text x={x} y="106" textAnchor="middle" fontSize="17" fontStyle="italic">{names[index].replace("♮", "")}</text>}
        </g>;
      })}
      {chord && <text x={width / 2} y="106" textAnchor="middle" fontSize="17" fontStyle="italic">{names.join(' – ')}</text>}
    </svg>
  </div>;
}
