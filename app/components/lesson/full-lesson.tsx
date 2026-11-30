import { useEffect } from "react";
import { Link, useFetcher, useNavigate } from "react-router";
import { CommentThread } from "~/components/comment-thread";
import { LessonProgressStatus } from "~/db/schema";
import { Button } from "~/components/ui/button";
import { Card, CardContent } from "~/components/ui/card";
import { lessonSections } from "~/modules/lesson-layout";
import { ChevronLeft, ChevronRight, Clock, Github } from "lucide-react";
import { formatDuration } from "~/lib/utils";
import { YouTubePlayer } from "~/components/youtube-player";
import { CurriculumSidebar } from "~/components/lesson/curriculum-sidebar";
import { LessonCompletion } from "~/components/lesson/lesson-completion";
import { useAutoplay } from "~/components/lesson/use-autoplay";
import { LessonBreadcrumb } from "~/components/lesson/lesson-breadcrumb";
import { BookmarkToggle } from "~/components/lesson/bookmark-toggle";
import { LessonNote } from "~/components/lesson/lesson-note";
import { QuizSection } from "~/components/lesson/quiz-section";

import type { Route } from "../../routes/+types/courses.$slug.lessons.$lessonId";
type LessonLoaderData = Route.ComponentProps["loaderData"];

export function FullLesson({
  data,
}: {
  data: Extract<LessonLoaderData, { view: "full" }>;
}) {
  const {
    course,
    curriculum,
    module: mod,
    lesson,
    contentHtml,
    lessonStatus,
    enrolled,
    currentUserId,
    prevLesson,
    nextLesson,
    quiz,
    bestAttempt,
    lastWatchPosition,
    watchProgress,
    lessonProgressMap,
    comments,
    canModerate,
    instructorName,
    bookmarked,
    note,
  } = data;
  const [autoplay, toggleAutoplay] = useAutoplay();
  const fetcher = useFetcher({ key: `mark-complete-${lesson.id}` });
  const quizFetcher = useFetcher({ key: `quiz-${lesson.id}` });
  const navigate = useNavigate();

  const isMarking =
    fetcher.state !== "idle" &&
    fetcher.formData?.get("intent") === "mark-complete";

  const justCompleted = fetcher.data?.success;

  const isCompleted =
    lessonStatus === LessonProgressStatus.Completed || justCompleted;

  // Navigate to next lesson after marking complete
  useEffect(() => {
    if (justCompleted && nextLesson) {
      navigate(`/courses/${course.slug}/lessons/${nextLesson.id}`);
    }
  }, [justCompleted, nextLesson, course.slug, navigate]);

  const sections = lessonSections({
    signedIn: !!currentUserId,
    enrolled,
    hasVideo: !!lesson.videoUrl,
    hasContent: !!contentHtml,
    hasQuiz: !!quiz,
  });

  const quizResult = quizFetcher.data?.quizResult ?? null;
  const isSubmittingQuiz = quizFetcher.state !== "idle";

  return (
    <div className="flex">
      {/* Curriculum Sidebar */}
      <CurriculumSidebar
        course={course}
        curriculum={curriculum}
        currentLessonId={lesson.id}
        lessonProgressMap={lessonProgressMap}
        enrolled={enrolled}
      />

      <div className="flex-1 p-6 lg:p-8">
        <LessonBreadcrumb
          course={course}
          mod={mod}
          lessonTitle={lesson.title}
        />

        <div className="mx-auto max-w-4xl">
          {/* Lesson Title */}
          <div className="mb-2 flex items-start justify-between gap-3">
            <h1 className="text-3xl font-bold">{lesson.title}</h1>
            {currentUserId && <BookmarkToggle bookmarked={bookmarked} />}
          </div>
          <div className="mb-6 flex items-center gap-3">
            {lesson.durationMinutes && (
              <div className="flex items-center gap-1 text-sm text-muted-foreground">
                <Clock className="size-4" />
                {formatDuration(lesson.durationMinutes, true, false, false)}
              </div>
            )}
            {lesson.githubRepoUrl && (
              <a
                href={lesson.githubRepoUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Button variant="outline" size="sm">
                  <Github className="mr-1.5 size-4" />
                  Open Code
                </Button>
              </a>
            )}
          </div>

          {sections.map((section) => {
            switch (section) {
              case "video":
                return (
                  lesson.videoUrl && (
                    <YouTubePlayer
                      key={section}
                      videoUrl={lesson.videoUrl}
                      lessonId={lesson.id}
                      title={lesson.title}
                      startPosition={lastWatchPosition}
                      durationMinutes={lesson.durationMinutes}
                      watchProgress={watchProgress}
                      trackingEnabled={enrolled && !!currentUserId}
                      autoplay={autoplay}
                      onToggleAutoplay={toggleAutoplay}
                    />
                  )
                );
              case "content":
                return (
                  contentHtml && (
                    <div
                      key={section}
                      className="prose prose-neutral dark:prose-invert mb-8 max-w-none"
                      // oxlint-disable-next-line react/no-danger -- the instructor wrote this Markdown
                      dangerouslySetInnerHTML={{ __html: contentHtml }}
                    />
                  )
                );
              case "empty":
                return (
                  <Card key={section} className="mb-8">
                    <CardContent className="py-12 text-center text-muted-foreground">
                      No content has been added to this lesson yet.
                    </CardContent>
                  </Card>
                );
              case "quiz":
                return quiz ? (
                  <QuizSection
                    key={section}
                    quiz={quiz}
                    bestAttempt={bestAttempt}
                    quizResult={quizResult}
                    quizFetcher={quizFetcher}
                    isSubmitting={isSubmittingQuiz}
                  />
                ) : null;
              case "complete":
                return (
                  <LessonCompletion
                    key={section}
                    fetcher={fetcher}
                    isCompleted={!!isCompleted}
                    isMarking={isMarking}
                    courseSlug={course.slug}
                    nextLesson={nextLesson}
                  />
                );
              case "comments":
                return (
                  // Questions & Discussion — confidential to people with access
                  <CommentThread
                    key={section}
                    comments={comments}
                    currentUserId={currentUserId}
                    canModerate={canModerate}
                    canPost
                    instructorName={instructorName}
                  />
                );
              case "note":
                return <LessonNote key={section} note={note} />;
            }
          })}

          {/* Prev/Next Navigation */}
          <div className="flex items-center justify-between border-t pt-6">
            {prevLesson ? (
              <Link
                to={`/courses/${course.slug}/lessons/${prevLesson.id}`}
                className="flex items-center gap-2 text-sm hover:text-foreground text-muted-foreground"
              >
                <ChevronLeft className="size-4" />
                <div>
                  <div className="text-xs text-muted-foreground">Previous</div>
                  <div className="font-medium text-foreground">
                    {prevLesson.title}
                  </div>
                </div>
              </Link>
            ) : (
              <div />
            )}

            {nextLesson ? (
              <Link
                to={`/courses/${course.slug}/lessons/${nextLesson.id}`}
                className="flex items-center gap-2 text-right text-sm hover:text-foreground text-muted-foreground"
              >
                <div>
                  <div className="text-xs text-muted-foreground">Next</div>
                  <div className="font-medium text-foreground">
                    {nextLesson.title}
                  </div>
                </div>
                <ChevronRight className="size-4" />
              </Link>
            ) : (
              <Link
                to={`/courses/${course.slug}`}
                className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
              >
                <div>
                  <div className="text-xs text-muted-foreground">Back to</div>
                  <div className="font-medium text-foreground">
                    {course.title}
                  </div>
                </div>
                <ChevronRight className="size-4" />
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
