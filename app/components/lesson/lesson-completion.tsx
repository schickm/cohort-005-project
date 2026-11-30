import { Link, useFetcher } from "react-router";
import { Button } from "~/components/ui/button";
import { CheckCircle2, ChevronRight } from "lucide-react";

type NextLesson = { id: number; title: string } | null;

export function LessonCompletion({
  fetcher,
  isCompleted,
  isMarking,
  courseSlug,
  nextLesson,
}: {
  fetcher: ReturnType<typeof useFetcher>;
  isCompleted: boolean;
  isMarking: boolean;
  courseSlug: string;
  nextLesson: NextLesson;
}) {
  return (
    <div className="mb-8">
      {isCompleted ? (
        <LessonCompleted courseSlug={courseSlug} nextLesson={nextLesson} />
      ) : (
        <fetcher.Form method="post">
          <input type="hidden" name="intent" value="mark-complete" />
          <Button disabled={isMarking}>
            <MarkCompleteLabel isMarking={isMarking} nextLesson={nextLesson} />
          </Button>
        </fetcher.Form>
      )}
    </div>
  );
}

function LessonCompleted({
  courseSlug,
  nextLesson,
}: {
  courseSlug: string;
  nextLesson: NextLesson;
}) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex items-center gap-2 text-green-600">
        <CheckCircle2 className="size-5" />
        <span className="font-medium">Lesson completed</span>
      </div>
      {nextLesson && (
        <Link to={`/courses/${courseSlug}/lessons/${nextLesson.id}`}>
          <Button variant="outline" size="sm">
            Up next: {nextLesson.title}
            <ChevronRight className="ml-1 size-4" />
          </Button>
        </Link>
      )}
    </div>
  );
}

function MarkCompleteLabel({
  isMarking,
  nextLesson,
}: {
  isMarking: boolean;
  nextLesson: NextLesson;
}) {
  if (nextLesson) {
    return isMarking ? (
      "Completing..."
    ) : (
      <>
        Up next: {nextLesson.title}
        <ChevronRight className="ml-1 size-4" />
      </>
    );
  }
  return (
    <>
      <CheckCircle2 className="mr-2 size-4" />
      {isMarking ? "Marking..." : "Mark as Complete"}
    </>
  );
}
