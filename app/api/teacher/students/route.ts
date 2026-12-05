import { NextResponse } from "next/server";
import { clerkClient } from "@clerk/nextjs/server";
import { requireTeacher } from "@/lib/auth-guards";
import { generateStudentPassword } from "@/lib/password";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// Clerk's default username rules: 4 to 64 characters. Kept to lowercase
// letters, digits, "_" and "-" so it's easy for a student to type.
const USERNAME_RE = /^[a-z0-9_-]{4,64}$/;

// Teacher registers a student: creates the Clerk account with a generated
// password and returns that password once, for the teacher to hand over.
// Public sign-up is off, so this is the only way students get an account.
export async function POST(req: Request) {
  const guard = await requireTeacher();
  if (guard.error) return guard.error;

  let body: { email?: string; username?: string; firstName?: string; lastName?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ message: "Invalid request" }, { status: 400 });
  }

  const email = body.email?.trim().toLowerCase() ?? "";
  const username = body.username?.trim().toLowerCase() ?? "";
  const firstName = body.firstName?.trim() || undefined;
  const lastName = body.lastName?.trim() || undefined;
  if (!EMAIL_RE.test(email)) {
    return NextResponse.json({ message: "Enter a valid email address" }, { status: 400 });
  }
  if (!USERNAME_RE.test(username)) {
    return NextResponse.json(
      { message: "Username must be 4 to 64 characters: lowercase letters, numbers, _ or -" },
      { status: 400 }
    );
  }

  const password = generateStudentPassword();
  try {
    const client = await clerkClient();
    const user = await client.users.createUser({
      emailAddress: [email],
      username,
      password,
      firstName,
      lastName,
      // The teacher accepts the terms on the student's behalf (minors).
      skipLegalChecks: true,
    });
    return NextResponse.json({ id: user.id, email, username, password }, { headers: { "Cache-Control": "no-store" } });
  } catch (error: unknown) {
    const clerkMessage = (error as { errors?: { longMessage?: string; message?: string }[] })?.errors?.[0];
    console.error("[STUDENT_CREATE_ERROR]", clerkMessage ?? error);
    return NextResponse.json(
      { message: clerkMessage?.longMessage || clerkMessage?.message || "Could not create the account" },
      { status: 422 }
    );
  }
}
