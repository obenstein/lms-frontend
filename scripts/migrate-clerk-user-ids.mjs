#!/usr/bin/env node
// Rewrites Clerk user ids in MongoDB after moving users from the Clerk
// development instance to the production instance.
//
// Clerk's migration gives every user a new id in production and keeps the
// old development id as the user's external_id. This LMS stores Clerk ids in
// several collections, so they must be swapped, or students lose their course
// access, progress and submissions.
//
// If you created the production accounts yourself (the teacher's "Add
// student" form) instead of running Clerk's migration, also set
// CLERK_DEV_SECRET_KEY=sk_test_...: users are then matched by email address.
//
// Usage (dry run first, it changes nothing):
//   MONGODB_URI=... CLERK_PROD_SECRET_KEY=sk_live_... node scripts/migrate-clerk-user-ids.mjs
//   ...same...                                         node scripts/migrate-clerk-user-ids.mjs --apply
//
// Back up the database first (mongodump). Running it twice is safe: ids that
// are already production ids are not in the map and are left alone.
import mongoose from "mongoose";

const APPLY = process.argv.includes("--apply");
const { MONGODB_URI, CLERK_PROD_SECRET_KEY } = process.env;
if (!MONGODB_URI || !CLERK_PROD_SECRET_KEY) {
  console.error("Set MONGODB_URI and CLERK_PROD_SECRET_KEY (the production sk_live_ key).");
  process.exit(1);
}
if (!CLERK_PROD_SECRET_KEY.startsWith("sk_live_")) {
  console.error("CLERK_PROD_SECRET_KEY must be the production key (sk_live_...).");
  process.exit(1);
}

async function listUsers(secretKey) {
  const all = [];
  for (let offset = 0; ; offset += 100) {
    const res = await fetch(`https://api.clerk.com/v1/users?limit=100&offset=${offset}`, {
      headers: { Authorization: `Bearer ${secretKey}` },
    });
    if (!res.ok) throw new Error(`Clerk API ${res.status}: ${await res.text()}`);
    const users = await res.json();
    all.push(...users);
    if (users.length < 100) return all;
  }
}

const emailsOf = (u) => (u.email_addresses ?? []).map((e) => e.email_address.toLowerCase());

/** old development id -> new production id */
async function loadIdMap() {
  const map = new Map();
  const prodUsers = await listUsers(CLERK_PROD_SECRET_KEY);

  // 1. Clerk's migration keeps the development id as external_id.
  for (const u of prodUsers) {
    if (u.external_id?.startsWith("user_") && u.external_id !== u.id) map.set(u.external_id, u.id);
  }

  // 2. Optional: match by email for accounts created by hand in production.
  const devKey = process.env.CLERK_DEV_SECRET_KEY;
  if (devKey) {
    const prodByEmail = new Map();
    for (const u of prodUsers) for (const e of emailsOf(u)) prodByEmail.set(e, u.id);
    for (const d of await listUsers(devKey)) {
      if (map.has(d.id)) continue;
      const match = emailsOf(d).map((e) => prodByEmail.get(e)).find(Boolean);
      if (match) map.set(d.id, match);
      else console.log(`No production account for ${emailsOf(d)[0] ?? d.id} (development id ${d.id})`);
    }
  }
  return map;
}

const swap = (map, id) => (typeof id === "string" && map.has(id) ? map.get(id) : id);
const swapKeys = (map, obj) => {
  if (!obj || typeof obj !== "object") return obj;
  return Object.fromEntries(Object.entries(obj).map(([k, v]) => [swap(map, k), v]));
};
const sameJson = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// collection -> how to rewrite one document; returns the $set or null
const PLAN = {
  courseaccesses: (m, d) => ({ studentId: swap(m, d.studentId), secondMonthApprovedBy: swap(m, d.secondMonthApprovedBy) }),
  submissions: (m, d) => ({ studentId: swap(m, d.studentId) }),
  livesessions: (m, d) => ({ invitees: (d.invitees ?? []).map((id) => swap(m, id)) }),
  courses: (m, d) => ({ userId: swap(m, d.userId) }),
  chapters: (m, d) => ({
    userId: swap(m, d.userId),
    isCompleted: swapKeys(m, d.isCompleted),
    userProgress: swapKeys(m, d.userProgress),
  }),
  assignments: (m, d) => ({ createdBy: swap(m, d.createdBy) }),
};

async function main() {
  const map = await loadIdMap();
  console.log(`Production users with a development id: ${map.size}`);
  if (map.size === 0) {
    console.log("Nothing to do. Did the Clerk user migration run, and is this the production key?");
    return;
  }

  await mongoose.connect(MONGODB_URI);
  const db = mongoose.connection.db;

  for (const [name, rewrite] of Object.entries(PLAN)) {
    const col = db.collection(name);
    let changed = 0;
    for await (const doc of col.find({})) {
      const next = rewrite(map, doc);
      const set = Object.fromEntries(
        Object.entries(next).filter(([k, v]) => v !== undefined && !sameJson(v, doc[k]))
      );
      if (Object.keys(set).length === 0) continue;
      changed++;
      if (APPLY) await col.updateOne({ _id: doc._id }, { $set: set });
    }
    console.log(`${name}: ${changed} document(s) ${APPLY ? "updated" : "would change"}`);
  }

  const oldTeacher = process.env.NEXT_PUBLIC_TEACHER_ID;
  if (oldTeacher && map.has(oldTeacher)) {
    console.log(`\nSet NEXT_PUBLIC_TEACHER_ID=${map.get(oldTeacher)} in the server env file.`);
  } else {
    console.log("\nRemember to set NEXT_PUBLIC_TEACHER_ID to the teacher's production user id.");
  }
  if (!APPLY) console.log("\nDry run only. Re-run with --apply to write the changes.");
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
