export const formats = {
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
  links: [string,string][];
};

export const songs: Song[] = [
  {
    slug:'firewood', title:'Firewood (feat. Leo Goh)', artist:'Siskyou',
    files:{mp3:'firewood.mp3'}, links:[],
  },
  {
    slug:'funky-jam', title:'Funky Jam', artist:'Thiago Gomes',
    files:{mp4:'funky-jam.mp4',mp3:'funky-jam.mp3'},
    links:[['Little Phatty lesson','/lesson?plan=funk-phatty'],['Original on YouTube ↗','https://www.youtube.com/watch?v=a57VrjEOBn4']],
  },
  {
    slug:'smooth-criminal-remix', title:'Smooth Criminal (Remix)', artist:'Haywyre',
    files:{mp4:'smooth-criminal-remix.mp4',mp3:'smooth-criminal-remix.mp3'},
    links:[['Smooth Criminal lessons','/side-quests?track=smooth-criminal'],['Original on YouTube ↗','https://www.youtube.com/watch?v=vLXS0EGwCZg']],
  },
  {
    slug:'ugly-sweater', title:'Ugly Sweater', artist:'Samashi',
    files:{mp3:'recording.mp3',score:'/sheet-music/ugly-sweater-samashi-drums',pdf:'drums.pdf'},
    links:[['Practice bar 6','/lesson?plan=kit-map'],['Explore the sample','/lesson?plan=sample-sweater']],
  },
];

export function findSong(path:string) {
  const [slug,format,...extra] = path.split('/');
  const song = songs.find(item=>item.slug===slug);
  if (!song || extra.length || (format && !Object.hasOwn(song.files,format))) return;
  return {song,format:format as Format | undefined};
}
