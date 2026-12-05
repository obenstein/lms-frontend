import { NextResponse } from "next/server";
import { clerkClient } from "@clerk/nextjs/server";
import { requireTeacher } from "@/lib/auth-guards";
import { isTeacher } from "@/lib/teacher";
import { getProgressByStudent } from "@/lib/student-progress";

export async function GET() {
  const guard = await requireTeacher();
  if (guard.error) return guard.error;

  try {
    const client = await clerkClient();
    const [{ data: users }, progress] = await Promise.all([
      client.users.getUserList({ limit: 100 }),
      getProgressByStudent(),
    ]);

    const students = users
      .filter((u) => !isTeacher(u.id))
      .map((u) => ({
        id: u.id,
        // The table reads firstName/lastName; it previously only got `name`,
        // so every student showed as their email prefix.
        firstName: u.firstName,
        lastName: u.lastName,
        username: u.username,
        email: u.emailAddresses[0]?.emailAddress ?? "",
        avatar: u.imageUrl,
        createdAt: u.createdAt,
        progress: progress[u.id] ?? [],
      }));

    return NextResponse.json(students);
  } catch (error) {
    console.error("[MYSTUDENTS_GET_ERROR]", error);
    return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
  }
}
