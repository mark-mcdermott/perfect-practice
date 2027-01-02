import { sampling } from './sampling';
import { funk } from './funk';
import { effects } from './effects';
import { haywyre } from './haywyre';
import { vintage } from './vintage';
import { unit } from './questUnit';
import { drums } from './drums';
export type { QuestLesson } from './questUnit';

const original = [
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

const machine = {
  id: 'tr-08', title: 'TR-08',
  description: 'Choose a bank, build A and B, compare kicks and extend a pattern with 2nd Part.',
  phases: ['Pattern editing', 'Performance'],
  lessons: [
    unit('tr08-build', 1, 'From bank selection to A and B', 'Write a beat, switch kick types and give B a different ending.', 'Use a backed-up or disposable rhythm with both variations free. The numbers below are examples. If you cannot verify a spare slot, rehearse the sequence in the quiz without touching CLEAR.', [
      ['Bank', 'Select a bank and rhythm in one hold', 'In MANUAL PLAY, hold BANK/TEMPO/SHUFFLE. Press 2 for bank 2, then 7 for basic rhythm 7 while still holding BANK. Release BANK. Substitute your own numbers. Audition A and B separately and stop.', 'The first press picks the bank, the second picks the pattern. Releasing after only the bank leaves the previous pattern selected. Buttons 1–12 are basic rhythms, 13–16 are intros and fills.'],
      ['Clear A', 'Clear just the spare A position', 'Stop and verify the bank and slot again. Turn MODE to PATTERN CLEAR, press the spare rhythm number again, set BASIC-VARIATION to A and press CLEAR once. Skip this if A is already blank with a 16-step first part and no second part.', 'Clearing erases both parts of A and resets the lengths to 16 and 0. A and B share lengths, so use a slot where both are safe to change.'],
      ['Write A', 'Program the kick and snare', 'Keep A selected. Set PATTERN WRITE 1ST PART and press START/STOP to run. Set PRE-SCALE to four steps per beat and tap CLEAR to apply it in write mode. Select BD and press 1 and 9. Select SD and press 5 and 13. Stop.', 'Return to MANUAL PLAY and start A. Count 1, 2, 3, 4 with the kick on 1 and 3 and the snare on 2 and 4. Step buttons toggle hits, so check the lights before pressing again.'],
      ['Kick type', 'Compare Normal and Long Decay', 'Keep A looping at a comfortable volume. Press MENU, turn FINE/VALUE to bd and press TAP. Note the current value. Turn VALUE to nrN (Normal), then press MENU to exit. Repeat with L.dCy (Long Decay). Leave the front-panel BD DECAY knob in the same position.', 'Listen to the space between kick and snare. How long does the low tone hang on? Repeat MENU → VALUE to bd → TAP → VALUE to your original setting → MENU. This changes the bass drum sound without adding steps. Stop playback.'],
      ['A and B', 'Copy A into spare B and add one snare', 'Yes, A can be copied to B. With playback stopped and the correct pattern selected, choose PATTERN WRITE 1ST PART. Hold TAP, turn VALUE to A-b, press START/STOP while still holding TAP, then release TAP. This replaces B. If the direction is wrong, release TAP before confirming.', 'Select B, start writing, select SD and add step 16. Stop. Choose MANUAL PLAY, set BASIC-VARIATION to AB and start. Listen for the extra snare every other bar. To write B from scratch instead, clear only spare B and enter its two rows manually.'],
    ]),
    unit('tr08-copy', 1, 'Copy without losing the original', 'Slot to slot, then A to B.', 'Use a known source and a disposable destination in the same bank. Copying overwrites the destination. Back up anything important first. If unsure, rehearse the button sequence without confirming.', [
      ['Two slots', 'Identify your source and a disposable destination', 'In MANUAL PLAY, audition two BASIC RHYTHM numbers in one bank. Check A and B on both. Write down “from ___ to ___”. Stop playback. In this example 3 is the original and 7 is spare. Substitute your own numbers.', 'Which slot can you overwrite? If you cannot positively identify it, practice the gestures without pressing START/STOP.'],
      ['Dry run', 'Select the destination first and cancel a copy', 'Select your disposable destination, then switch to PATTERN WRITE 1ST PART while stopped. Hold TAP. Still holding it, press the source number. Release TAP before touching START/STOP to cancel.', 'For 3 → 7, you start on 7 and press 3 while holding TAP. Repeat the order aloud.'],
      ['Copy', 'Copy the pattern into the spare slot', 'Stopped in either PATTERN WRITE position, confirm the disposable destination is selected. Hold TAP continuously, press the source number, then press START/STOP while still holding TAP. Release TAP after the command.', 'In MANUAL PLAY compare the copy with the source. Check both variations before editing anything.'],
      ['A to B', 'Duplicate A into a disposable B variation', 'Select the copied pattern and stop. Only proceed if B can be overwritten. In PATTERN WRITE 1ST PART, hold TAP and turn VALUE until A-b appears. Keep holding TAP and press START/STOP to confirm. Release TAP. The reverse direction is b-A.', 'If the direction looks wrong, release TAP before confirming. Audition A and B separately. They should match.'],
      ['Prove it', 'Make one change on the copy only', 'On the disposable copy select B, enter PATTERN WRITE 1ST PART, start and select SD. Toggle one known step. Stop and return to MANUAL PLAY. Switch BASIC-VARIATION to AB.', 'Hear the edit on every second pass. Return to the source and verify that it still sounds the way it did.'],
    ]),
    unit('tr08-two-parts', 1, 'Unlock 2nd Part', 'Build one 32-step pattern with a different ending.', 'Parts run in sequence inside one pattern. A and B are alternate versions of that pattern. Part lengths are shared across A and B. Work only on a disposable pattern where both variations are safe to change.', [
      ['Prepare', 'Start with a disposable 16 + 0 pattern', 'Verify the bank, basic rhythm number and both variations. Only on a spare pattern, stop, choose PATTERN CLEAR, reselect that rhythm and choose A. Press CLEAR once. This erases both parts of the selected variation. Skip clearing if you already have a fresh slot.', 'A cleared position starts with 16 steps in part 1 and zero in part 2. That explains why turning the mode dial alone can seem to do nothing.'],
      ['Division', 'Set four steps per beat', 'Use a disposable slot. Switch to PATTERN WRITE 1ST PART and start playback. Set PRE-SCALE to the panel marking for four steps per beat, then tap CLEAR to apply it while writing. Keep the first part at 16 steps.', 'At this division, sixteen steps give four beats. The same sixteen buttons will address the next four beats after you enable part 2.'],
      ['Extend', 'Add sixteen steps to the second part', 'While running in your scratch pattern, turn MODE to PATTERN WRITE 2ND PART. Hold CLEAR and press step 16. This sets the length of part 2. It also affects the other variation’s length.', 'Count eight beats to a full return. The step lights traverse the row twice. The selector chooses which half you edit while playback continues through both.'],
      ['Write both', 'Give each half a distinct last beat', 'Roland documents A/B copying but no direct Part 1 to Part 2 copy. In running PATTERN WRITE 1ST PART enter BD on 1 and 9 and SD on 5 and 13. Switch to 2ND PART and manually re-enter BD on 1 and 9, then SD on 5 and 13. Check the lights before toggling any existing hits. In part 2 only, add SD on 16. Stop and listen in MANUAL PLAY on A.', 'The extra hit belongs at global step 32. If it happens every bar, check for matching edits in both halves. If bar two is silent, enter its notes separately.'],
      ['Recall', 'Explain how to shorten or disable part 2', 'On the disposable pattern only, return to running PATTERN WRITE 2ND PART. CLEAR plus step 8 makes the second half two beats long. CLEAR plus TAP sets its length to zero. Leave your finished 32-step take intact if you prefer.', 'For a full second bar choose 16 again. Verify its hits. Stop playback. Can you explain 1ST/2ND PART versus BASIC-VARIATION A/B?'],
    ]),
    unit('tr08-cues', 2, 'Fills that land on one', 'Learn the cue window, then write a custom transition.', 'Begin in MANUAL PLAY with a one-bar basic rhythm. Set the measures selector to MANUAL. Use a different sounding fill so you can hear exactly where it enters.', [
      ['Pick a fill', 'Select a fill independently of the main variation', 'Start the main loop. Choose one of the four INTRO/FILL IN positions on buttons 13–16. Set I/F-VARIATION to A. Keep BASIC-VARIATION fixed while you compare the fills.', 'Tap once on beat three to hear the chosen fill next measure. Which switch changes just the fill?'],
      ['Early cue', 'Trigger a partial-bar fill on purpose', 'Count one bar out loud. Press TAP during beat one of the next bar. Listen for the machine to move into the fill from beat two of that same bar.', 'Try twice. If you hear a whole additional measure before the fill, move your cue earlier into beat one.'],
      ['Full bar', 'Queue a full fill from beat three', 'Wait for the main pattern. Press TAP once during beat three. A cue from beat two onward schedules the fill for the following measure. Count through its return.', 'Alternate early and late cues. Predict the entry before each press.'],
      ['Custom fill', 'Write a pickup in a spare fill position', 'Stop. Confirm an unused 16-step INTRO/FILL IN position and I/F variation. In PATTERN WRITE 1ST PART select that fill and start. Select SD and enter steps 13, 15 and 16 on an empty row. Stop. Return to MANUAL PLAY, reselect the main rhythm, start and cue that fill.', 'Keep the downbeat of the returning pattern clear. If no fill slot is safe to edit, do this with a factory fill and practice cue timing instead.'],
      ['Auto and intro', 'Compare automatic fills with a one-shot intro', 'In MANUAL PLAY select a four-measure interval and listen through two cycles. Return it to MANUAL and stop. Select a fill and variation, press TAP while stopped, then START/STOP to open with the intro.', 'The intro should play once before the main rhythm. Stop and start again without arming the intro.'],
    ]),
    unit('tr08-pocket', 2, 'Shuffle, substeps and performance', 'Separate a global timing change from a single delayed hit.', 'Use your disposable one-bar copy. Put hats on all sixteen steps so shuffle is obvious. Record the original shuffle value before changing it.', [
      ['Reference', 'Make a straight reference pass', 'In MANUAL PLAY run a steady pattern with sixteenth hats and a simple backbeat. Hold BANK/TEMPO/SHUFFLE and turn FINE/VALUE to inspect the shuffle setting. Note it, then dial to zero.', 'Count four even subdivisions per beat. Leave the tempo fixed for the rest of the comparison.'],
      ['Shuffle', 'Compare zero with two increasing shuffle settings', 'Hold BANK/TEMPO/SHUFFLE and turn FINE/VALUE a little in the positive direction. Listen for two bars, then increase again. The dial value is device-specific. Do not copy a DAW swing percentage directly.', 'Return to zero. Listen to the spaces between hats rather than the bar length. Choose the smallest setting that makes a useful difference.'],
      ['Substep', 'Place a hit halfway between grid positions', 'On a disposable copy at zero shuffle, run PATTERN WRITE 1ST PART. Select a closed hat. Pick an empty step near the end. Hold MENU/SUB STEP and press that step to place a hit half a step later.', 'At four steps per beat this is a thirty-second-note offset. Contrast the single extra tick with the repeating change made by shuffle.'],
      ['A/B test', 'Turn a plain variation into an answer', 'With a spare B, copy A to B using TAP and VALUE set to A-b, keeping TAP held through START/STOP in stopped pattern write mode. Edit B only. Add a pickup or leave out the last kick. Audition AB in MANUAL PLAY.', 'Keep the shuffle fixed for both versions. Can you hear the local edit on the second pass?'],
      ['Perform', 'Run eight measures with a deliberate transition', 'Start on A. After two measures switch to AB, then choose B. On beat three of bar seven cue a full fill for bar eight. Return to A for the next downbeat.', 'Stop and restore the original shuffle value. Repeat once without looking at these instructions.'],
    ]),
  ],
};

const beats = {
  id: 'drum-patterns', title: 'Drum Patterns',
  description: 'Hear shuffle, program trap rolls, explore phonk and build a deliberately loose pocket.',
  phases: ['Timing and pocket', 'Style studies', 'Arrangement'],
  lessons: [
    unit('beats-swing', 1, 'Shuffle you can hear', 'Compare straight, swung and triplet timing at the same tempo.', 'Start with a beat you already know. Use a sequencer at 90 BPM with a sixteenth-note grid. In these exercises the percentage describes where the second hit falls inside each pair.', [
      ['Control', 'Set up a backbeat with sixteen quiet hats', 'Keep a familiar kick and snare. Fill the hat row with sixteenths. Accentuate each beat lightly. Compare the timing demo at 50% and 60% before touching your sequencer.', 'Tap your foot on the quarter notes. The space between foot taps stays the same.'],
      ['Pairs', 'Delay alternate sixteenths to 58%', 'Group steps 1–2, 3–4 and so on. Keep the odd steps fixed. In each pair, move the second hit from halfway to 58% of the pair. At 90 BPM this is about 27 ms later.', 'Count “1 e and a”. The e and a move later. The downbeat and “and” stay fixed.'],
      ['Division', 'Compare eighth swing with sixteenth swing', 'Mute the even-numbered hats. Sixteenth swing now has nothing to move on this row. Switch to eighth swing. The offbeat eighths on steps 3, 7, 11 and 15 now move.', 'Choose the swing division based on which notes need to lean. Restore the missing hats before the next pass.'],
      ['Amount', 'Compare subtle swing with a triplet subdivision', 'Try 54%, 60% and 66.7%. At two thirds the gap lengths are roughly 2:1. On a machine with a different scale, match by ear. A sparse part may need a different setting from a dense roll.', 'If a pickup crowds the following kick, reduce the amount or exclude that lane. Match the volumes before choosing.'],
      ['Decision', 'Choose which layer should swing', 'Compare straight drums, swung hats over a straight kick and snare, then swing on every lane. Add a bass part and repeat the comparison.', 'Save two versions. Keep the straighter one when precise unison matters, or the swung one when the alternating gaps help the groove breathe.'],
    ]),
    unit('beats-pocket', 1, 'Dilla-style pocket', 'Create a lurch by placing different layers against the same pulse.', 'An original timing study at 86 BPM. Use a DAW with per-track delay or note nudging. The offsets are experiments, not a transcription or a fixed recipe. Keep an unedited copy.', [
      ['Anchor', 'Keep a straight reference while moving other layers', 'Loop a basic beat with snare on 5 and 13. Leave the downbeat kick and a quiet quarter-note shaker exactly on the grid. Play against this anchor throughout.', 'Mute everything but those two sounds. Check the downbeat stays predictable.'],
      ['Lean', 'Swing only the sixteenth hats', 'Set the hats to 58–62% sixteenth swing. Leave the other lanes straight. Listen to the long and short gaps against the even shaker.', 'Switch the hats back to straight for one bar. Can you tell which layer had the bounce?'],
      ['Backbeat', 'Compare an early and a late snare', 'Duplicate the loop. Nudge the snare 12 ms early in one copy and 18 ms late in the other. Leave the hats and kick alone. Use the timing demo to hear both against a steady pulse.', 'Pick one direction. Listen for a pull or drag without losing the location of beat one.'],
      ['Kick answer', 'Move only the answering kick', 'Keep step 1 fixed. Move a second kick at step 11 about 15 ms late. Compare with a 10 ms early version. Soften the answering hit and listen again.', 'If the beat sounds accidental, undo the last change. Preserve the relationship that makes you nod along.'],
      ['Repeat', 'Make the timing feel intentional over four bars', 'Repeat the same offsets across four bars. In the last bar remove a hat or shorten a kick. Compare against a fully quantized copy at the same level.', 'Name the anchor and the layer pushing against it. Avoid randomizing every hit. On a TR-08, use a recorded pass in a DAW for small independent offsets.'],
    ]),
    unit('beats-trap', 2, 'Trap hats and negative space', 'Build a half-time groove with rolls that answer the bass.', 'Set a 4/4 project to 140 BPM. Think of a slower 70 BPM pulse underneath. The step numbers refer to one bar of sixteen sixteenths. Use a DAW for finer divisions.', [
      ['Frame', 'Establish half-time with one main clap', 'Put the clap on step 9, beat three. Place kicks at 1, 7 and 12. Loop two bars and leave the clap unchanged while you work.', 'Count four fast beats or two slow beats. The clap lands on the second slow beat.'],
      ['Hats', 'Make an eighth-note line with a deliberate gap', 'Use odd-numbered steps for hats. Alternate strong and soft hits. Remove step 7 just before the clap. Compare with a full, even row.', 'Put the gap back if the clap loses impact when the hat returns.'],
      ['Roll', 'Replace an eighth with four thirty-seconds', 'In bar two zoom into steps 15 and 16. Remove the original hat there. Set the grid to 1/32 and add four evenly spaced hits across that last eighth. Taper their velocities.', 'The roll must finish before the next downbeat. On the TR-08 try normal and half-step hits on both steps using MENU/SUB STEP.'],
      ['Triplets', 'Contrast the straight roll with three evenly spaced hits', 'Replace the same final eighth with three notes on a 1/16-triplet grid. Keep the rest straight. Alternate the two-bar versions and reserve the busier ending for a transition.', 'Three hits and four hits occupy the same total space. Check that no duplicate hat remains at the beginning of the roll.'],
      ['Low end', 'Give a long 808 room to decay', 'Use a tuned bass sound on the first kick. Shorten it before the next low hit. Try letting one kick go by without bass, then let the bass answer in the following gap.', 'Listen with the hats muted. If the low rhythm is unclear, shorten the tails before adding more hits.'],
    ]),
    unit('beats-phonk', 2, 'Phonk: two directions', 'Compare a loose Memphis-inspired pocket with a driving drift variation.', 'Use your own sounds. Start with a short kick, a dry snare, a closed hat, a cowbell and a bass voice. These are two production experiments, not rules for the genre.', [
      ['Pocket', 'Build a sparse hip-hop foundation', 'Try 84 BPM. Place a snare on 5 and 13 and kicks on 1, 8 and 11. Use eighth hats and quiet sixteenth pickups. Swing just the pickups a little.', 'Compare with a straight copy. Leave the downbeat stable and decide how loose the hats should be.'],
      ['Bell', 'Use the cowbell as a rhythmic answer', 'Put a short bell on two gaps between kick and snare. Shorten the decay until you can hear air after each hit. In a sampler, try tuning one hit to a different pitch from your bass scale.', 'Mute the bell. If the beat loses all shape, strengthen the kick and snare relationship first.'],
      ['Texture', 'Add grit while keeping the low end defined', 'Send the bell and snare to a parallel distortion channel. Roll off the lows on the return. Bring up the return slowly against the clean drums and match the bypass loudness.', 'Can you hear the rough edge without losing the snare attack or the bass pitch?'],
      ['Drift', 'Rebuild the same sounds around a straight kick', 'Duplicate the project before changing tempo. Try 150 BPM with kicks on 1, 5, 9 and 13. Add offbeat hats and a short repeating bell response. Start with shuffle off.', 'Compare the constant kick drive with the gaps in the first version. Notice how the same cowbell feels different over each.'],
      ['Contrast', 'Arrange an eight-bar entrance', 'Begin with two bars of filtered percussion. Bring in full drums, then bass. Drop the kick from the last beat of bar eight before returning to the full pattern.', 'Listen quietly. Keep the version where the return feels biggest without raising the master level.'],
    ]),
    unit('beats-arrange', 3, 'From one bar to sixteen', 'Write variations that keep a recognizable groove.', 'Bring a beat from the previous lessons. Save a copy and work with four blocks of four bars. Make a separate decision about density, dynamics, timing and transitions.', [
      ['Skeleton', 'Protect the two hits that define the groove', 'Mute decorative layers. Pick a kick and a backbeat you want listeners to recognize. Repeat that foundation through all four blocks.', 'Tap the pattern from memory. If that is hard, simplify it before adding detail.'],
      ['Ghosts', 'Add a quiet snare answer', 'In alternating bars, add a hit two sixteenths before a main snare. Start at roughly a third of its velocity. Try moving it one step closer.', 'It should change the motion without sounding like another main accent.'],
      ['Voices', 'Trade one part for another', 'In bars five through eight, replace every second offbeat hat with a rim or low percussion hit. Keep the total number of attacks constant.', 'Listen for a reply between the two sounds. Remove any hit competing with the main snare.'],
      ['Energy', 'Give each four-bar block a distinct job', 'Try a sparse opening, a fuller response, a stripped breakdown and a final return. Add a short roll only at the end of bar eight. Leave a rest before bar thirteen.', 'Listen across the boundaries. Can you hear the form without looking at the screen?'],
      ['Edit', 'Remove one layer and compare the full sixteen bars', 'Print a version with every detail and another without the least important lane. Match levels. Play each from start to finish without touching the controls.', 'Keep the version that sustains interest and makes the downbeat clear. Write down one timing move you would reuse.'],
    ]),
  ],
};

export const quests = [machine, original[1], drums, sampling, beats, vintage, haywyre, effects, funk];
// Retain the original IDs and exercises for existing links and saved progress.
export const refreshers = [original[0], original[2]];
const tracks = [...quests, ...refreshers];
export const questLessons = tracks.flatMap(track => track.lessons);
export function trackFor(id: string | null) {
  return tracks.find(track => track.lessons.some(item => item.id === id));
}
