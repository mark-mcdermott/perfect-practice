const tap = 'Hold TAP', start = 'Press START/STOP', release = 'Release TAP';
const clear = 'Hold CLEAR', second = 'PATTERN WRITE · 2ND PART', first = 'PATTERN WRITE · 1ST PART';
const step = (n:number) => 'Press '+n;

export const cards = [
  {
    id:'copy', lesson:'tr08-copy', title:'Copy 3 into 7',
    prompt:'Playback is stopped in Pattern Write. Slot 7 is disposable. Copy slot 3 into it and finish with TAP released.',
    steps:[step(7),tap,step(3),start,release], extras:[clear],
    why:'Select the destination first. Keep TAP down through confirmation to protect the original.',
  },
  {
    id:'cancel', lesson:'tr08-copy', title:'Cancel a pending copy',
    prompt:'You’re holding TAP and have selected a source. You realize the destination contains a favorite pattern. What do you do?',
    steps:[release], extras:[start,'Press CLEAR','Turn VALUE'],
    why:'Releasing TAP before confirmation cancels the copy.',
  },
  ...['A-b','b-A'].map((direction,i)=>({
    id:'variation-'+i, lesson:'tr08-copy', title:i?'Copy B into A':'Copy A into B',
    prompt:'The pattern is selected and stopped in Pattern Write. The destination variation is disposable. Choose the display setting, confirm and release.',
    steps:[tap,'VALUE → '+direction,start,release], extras:['VALUE → '+(i?'A-b':'b-A'),clear],
    why:'The display reads from source to destination. Keep TAP held while turning VALUE and confirming.',
  })),
  ...[16,8,0].map(length=>({
    id:'length-'+length, lesson:'tr08-two-parts', title:length?'Set part 2 to '+length+' steps':'Disable part 2',
    prompt:'A spare pattern is running. Start by selecting the write mode, then set the length. Leave part 1 alone.',
    steps:[second,clear,length?step(length):'Press TAP'],
    extras:[first,...[step(16),step(8),'Press TAP'].filter(s=>s!==(length?step(length):'Press TAP'))],
    why:'CLEAR plus the last step sets the length. CLEAR plus TAP sets it to zero. A and B share the length.',
  })),
  ...[1,3].map(beat=>({
    id:'fill-'+beat, lesson:'tr08-cues', title:'Cue a fill on beat '+beat,
    prompt:'In Manual Play, you press TAP on beat '+beat+' of a one-bar rhythm. When does the fill start?',
    steps:[beat===1?'Beat 2 of this bar':'Beat 1 of the next bar'],
    extras:[beat===1?'Beat 1 of the next bar':'Beat 2 of this bar','Immediately','Beat 4 of this bar'],
    why:'A beat-one cue brings the fill in on beat two. A later cue waits for the next measure.',
  })),
  {
    id:'intro', lesson:'tr08-cues', title:'Open with a one-shot intro',
    prompt:'Manual Play is stopped. The rhythm, fill and variation are selected. Arm the intro and begin playback.',
    steps:['Press TAP',start], extras:[tap,'Press CLEAR'],
    why:'A single TAP while stopped arms the intro. START/STOP launches it before the main rhythm.',
  },
  {
    id:'shuffle', lesson:'tr08-pocket', title:'Adjust shuffle',
    prompt:'Which button do you hold, and which dial do you turn to change shuffle while keeping tempo steady?',
    steps:['Hold BANK/TEMPO/SHUFFLE','Turn FINE/VALUE'], extras:['Turn TEMPO','Hold MENU/SUB STEP',tap],
    why:'Hold the bank button while turning the fine dial. Shuffle changes the repeating feel.',
  },
  {
    id:'substep', lesson:'tr08-pocket', title:'Delay one hi-hat hit',
    prompt:'The hat is selected in running Pattern Write. Place one hit halfway between steps 13 and 14 on a spare copy.',
    steps:['Hold MENU/SUB STEP',step(13)], extras:[step(14),'Hold BANK/TEMPO/SHUFFLE',clear],
    why:'Use the earlier step as the anchor. A substep adds half a step without changing global shuffle.',
  },
];

export type Review = {stage:number; due:number};
export type Reviews = Record<string,Review>;
export const intervals = [1,3,7,14,30,60,90];
export function nextReview(previous:Review | undefined, correct:boolean, now:number): Review {
  if (!correct) return {stage:0,due:now};
  if (previous && previous.due > now) return previous;
  const stage = Math.min((previous?.stage ?? 0)+1, intervals.length);
  return {stage,due:now+intervals[stage-1]*86400000};
}
