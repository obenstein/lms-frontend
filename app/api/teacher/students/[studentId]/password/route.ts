import { NextResponse } from "next/server";
import { clerkClient } from "@clerk/nextjs/server";
import { requireTeacher } from "@/lib/auth-guards";
import { isTeacher } from "@/lib/teacher";
import { generateStudentPassword } from "@/lib/password";

// Teacher resets a student's password (e.g. they forgot it) and gets the new
// one back once. The student is signed out everywhere.
export async function POST(
  _req: Request,
  { params }: { params: Promise<{ studentId: string }> }
) {
  const guard = await requireTeacher();
  if (guard.error) return guard.error;

  const { studentId } = await params;
  if (!studentId || isTeacher(studentId)) {
    return NextResponse.json({ message: "Not a student account" }, { status: 400 });
  }

  const password = generateStudentPassword();
  try {
    const client = await clerkClient();
    await client.users.updateUser(studentId, { password, signOutOfOtherSessions: true });
    return NextResponse.json({ password }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("[STUDENT_PASSWORD_RESET_ERROR]", error);
    return NextResponse.json({ message: "Could not reset the password" }, { status: 422 });
  }
}
