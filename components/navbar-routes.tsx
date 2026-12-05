"use client";

import { SignOutButton, UserButton, useAuth, useUser } from "@clerk/nextjs";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { ArrowLeft, GraduationCap, Home, LogOut } from "lucide-react";
import Link from "next/link";
import { isTeacher } from "@/lib/teacher";

const NavbarRoutes = () => {
  const pathname = usePathname();
  const { isLoaded, userId } = useAuth();
  const { user } = useUser();

  const isSearchPage = pathname === "/search";
  const isTeacherPage = pathname?.startsWith("/teacher");
  // Course pages render their own title (the course name) in CourseNavbar.
  const isCoursePage = pathname?.startsWith("/courses");
  const userIsTeacher = isTeacher(userId);

  let pageTitle = "My Courses";
  if (isSearchPage) pageTitle = "Explore Courses";
  if (pathname === "/live-sessions") pageTitle = "Live Sessions";
  if (isTeacherPage) pageTitle = "Teacher Mode";

  const displayName =
    user?.fullName || user?.firstName || user?.primaryEmailAddress?.emailAddress || "";
  const role = userIsTeacher ? "Teacher" : "Student";

  return (
    <>
      {!isCoursePage && (
        <div className="hidden md:block text-xl font-bold text-slate-700 ml-4">
          {pageTitle}
        </div>
      )}

      <div className="flex items-center gap-x-1 sm:gap-x-2 ml-auto">
        {/* Where to go next: clear labels instead of a generic "Exit" */}
        {isTeacherPage ? (
          <Button size="sm" variant="ghost" asChild>
            <Link href="/">
              <ArrowLeft className="h-4 w-4 sm:mr-2" aria-hidden />
              <span className="sr-only sm:not-sr-only">Back to student view</span>
            </Link>
          </Button>
        ) : isCoursePage ? (
          <Button size="sm" variant="ghost" asChild>
            <Link href="/">
              <Home className="h-4 w-4 sm:mr-2" aria-hidden />
              <span className="sr-only sm:not-sr-only">Home</span>
            </Link>
          </Button>
        ) : userIsTeacher ? (
          <Button size="sm" variant="ghost" asChild>
            <Link href="/teacher/courses">
              <GraduationCap className="h-4 w-4 sm:mr-2" aria-hidden />
              <span className="sr-only sm:not-sr-only">Teacher Mode</span>
            </Link>
          </Button>
        ) : null}

        {isLoaded && userId && (
          <>
            {/* Who is signed in, and as what */}
            {displayName && (
              <div className="hidden lg:flex flex-col items-end leading-tight ml-2 mr-1">
                <span className="max-w-[12rem] truncate text-sm font-semibold text-slate-700">
                  {displayName}
                </span>
                <span className="text-xs font-medium text-slate-500">{role}</span>
              </div>
            )}
            <UserButton afterSignOutUrl="/" />
            <SignOutButton redirectUrl="/sign-in">
              <Button size="sm" variant="outline" className="ml-1">
                <LogOut className="h-4 w-4 sm:mr-2" aria-hidden />
                <span className="sr-only sm:not-sr-only">Log out</span>
              </Button>
            </SignOutButton>
          </>
        )}

        {isLoaded && !userId && (
          <Button size="sm" asChild>
            <Link href="/sign-in">Sign in</Link>
          </Button>
        )}
      </div>
    </>
  );
};

export default NavbarRoutes;
