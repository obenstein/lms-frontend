import { connectDB } from "@/lib/db";
import CourseAccessModel from "@/lib/models/course-access-model";
import ChapterModel from "@/lib/models/chapter-model";

export interface CourseProgressSummary {
  courseId: string;
  title: string;
  /** Published videos this student has marked complete. */
  completed: number;
  /** Published videos in the course. */
  total: number;
}

/**
 * Videos watched per student per course, for every course the teacher has
 * granted. Two queries in total, whatever the number of students: all access
 * grants, then the published chapters of those courses with their per-user
 * completion maps (Chapter.isCompleted, keyed by Clerk user id).
 */
export async function getProgressByStudent(): Promise<Record<string, CourseProgressSummary[]>> {
  await connectDB();

  const grants = await CourseAccessModel.find({}, { studentId: 1, courseId: 1, title: 1 }).lean();
  if (grants.length === 0) return {};

  const courseIds = Array.from(new Set(grants.map((g) => String(g.courseId))));
  const chapters = await ChapterModel.find(
    { courseId: { $in: courseIds }, isPublished: true },
    { courseId: 1, isCompleted: 1 }
  ).lean();

  // courseId -> list of completion maps, one per published chapter
  const chaptersByCourse = new Map<string, Record<string, boolean>[]>();
  for (const chapter of chapters) {
    const list = chaptersByCourse.get(String(chapter.courseId)) ?? [];
    // .lean() returns Map fields as plain objects
    list.push((chapter.isCompleted as unknown as Record<string, boolean>) ?? {});
    chaptersByCourse.set(String(chapter.courseId), list);
  }

  const result: Record<string, CourseProgressSummary[]> = {};
  for (const grant of grants) {
    const courseChapters = chaptersByCourse.get(String(grant.courseId)) ?? [];
    const completed = courseChapters.filter((done) => done?.[grant.studentId] === true).length;
    (result[grant.studentId] ??= []).push({
      courseId: String(grant.courseId),
      title: grant.title,
      completed,
      total: courseChapters.length,
    });
  }
  return result;
}
