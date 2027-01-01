import { unit } from './questUnit';

export const sampling = {
  id: 'sampling', title: 'Sample Identification & Reconstruction',
  description: 'Find a repeating phrase, rebuild the loop and investigate the source recording.',
  phases: ['By ear and by evidence'],
  lessons: [
    unit('sample-sweater', 1, 'Samashi · Ugly Sweater', 'Find the piano loop and rebuild it from the recording.',
      'Work with your copy of Ugly Sweater. You can finish with the source still unknown. The goal is to reproduce the edit by ear and document what would convince you of a match.', [
        ['Listen', 'Choose a detail you can recognize twice', 'Loop the intro. Listen past the piano for a brush, a little noise or a fading note. Switch to the break. Listen for that detail at the same point in the phrase.', 'Write down one detail and where it falls. A shared chord alone tells you little about which recording you heard.'],
        ['Count', 'Count how long the phrase lasts', 'At normal speed, tap quarter notes at 70 BPM. Count in fours until the opening sound comes back. Use the return of the high piano notes to check your count.', 'How many beats did you tap? Divide that number by 70 and multiply by 60 to get the length in seconds. Reveal the timing to check.'],
        ['Compare', 'Separate the repeated part from the added beat', 'Switch between the break and the beat. The player keeps your place in the phrase. Follow the same piano attack through both versions, then listen low for the kick.', 'Note what stays fixed and what changes. A sound present in both sections could still have been added by the producer.'],
        ['Rebuild', 'Cut a two-bar loop from the break', 'Choose Break and shorten the end by 250 ms. Hear how the return arrives early. Adjust the end by ear until the pulse holds through three repeats. Adjust the start if you hear a clipped attack. Try the same cut in your sampler at 70 BPM with time stretching off.', 'Reveal the timing. Compare your cut with 6.857 seconds. Listen for a click separately from a rhythmic stumble. A short fade can fix a click, but a timing error needs a different cut.'],
        ['Investigate', 'Record a source lead and a way to test it', 'Try identifying the break with a recognition app on another device. If it returns Samashi, try a different speed. This changes pitch too. For a candidate you own, compare the attack spacing, background sounds and decay at matched speed.', 'Log the artist, recording, timestamp and evidence, or mark it unresolved. Bill Evans is a listening hypothesis. Look for the same incidental sounds or a producer credit before naming a source.'],
      ]),
  ],
};
