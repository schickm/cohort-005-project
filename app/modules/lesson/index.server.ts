/**
 * The data behind a lesson page: the course and curriculum around it, the
 * viewer's progress, the Discussion thread, and quiz grading.
 */
export {
  calculateWatchProgress,
  computeResult,
  flattenCourseLessons,
  getBestAttempt,
  getCommentById,
  getCourseWithDetails,
  getLastWatchPosition,
  getLessonById,
  getLessonProgress,
  getLessonProgressForCourse,
  getLessonThread,
  getModuleById,
  getQuizByLessonId,
  getQuizWithQuestions,
  getUserById,
  markLessonComplete,
  markLessonInProgress,
  renderThread,
} from "./lib/lesson-data.server";
