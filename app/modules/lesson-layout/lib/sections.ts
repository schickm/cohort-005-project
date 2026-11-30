export type LessonSection =
  | "video"
  | "content"
  | "empty"
  | "quiz"
  | "complete"
  | "comments"
  | "note";

export type LessonSectionInput = {
  signedIn: boolean;
  enrolled: boolean;
  hasVideo: boolean;
  hasContent: boolean;
  hasQuiz: boolean;
};

export function orderLessonSections({
  signedIn,
  enrolled,
  hasVideo,
  hasContent,
  hasQuiz,
}: LessonSectionInput): LessonSection[] {
  const learning = signedIn && enrolled;
  const shown: Array<[LessonSection, boolean]> = [
    ["video", hasVideo],
    ["content", hasContent],
    ["empty", !hasVideo && !hasContent],
    ["quiz", hasQuiz && learning],
    ["complete", learning],
    ["comments", true],
    // Last, so the lesson itself leads the page; instructors reported the
    // note under the video got in the way of the material (issue #43).
    ["note", signedIn],
  ];
  return shown.filter(([, show]) => show).map(([section]) => section);
}
