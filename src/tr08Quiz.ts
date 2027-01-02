const tap = 'Hold TAP', start = 'Press START/STOP', release = 'Release TAP';
const clear = 'Hold CLEAR', second = 'PATTERN WRITE · 2ND PART', first = 'PATTERN WRITE · 1ST PART';
const step = (n:number) => 'Press '+n;

export const cards = [
  {
    id:'bank', lesson:'tr08-build', title:'Find bank 2, rhythm 7',
    prompt:'In Manual Play, select the bank and basic rhythm in a single hold, then release.',
    steps:['Hold BANK/TEMPO/SHUFFLE',step(2),step(7),'Release BANK'], extras:[tap,'Turn FINE/VALUE'],
    why:'Keep BANK down through both numbers. Releasing after only the bank leaves the previous pattern selected.',
  },
  {
    id:'clear-a', lesson:'tr08-build', title:'Clear a spare A',
    prompt:'Playback is stopped in the correct bank. Both variations of slot 7 are disposable. Follow the manual’s order to clear A.',
    steps:['PATTERN CLEAR',step(7),'BASIC-VARIATION → A','Press CLEAR'], extras:[first,'BASIC-VARIATION → B'],
    why:'Verify the slot before clearing. Both parts of A are erased. The shared lengths reset to 16 and 0.',
  },
  {
    id:'write-a', lesson:'tr08-build', title:'Start writing A',
    prompt:'A is selected and freshly cleared. Start the sequencer in the correct mode, then apply four steps per beat.',
    steps:[first,start,'PRE-SCALE → 4 steps per beat','Press CLEAR'], extras:[second,'PATTERN CLEAR'],
    why:'In running Pattern Write, tapping CLEAR applies the scale. Pattern Clear mode would erase the position.',
  },
  {
    id:'beat-a', lesson:'tr08-build', title:'Build the A groove',
    prompt:'On a blank 16-step A, put kicks on beats 1 and 3 and snares on 2 and 4. Enter kick first, then snare, each in ascending order.',
    steps:['Select BD',step(1),step(9),'Select SD',step(5),step(13)], extras:[step(4),step(12)],
    why:'At four steps per beat, the downbeats land on steps 1, 5, 9 and 13.',
  },
  {
    id:'alternate', lesson:'tr08-build', title:'Give B a pickup',
    prompt:'A has been copied to B. Writing is running in the first part with A selected. Choose the variation, select snare, add the last sixteenth, stop and set up alternating playback in Manual Play.',
    steps:['BASIC-VARIATION → B','Select SD',step(16),start,'MANUAL PLAY','BASIC-VARIATION → AB'],
    extras:[second,step(15)],
    why:'Edit B alone. When you start again with AB, the extra snare plays every other bar.',
  },
  ...['L.dCy','nrN'].map((value,i)=>({
    id:'kick-type-'+i, lesson:'tr08-build', title:i?'Restore the normal kick':'Switch to the long kick',
    prompt:'From the main panel, change BD TYPE to '+(i?'Normal':'Long Decay')+' and leave the menu. Keep the front-panel decay knob fixed.',
    steps:['Open MENU','VALUE → bd','Press TAP','VALUE → '+value,'Exit with MENU'],
    extras:['VALUE → '+(i?'L.dCy':'nrN'),'VALUE → dECY',start],
    why:'The bd item selects the kick type. TAP switches to editing the value. L.dCy gives the longer tail and nrN returns to Normal.',
  })),
  {
    id:'copy-parts', lesson:'tr08-two-parts', title:'Repeat the first part',
    prompt:'Part 2 is enabled but empty. How does the manual have you reproduce the first part there?',
    steps:['Select 2ND PART and re-enter the hits'], extras:['Use A-b','Hold TAP and press 2','Switch BASIC-VARIATION to AB'],
    why:'The manual documents copying patterns and variations. It gives no direct part-copy command. Write each instrument again using local step numbers.',
  },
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
