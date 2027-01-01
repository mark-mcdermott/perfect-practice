import type { Lesson } from './lessons';

type Exercise = [label: string, task: string, practice: string, check: string];
type Exercises = [Exercise, Exercise, Exercise, Exercise, Exercise];
export type QuestLesson = Lesson & { exercises: Exercises };
export function unit(id: string, phase: number, title: string, subtitle: string, notes: string, exercises: Exercises): QuestLesson {
  return { id, phase, title, subtitle, notes, exercises, duration: 15, focus: subtitle, steps: exercises.map(e => e[1]) };
}
