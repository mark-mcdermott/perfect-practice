import type { Lesson } from './lessons';

type Exercise = [label: string, task: string, practice: string, check: string];
type Exercises = [Exercise, Exercise, Exercise, Exercise, Exercise];
export type QuestLesson = Lesson & { exercises: Exercises };
function unit(id: string, phase: number, title: string, subtitle: string, notes: string, exercises: Exercises): QuestLesson {
  return { id, phase, title, subtitle, notes, exercises, duration: 15, focus: subtitle, steps: exercises.map(e => e[1]) };
}

export const quests = [
  {
    id: 'tr-08', title: 'TR-08', description: 'Get comfortable with the panel, build a beat and play a fill.',
    phases: ['Meet the machine', 'Write and perform'],
    lessons: [
      unit('tr08-play', 1, 'Your first loop', 'Just play something. No editing yet.', 'Start with the volume low. Leave CLEAR and the write modes alone today. You only need the mode dial, variation switch, number buttons and transport.', [
        ['Find play', 'Set the mode to MANUAL PLAY', 'Locate the mode dial. Select MANUAL PLAY rather than PLAY, which runs a composed track. Set the measure selector to MANUAL so no automatic fills interrupt you.', 'Point to START/STOP and the row marked BASIC RHYTHM. Leave the machine stopped.'],
        ['Choose a rhythm', 'Select a basic rhythm and variation A', 'Set BASIC-VARIATION to A. Press one of BASIC RHYTHM 1–12. Its indicator should blink. Note which number you chose.', 'Can you tell the basic rhythms apart from the four intro and fill buttons at the right?'],
        ['Start and stop', 'Start a loop and find the first beat', 'Press START/STOP once. Bring the volume up gently and watch the lights travel. If the pattern is empty, try another basic rhythm or B. Stop with the same button.', 'Start again and tap your leg on the first beat of each repeat.'],
        ['Tempo', 'Slow the loop down and count along', 'Note the displayed tempo. Turn TEMPO toward 85 BPM. Count four steady beats against the loop. Use FINE for a small adjustment, then restore the original tempo.', 'Does the pattern keep its order of sounds as the speed changes?'],
        ['A and B', 'Compare A, B and AB, then stop', 'Listen for two repeats on A and two on B. Try AB to alternate them. Some slots have identical or empty variations. Return to A and press START/STOP.', 'Can you start the same pattern again without the instructions? Write down its number and variation.'],
      ]),
      unit('tr08-voices', 1, 'Find the voices', 'Learn the sound of one control at a time.', 'Use MANUAL PLAY and a loop with a kick, snare and hat. Photograph the panel so you can restore the knob positions. These settings are separate from the pattern.', [
        ['Balance', 'Identify the bass drum by ear', 'Start the loop. Find the bass drum LEVEL and slowly bring it down, then back to its starting point. Keep the master volume steady.', 'Can you tap the missing low hits while its level is down?'],
        ['Kick tail', 'Compare short and long bass drum decay', 'Turn bass drum DECAY left a little for a shorter tail, then right for a longer one. Listen to the silence before the next hit.', 'Restore the original setting. Did the attack move or just the tail?'],
        ['Snare', 'Separate the snare body from the wire sound', 'Find SNAPPY on the snare. Turn it left to soften the wire sound. Bring it back gradually until you hear the bright edge again.', 'Compare that with a small move of TONE. Return both to their marks.'],
        ['Hats', 'Distinguish open and closed hi-hats', 'Lower one hat LEVEL at a time. Listen for a short tick and a longer splash. If only one is present, change basic rhythms while still in MANUAL PLAY.', 'Restore the levels. Which hat makes it easier to follow the beat?'],
        ['Mix', 'Build a balance and restore the panel', 'Start with hats low. Bring the kick and snare into balance, then add enough hat to hear the subdivisions. Compare at a quiet volume.', 'Stop and match the knobs to your photo. Name one control you would reach for to make a sound shorter.'],
      ]),
      unit('tr08-steps', 2, 'Program a first pattern', 'Follow one instrument across sixteen steps.', 'Edits change stored patterns. Use only a verified spare 16-step, one-part pattern with four steps per beat. If unsure, rehearse on paper with a row numbered 1–16. No clearing is needed.', [
        ['Choose a slot', 'Confirm a spare pattern or draw a paper grid', 'In MANUAL PLAY audition the intended bank, basic rhythm and A variation. Silence alone does not prove a slot is unused. If you cannot confirm it is spare, use paper for all five steps.', 'Record the slot and variation. Leave CLEAR untouched.'],
        ['Step mode', 'Identify the four beat starts', 'On a confirmed spare slot choose PATTERN WRITE 1ST PART and press START/STOP. Check for a 16-step pass in four groups of four. If the length or division differs, stop and use paper.', 'Point to 1, 5, 9 and 13 as the four beat starts.'],
        ['Kick', 'Put bass drum on steps 1 and 9', 'Turn the instrument selector to BD. The numbered buttons toggle hits for this instrument. Turn on 1 and 9 only if unlit. On paper mark these positions on the BD row.', 'Listen for two equally spaced kicks or tap the marked positions.'],
        ['Snare', 'Place the snare on 5 and 13', 'Select SD. Turn on steps 5 and 13. Switch back to BD to see its separate row, then return to SD. On paper use a second row.', 'Count one through four. The snare should answer the kick on two and four.'],
        ['Review', 'Add closed hats and check playback', 'Select the closed hi-hat at the hat end of the selector. Add 1, 5, 9 and 13. Stop with START/STOP, switch to MANUAL PLAY and replay the same slot.', 'Check the three layers against your grid. Stop playback and note the location for next time.'],
      ]),
      unit('tr08-fills', 2, 'Perform a change', 'Move between variations and trigger a fill.', 'Work in MANUAL PLAY with existing patterns. Use a fill you can hear clearly and keep the measures selector on MANUAL until the last exercise.', [
        ['Main loop', 'Count four repeats on variation A', 'Select a basic rhythm, set BASIC-VARIATION to A and start. Tap the first beat of each repeat and count the repeats aloud.', 'Can you predict the next first beat without watching the lights?'],
        ['Variation', 'Compare B and alternating AB', 'Switch to B for two measures. Try AB for four more. Listen for a detail that tells you which variation is playing.', 'Return to A and keep counting. If both sound alike, try another basic rhythm.'],
        ['Fill choice', 'Select a fill and its variation', 'While the basic rhythm plays, choose one of the four INTRO/FILL IN buttons and choose A or B with I/F-VARIATION. Leave BASIC-VARIATION alone.', 'Identify the two variation switches and say which one controls the fill.'],
        ['Cue', 'Trigger a fill into the next measure', 'Press TAP once on beat three. Listen for the fill on the next measure. Try again on beat one to hear the fill enter on beat two instead.', 'Repeat the beat-three cue twice. Keep tapping through the return of the main rhythm.'],
        ['Auto fill', 'Try a four-measure interval and return to manual', 'Set the measures selector to 4 and listen through two automatic fills. Switch back to MANUAL and stop.', 'Can you now choose whether the machine or your hand decides when the fill happens?'],
      ]),
    ],
  },
  {
    id: 'synthesis', title: 'Synthesis', description: 'Shape a sound from a single oscillator to a playable patch.',
    phases: ['Signal and tone', 'Movement and design'],
    lessons: [
      unit('synth-source', 1, 'One oscillator', 'Hear what the waveform contributes.', 'Use a subtractive hardware or software synth. Start from a temporary initialized patch at low volume. Save a copy before editing any sound you want to keep.', [
        ['Signal path', 'Isolate one oscillator', 'Turn down extra oscillators and noise. Bypass effects, lower resonance and open the low-pass filter. Play one comfortable note.', 'Release the key. Can you trace oscillator, filter, amplifier and output?'],
        ['Triangle', 'Listen to a triangle or sine wave', 'Choose triangle, or sine if available. Hold a note and play it an octave higher. Keep the same playing strength.', 'Describe the edge of the sound in one word.'],
        ['Saw', 'Compare a saw wave at matched volume', 'Choose sawtooth. Lower its level if needed so loudness does not decide the comparison. Alternate with the first wave.', 'Which wave gives you more high-frequency detail?'],
        ['Pulse', 'Hear a square wave and change its width', 'Select square or pulse. If width is available, start near halfway and move slowly toward a narrower pulse. Otherwise compare square with saw.', 'Find a hollow sound, then a thinner one. Keep the pitch fixed.'],
        ['Octave', 'Choose a source for a bass patch', 'Try each wave one octave lower. Listen for a clear fundamental and enough edge to hear the attack at low volume.', 'Choose one wave and note its octave and level for next time.'],
      ]),
      unit('synth-filter', 1, 'Carve the tone', 'Use cutoff and resonance deliberately.', 'Choose one saw wave and a low-pass filter. Keep effects, filter modulation and resonance low to begin.', [
        ['Cutoff', 'Sweep the cutoff down slowly', 'Hold a note and close the filter until most brightness is gone. Open it just enough to hear the edge return.', 'Can you darken the tone without changing the key?'],
        ['Resonance', 'Hear the peak near cutoff', 'Add a little resonance and sweep through the middle range. Keep output quiet and back off if the peak becomes sharp.', 'Compare with resonance at minimum. Which setting makes the sweep easier to hear?'],
        ['Slope', 'Compare two filter slopes', 'If available, compare 12 and 24 dB per octave at similar cutoff settings. Otherwise compare a slightly open and a darker setting.', 'Choose the sound that leaves enough high end for the note to speak.'],
        ['Tracking', 'Compare low and high notes', 'Play the same shape in two octaves. Try adding filter key tracking if available so cutoff follows the notes upward.', 'Can you make the upper notes clearer without overbrightening the bottom?'],
        ['Recall', 'Rebuild a dark and a bright setting', 'Write down the cutoff and resonance for each sound. Alternate between them using the same note and duration.', 'Return to the darker sound by ear and compare with your notes.'],
      ]),
      unit('synth-envelope', 2, 'Shape a note', 'Turn a held tone into a pluck or a swell.', 'Use the amplitude envelope. Attack, decay and release describe time. Sustain sets the level while the key stays down after decay.', [
        ['Attack', 'Compare an immediate and a slow onset', 'Start with sustain high and release short. Increase attack while holding each note long enough to reach full level.', 'Find a setting that softens the edge without hiding the beat.'],
        ['Decay', 'Hear the fall after the peak', 'Shorten attack, set sustain low and hold the key. Move decay from short to long.', 'Can you hear the volume drop while your finger is still down?'],
        ['Sustain', 'Set a steady held level', 'Keep a medium decay time and try sustain at zero, halfway and full. Hold each note for several seconds.', 'Which setting gives a pluck even when the key stays held?'],
        ['Release', 'Control the tail after key-up', 'Use a medium sustain. Release the key after one beat and lengthen release gradually. Alternate two pitches.', 'Find the point where tails begin to overlap, then shorten slightly.'],
        ['Two patches', 'Build a pluck and a swell', 'Make a fast onset with short decay and low sustain. Then slow the attack, raise sustain and lengthen release.', 'Save each under a new name or photograph the settings.'],
      ]),
      unit('synth-motion', 2, 'Add movement', 'Use one modulation route at a time.', 'Use a synth with an LFO and a modulation source selector or matrix. Start from a copy of your held patch with modulation depth at zero.', [
        ['Rate', 'Set up a slow filter sweep', 'Route a triangle LFO to cutoff. Set cutoff near the middle and raise depth a little. Adjust rate until one cycle takes several beats.', 'Can you count the time between bright peaks?'],
        ['Depth', 'Separate speed from amount', 'Hold rate steady and increase depth, then lower it until the movement is almost hidden.', 'Check that the peaks arrive just as often at both depths.'],
        ['Shape', 'Compare smooth and stepped motion', 'Try a square LFO at the same rate. If unavailable, move cutoff manually between two positions.', 'Describe the difference between switching and gliding.'],
        ['Vibrato', 'Try subtle pitch modulation', 'Remove the filter route. Send a sine or triangle LFO to pitch with very little depth, adding speed gradually.', 'Reduce depth until the pitch center stays clear.'],
        ['Save', 'Finish one playable sound', 'Choose one route, test short and long notes, and trim the output. Save to a new slot or document the patch.', 'Turn the route off and on. Name exactly what it adds.'],
      ]),
    ],
  },
  {
    id: 'drum-patterns', title: 'Drum Patterns', description: 'Count a bar, place the backbeat and make your own variations.',
    phases: ['Build a beat', 'Develop the groove'],
    lessons: [
      unit('drums-grid', 1, 'Read a sixteen-step grid', 'Translate the count into step numbers.', 'Use a blank grid, a sequencer or your hands. Each group of four squares is one beat. Count “one e and a” through “four e and a” slowly.', [
        ['Pulse', 'Mark four beats in a bar', 'Draw sixteen squares and group them in fours. Mark the first square of each group. Tap those four marks at a comfortable pace.', 'The marks should be at 1, 5, 9 and 13.'],
        ['Eighths', 'Find each “and”', 'Say one and two and three and four and. Mark the third square of every group in a second color.', 'Point to 3, 7, 11 and 15 without losing the main pulse.'],
        ['Sixteenths', 'Name all four positions in a beat', 'Count 1 e and a while pointing across the first group. Repeat for the other beats.', 'Which number is the last “a” before beat three? Check for step 8.'],
        ['Two hands', 'Tap quarters against eighths', 'Tap the beat with your left hand and all odd steps with your right. Begin with just one group and gradually join four.', 'Your hands should meet four times per bar.'],
        ['Recall', 'Translate a spoken count to the grid', 'Choose a beat and a subdivision. Point first, then count from the start to verify. Try “three and” and “four e”.', 'Check for steps 11 and 14. Repeat with two choices of your own.'],
      ]),
      unit('drums-backbeat', 1, 'Kick, snare and hats', 'Build a beat one layer at a time.', 'Use three rows of sixteen steps. Keep the tempo slow enough to count along and listen to each layer in isolation.', [
        ['Kick', 'Place two evenly spaced kicks', 'Mark steps 1 and 9. Tap them with your foot while saying the four beats aloud.', 'Check the distance from the second kick back to the first across the loop.'],
        ['Snare', 'Put the backbeat on two and four', 'Mark 5 and 13 on a second row. Clap those beats while your foot continues the kick.', 'Listen for alternating low and high sounds.'],
        ['Hats', 'Add straight eighth notes', 'Add a closed hat on every odd step. Count each “and” and play the hat alone for a bar.', 'Bring in the other layers. Do the hats keep the same spacing?'],
        ['Balance', 'Set the relative levels', 'Lower the hat until you just miss it, then bring it up a little. Keep the kick and snare easy to distinguish.', 'Listen quietly. Can you follow all three parts?'],
        ['Memory', 'Rebuild the loop without the grid', 'Hide the grid and tap each part separately. Then recreate it on paper or in a fresh slot.', 'Compare all three rows and correct one mismatch at a time.'],
      ]),
      unit('drums-space', 2, 'Syncopation and space', 'Change the feel by moving a single hit.', 'Start with kicks on 1 and 9, snare on 5 and 13, and eighth-note hats. Keep an untouched copy for comparison.', [
        ['Anchor', 'Keep the snare fixed', 'Count through the original loop while clapping on beats two and four. Let the hats carry the subdivision.', 'Can you mute the kick mentally and still hear beat one?'],
        ['Anticipate', 'Move the second kick one step early', 'Move step 9 to 8. Say the last “a” of beat two out loud before the silent third beat.', 'Alternate original and edited versions. Which one leans forward?'],
        ['Delay', 'Try one step late', 'Move the same kick to 10 instead. Leave all other hits alone and tap your foot on the beats.', 'Compare steps 8, 9 and 10 against the same snare.'],
        ['Rest', 'Remove one hat', 'Choose your favorite kick placement. Leave out the hat closest to that kick, then put it back.', 'Does the gap draw attention to the kick or interrupt the pulse?'],
        ['Choose', 'Keep one variation', 'Alternate a bar of the original with a bar of the variation. Count the return to one.', 'Write down the step that changed and describe what you heard.'],
      ]),
      unit('drums-fill', 2, 'A four-bar phrase', 'Make a fill that leads back to beat one.', 'Use three bars of a familiar beat and a fourth bar for the change. A single sixteen-step grid can stand in for the last bar.', [
        ['Count bars', 'Track four passes of the loop', 'Count the first beat of each bar by its bar number. Keep tapping the remaining beats without speeding up.', 'Point to the start of bar four twice in a row.'],
        ['Make space', 'Clear space in the last beat of a copy', 'On the fourth bar of your sketch, leave steps 13–16 empty. Listen to the gap before the return.', 'Keep counting the silent steps. Does one arrive on time?'],
        ['Fill', 'Place two contrasting hits', 'Use a snare on 13 and a lower drum on 15. Try reversing their order while leaving the rest of the phrase alone.', 'Choose the version that points more clearly toward the downbeat.'],
        ['Return', 'Land cleanly on the next kick', 'Loop the last beat and the first beat together. Add the preceding three beats back, then the full phrase.', 'Check that no extra beat slips in after the fill.'],
        ['Perform', 'Play two complete phrases', 'Use a sparse fill the first time and your fuller version the second time. Keep the main groove unchanged.', 'Count eight bars, then stop on the following downbeat. Save your favorite version.'],
      ]),
    ],
  },
];

export const questLessons = quests.flatMap(track => track.lessons);
export function trackFor(id: string | null) {
  return quests.find(track => track.lessons.some(item => item.id === id));
}
