export const formats = {
  loop: 'Main loop · PDF',
  midi: 'Main loop · MIDI',
  mp4: 'Video · MP4',
  mp3: 'Audio · MP3',
  score: 'Drum score',
  pdf: 'Original sheet music · PDF',
};
export type Format = keyof typeof formats;
export type Song = {
  slug: string;
  title: string;
  artist: string;
  files: Partial<Record<Format,string>>;
  source?: { platform: 'YouTube' | 'SoundCloud'; url: string; channel: string };
  lessonIds?: string[];
  trackId?: string;
  links: [string,string][];
};

export const songs: Song[] = [
  {
    slug:'back-at-the-chicken-shack', title:'Back at the Chicken Shack', artist:'Jimmy Smith',
    source:{platform:'YouTube',channel:'Jimmy Smith',url:'https://www.youtube.com/watch?v=3Q1GFRbeMMk'},
    files:{mp3:'back-at-the-chicken-shack.mp3'},
    links:[['Hammond B-3 and Leslie','/lesson?plan=keys-wheel']],
  },
  {
    slug:'funky-jam', title:'Deep House (moog & dx-7)', artist:'Thiago Gomes',
    source:{platform:'YouTube',channel:'Thiago Gomes',url:'https://www.youtube.com/watch?v=a57VrjEOBn4'},
    files:{mp4:'funky-jam.mp4',mp3:'funky-jam.mp3'},
    lessonIds:['funk-phatty'],
    links:[['Little Phatty lesson','/lesson?plan=funk-phatty']],
  },
  {
    slug:'dreamer', title:'Dreamer', artist:'Supertramp',
    source:{platform:'YouTube',channel:'Supertramp',url:'https://www.youtube.com/watch?v=7fdAFmtq-o8'},
    files:{mp3:'dreamer.mp3'},
    links:[['Rhodes or Wurli?','/lesson?plan=keys-tines']],
  },
  {
    slug:'firewood', title:'Firewood', artist:'SISKIYOU',
    source:{platform:'SoundCloud',channel:'SISKIYOU',url:'https://soundcloud.com/siskiyousound/firewood-ft-leo-goh'},
    files:{mp3:'firewood.mp3'}, links:[],
  },
  {
    slug:'iambic-5-poetry', title:'Iambic 5 Poetry', artist:'Squarepusher',
    source:{platform:'YouTube',channel:'Warp Records',url:'https://www.youtube.com/watch?v=xihg0s9_1eo'},
    files:{mp4:'iambic-5-poetry.mp4',mp3:'iambic-5-poetry.mp3'}, links:[],
  },
  {
    slug:'resistance-spor-remix', title:'Resistance (Spor Remix)', artist:'Muse',
    source:{platform:'YouTube',channel:'Stanislav Maevsky',url:'https://www.youtube.com/watch?v=5NP1kSeEhaY'},
    files:{mp4:'resistance-spor-remix.mp4',mp3:'resistance-spor-remix.mp3'}, links:[],
  },
  {
    slug:'riders-on-the-storm', title:'Riders on the Storm', artist:'The Doors',
    source:{platform:'YouTube',channel:'The Doors',url:'https://www.youtube.com/watch?v=7G2-FPlvY58'},
    files:{mp3:'riders-on-the-storm.mp3'},
    links:[['Rhodes or Wurli?','/lesson?plan=keys-tines']],
  },
  {
    slug:'saga-of-harrison-crabfeathers', title:'Saga Of Harrison Crabfeathers', artist:'Dave Anderson Trio',
    source:{platform:'YouTube',channel:'The Dave Anderson Trio - Topic',url:'https://www.youtube.com/watch?v=JpVc4LPl-JU'},
    files:{mp4:'saga-of-harrison-crabfeathers.mp4',mp3:'saga-of-harrison-crabfeathers.mp3'}, links:[],
  },
  {
    slug:'smooth-criminal-remix', title:'Smooth Criminal (Haywyre cover)', artist:'Haywyre',
    source:{platform:'YouTube',channel:'Haywyre',url:'https://www.youtube.com/watch?v=vLXS0EGwCZg'},
    files:{mp4:'smooth-criminal-remix.mp4',mp3:'smooth-criminal-remix.mp3'},
    trackId:'smooth-criminal',
    links:[['Smooth Criminal lessons','/side-quests?track=smooth-criminal']],
  },
  {
    slug:'ugly-sweater', title:'Ugly Sweater', artist:'Samashi',
    files:{mp3:'recording.mp3',score:'/sheet-music/ugly-sweater-samashi-drums',pdf:'drums.pdf',loop:'main-loop.pdf',midi:'main-loop.mid'},
    lessonIds:['kit-map','kit-sweater','sample-sweater'],
    links:[['Practice bar 6','/lesson?plan=kit-map'],['Explore the sample','/lesson?plan=sample-sweater']],
  },
];

export function findSong(path:string) {
  const [slug,format,...extra] = path.split('/');
  const song = songs.find(item=>item.slug===slug);
  if (!song || extra.length || (format && !Object.hasOwn(song.files,format))) return;
  return {song,format:format as Format | undefined};
}
