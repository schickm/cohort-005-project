import { orderLessonSections } from "./lib/sections";
import type { LessonSection, LessonSectionInput } from "./lib/sections";

export type { LessonSection, LessonSectionInput };

/**
 * The sections of a lesson page below the title, top to bottom, holding only
 * the ones this viewer should see.
 */
export function lessonSections(input: LessonSectionInput): LessonSection[] {
  return orderLessonSections(input);
}
