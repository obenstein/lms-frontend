import { NextResponse } from "next/server";
import { clerkClient } from "@clerk/nextjs/server";
import { requireTeacher } from "@/lib/auth-guards";
import { generateStudentPassword } from "@/lib/password";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Teacher registers a student: creates the Clerk account with a generated
// password and returns that password once, for the teacher to hand over.
// Public sign-up is off, so this is the only way students get an account.
export async function POST(req: Request) {
  const guard = await requireTeacher();
  if (guard.error) return guard.error;

  let body: { email?: string; firstName?: string; lastName?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ message: "Invalid request" }, { status: 400 });
  }

  const email = body.email?.trim().toLowerCase() ?? "";
  const firstName = body.firstName?.trim() || undefined;
  const lastName = body.lastName?.trim() || undefined;
  if (!EMAIL_RE.test(email)) {
    return NextResponse.json({ message: "Enter a valid email address" }, { status: 400 });
  }

  const password = generateStudentPassword();
  try {
    const client = await clerkClient();
    const user = await client.users.createUser({
      emailAddress: [email],
      password,
      firstName,
      lastName,
      // The teacher accepts the terms on the student's behalf (minors).
      skipLegalChecks: true,
    });
    return NextResponse.json({ id: user.id, email, password }, { headers: { "Cache-Control": "no-store" } });
  } catch (error: unknown) {
    const clerkMessage = (error as { errors?: { longMessage?: string; message?: string }[] })?.errors?.[0];
    console.error("[STUDENT_CREATE_ERROR]", clerkMessage ?? error);
    return NextResponse.json(
      { message: clerkMessage?.longMessage || clerkMessage?.message || "Could not create the account" },
      { status: 422 }
    );
  }
}
