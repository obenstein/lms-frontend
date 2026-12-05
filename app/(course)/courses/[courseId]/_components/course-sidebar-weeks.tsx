"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Check, ChevronDown, Lock } from "lucide-react";
import { cn } from "@/lib/utils";
import { CourseSidebarItem } from "./course-sidebar-item";

export interface SidebarWeek {
  weekNumber: number;
  isUnlocked: boolean;
  chapters: { _id: string; title: string; isCompleted: boolean }[];
}

interface CourseSidebarWeeksProps {
  courseId: string;
  weeks: SidebarWeek[];
  /** The week the student is working on: first unlocked week with an unfinished video. */
  currentWeekNumber: number | null;
}

const chapterHref = (courseId: string, chapterId: string) =>
  `/courses/${courseId}/chapters/${chapterId}`;

/**
 * Week-by-week list of videos. Only the week being viewed (or the student's
 * current week) starts open, so 16 videos no longer make one long list.
 * On the overview page, clicking a week also scrolls to that week's card.
 */
export const CourseSidebarWeeks = ({ courseId, weeks, currentWeekNumber }: CourseSidebarWeeksProps) => {
  const pathname = usePathname();
  const isOverview = pathname === `/courses/${courseId}/overview`;

  const viewedWeekNumber =
    weeks.find((week) => week.chapters.some((c) => chapterHref(courseId, c._id) === pathname))
      ?.weekNumber ?? null;

  const [openWeeks, setOpenWeeks] = useState<Set<number>>(() => {
    const first = viewedWeekNumber ?? currentWeekNumber;
    return new Set(first !== null ? [first] : []);
  });

  // Moving to a video in a closed week (e.g. "Next video") opens that week.
  useEffect(() => {
    if (viewedWeekNumber === null) return;
    setOpenWeeks((prev) => (prev.has(viewedWeekNumber) ? prev : new Set(prev).add(viewedWeekNumber)));
  }, [viewedWeekNumber]);

  const toggleWeek = (weekNumber: number) => {
    const willOpen = !openWeeks.has(weekNumber);
    setOpenWeeks((prev) => {
      const next = new Set(prev);
      if (next.has(weekNumber)) next.delete(weekNumber);
      else next.add(weekNumber);
      return next;
    });

    if (isOverview && willOpen) {
      document
        .getElementById(`week-${weekNumber}`)
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div className="flex flex-col gap-2">
      {weeks.map((week) => {
        const isOpen = openWeeks.has(week.weekNumber);
        const isCurrent = week.weekNumber === currentWeekNumber;
        const done = week.chapters.filter((c) => c.isCompleted).length;
        const isWeekDone = week.chapters.length > 0 && done === week.chapters.length;
        const panelId = `sidebar-week-${week.weekNumber}`;

        return (
          <div
            key={week.weekNumber}
            className={cn(
              "rounded-2xl border-2 border-transparent",
              isCurrent && "border-blue-200 bg-blue-50/40"
            )}
          >
            <button
              type="button"
              onClick={() => toggleWeek(week.weekNumber)}
              aria-expanded={isOpen}
              aria-controls={panelId}
              className="flex w-full items-center gap-2 rounded-2xl px-4 py-2.5 text-left hover:bg-slate-50"
            >
              <span
                className={cn(
                  "text-base font-black uppercase tracking-wide",
                  week.isUnlocked ? "text-slate-700" : "text-slate-500"
                )}
              >
                Week {week.weekNumber}
              </span>
              {!week.isUnlocked && <Lock className="h-3.5 w-3.5 text-slate-400" aria-label="locked" />}
              {isCurrent && (
                <span className="rounded-full bg-blue-600 px-2 py-0.5 text-sm font-bold text-white">
                  Now
                </span>
              )}
              <span
                className={cn(
                  "ml-auto flex items-center gap-1 text-sm font-bold",
                  isWeekDone ? "text-emerald-600" : "text-slate-500"
                )}
              >
                {isWeekDone && <Check className="h-4 w-4" aria-hidden />}
                {done}/{week.chapters.length}
              </span>
              <ChevronDown
                className={cn("h-4 w-4 shrink-0 text-slate-400 transition-transform", isOpen && "rotate-180")}
                aria-hidden
              />
            </button>

            {isOpen && (
              <div id={panelId} className="flex flex-col gap-1 px-1 pb-2">
                {week.chapters.map((chapter) => (
                  <CourseSidebarItem
                    key={chapter._id}
                    href={chapterHref(courseId, chapter._id)}
                    label={chapter.title}
                    isCompleted={chapter.isCompleted}
                    isLocked={!week.isUnlocked}
                  />
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
