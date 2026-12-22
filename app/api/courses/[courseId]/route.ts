import { requireCourseOwner } from "@/lib/auth-guards";
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import CourseModel from "@/lib/models/course-model";
import ChapterModel from "@/lib/models/chapter-model";

// Ported from the ORIGINAL app/api/courses/[courseId]/route.ts.
//
// ⚠️ DELETE reproduces a pre-existing bug from the original file, preserved
// intentionally for lift-and-shift parity:
//  - DELETE never actually deletes the course. It only fetched the course's
//    chapters and stopped ("// Rest of your logic..." in the original) —
//    course-controller.js's real `deleteCourse` was never wired to this route.
// If course deletion is actually needed here, flag it: it can be fixed for real
// in a follow-up.

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ courseId: string; chapterId: string }> }
) {
  try {
    const { courseId } = await params;
    const guard = await requireCourseOwner(courseId);
    if (guard.error) return guard.error;

    await connectDB();
    const courseChapters = await ChapterModel.find({ courseId });
    void courseChapters; // fetched but unused, same as the original

    // Rest of your logic... (unchanged: original never implemented this)
    return new NextResponse(null, { status: 200 });
  } catch (error) {
    console.log("courseId delete", error);
    return new NextResponse("Internal server error courseId delete", { status: 500 });
  }
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ courseId: string; chapterId: string }> }
) {
  try {
    const { courseId } = await params;
    const guard = await requireCourseOwner(courseId);
    if (guard.error) return guard.error;
    const { userId } = guard;

    // Never let the request body move the course to another owner.
    const { userId: _ignoredUserId, _id: _ignoredId, ...values } = await req.json();

    await connectDB();
    const course = await CourseModel.findByIdAndUpdate(
      courseId,
      { ...values, userId },
      { new: true }
    );

    return NextResponse.json(course);
  } catch (error) {
    console.log("error at api course courseId", error);
    return new NextResponse("Internal error at course Id", { status: 500 });
  }
}
