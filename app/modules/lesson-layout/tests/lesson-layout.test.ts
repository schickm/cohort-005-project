import { describe, it, expect } from "vitest";
import { lessonSections, type LessonSectionInput } from "../index";

const enrolledLearner: LessonSectionInput = {
  signedIn: true,
  enrolled: true,
  hasVideo: true,
  hasContent: true,
  hasQuiz: true,
};

describe("lessonSections", () => {
  it("puts the note at the bottom of the page, after the discussion", () => {
    expect(lessonSections(enrolledLearner)).toEqual([
      "video",
      "content",
      "quiz",
      "complete",
      "comments",
      "note",
    ]);
  });

  it("shows the note to a signed-in viewer who is not enrolled", () => {
    expect(lessonSections({ ...enrolledLearner, enrolled: false })).toEqual([
      "video",
      "content",
      "comments",
      "note",
    ]);
  });

  it("hides the note, quiz and completion from a signed-out viewer", () => {
    expect(lessonSections({ ...enrolledLearner, signedIn: false })).toEqual([
      "video",
      "content",
      "comments",
    ]);
  });

  it("leaves out the quiz when the lesson has none", () => {
    expect(
      lessonSections({ ...enrolledLearner, hasQuiz: false })
    ).not.toContain("quiz");
  });

  it("shows the empty state only when there is neither video nor content", () => {
    const bare = { ...enrolledLearner, hasVideo: false, hasContent: false };
    expect(lessonSections(bare)).toEqual([
      "empty",
      "quiz",
      "complete",
      "comments",
      "note",
    ]);
    expect(lessonSections({ ...bare, hasVideo: true })).not.toContain("empty");
    expect(lessonSections({ ...bare, hasContent: true })).not.toContain(
      "empty"
    );
  });
});
