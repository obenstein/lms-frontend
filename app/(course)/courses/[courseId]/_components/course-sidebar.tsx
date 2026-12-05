import { CourseProgress } from "@/components/course-progress";
import { CourseSidebarOverviewLink } from "./course-sidebar-item";
import { CourseSidebarWeeks, type SidebarWeek } from "./course-sidebar-weeks";

interface courseSidebarProps {
  courseId: string;
  title: string;
  weeks: SidebarWeek[];
}

export const CourseSidebar = ({ courseId, title, weeks }: courseSidebarProps) => {
  const chapters = weeks.flatMap((week) => week.chapters);
  const completedCount = chapters.filter((chapter) => chapter.isCompleted).length;
  const progress = chapters.length > 0 ? (completedCount / chapters.length) * 100 : 0;

  // The student's current week: the first open week with an unfinished video,
  // or the last open week once everything available is done.
  const unlocked = weeks.filter((week) => week.isUnlocked);
  const currentWeekNumber =
    unlocked.find((week) => week.chapters.some((chapter) => !chapter.isCompleted))?.weekNumber ??
    unlocked[unlocked.length - 1]?.weekNumber ??
    null;

  return (
    <div className="h-full border-r-4 border-blue-100 bg-white flex flex-col shadow-lg">
      {/* Header stays put; the week list below scrolls on its own */}
      <div className="shrink-0 p-6 bg-blue-50/50 border-b-4 border-blue-100">
        <h1 className="font-black text-xl text-slate-800 leading-tight pr-6 md:pr-0">{title}</h1>

        <div className="mt-4 bg-white p-4 rounded-2xl border-2 border-blue-100 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-bold text-blue-700 uppercase tracking-wider">
              Your Progress
            </span>
            <span className="text-sm font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md">
              {completedCount}/{chapters.length}
            </span>
          </div>
          <CourseProgress variant="success" value={progress} size="sm" />
        </div>
      </div>

      <nav aria-label="Course weeks" className="flex-1 min-h-0 overflow-y-auto flex flex-col w-full p-4 gap-3">
        <CourseSidebarOverviewLink courseId={courseId} />
        <CourseSidebarWeeks courseId={courseId} weeks={weeks} currentWeekNumber={currentWeekNumber} />
      </nav>
    </div>
  );
};
