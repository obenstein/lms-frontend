# Moving sign-in to Clerk production

The live site runs on Clerk's **development** instance. That is why the sign-in card says "Development mode". Development instances are limited to 100 users and have relaxed security ([Clerk](https://clerk.com/changelog/2024-08-02-dev-notice)), so the LMS must move to the production instance before it grows.

The repo's `.env` already has a commented-out `pk_live_` / `sk_live_` pair, so a production instance probably exists. Check the instance switcher at the top of the Clerk Dashboard before you create a new one.

Plan for a quiet hour. Students can't sign in between steps 4 and 6.

## 1. Back up the database

```bash
mongodump --uri "$MONGODB_URI" --out backup-$(date +%F)
```

## 2. Set up the production instance (Clerk Dashboard, Production selected)

- **Domains:** finish the DNS records Clerk lists for your domain. Production won't work until they verify.
- **User & authentication → Email, phone, username:**
  - **Email address:** on, and allowed for sign-in. Keep verification codes on, because "Forgot password?" sends a code to the email.
  - **Username:** on, **required**, and allowed for sign-in. Students log in with the username the teacher picks in "Add student". Keep the length at 4 to 64 characters. The LMS only accepts lowercase letters, numbers, `_` and `-`.
  - **Password:** on.
  - If Username is required here, every account needs one. That includes the teacher's account created under **Users** in the next steps.
- **SSO connections / Social:** turn **Google off**.
- **Restrictions → Sign-up mode:** choose **Restricted** (invite-only). Now only the LMS's "Add student" form and the Dashboard can create accounts ([Clerk docs](https://clerk.com/docs/guides/secure/restricting-access)).
- **Customization → Branding:** set the application name to **Roboautomators**.
- **Users → Create user:** create the **teacher's** account (email and password) and copy its user id (`user_...`).

Profile photos need no setting. Users upload one from the profile menu under **Manage account**.

## 3. Rotate the keys that are in git

`.env` and `.env.local` are committed with real secrets. After this move, treat every key in them as public. Use fresh production keys, and keep them only in the server's env file, never in git.

## 4. Point the server at production

In the server's env file (`/home/ec2-user/lms-frontend/.env.local`):

```bash
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_live_...
CLERK_SECRET_KEY=sk_live_...
NEXT_PUBLIC_TEACHER_ID=user_...   # the teacher id from step 2
# optional, shown under the sign-in card:
NEXT_PUBLIC_TERMS_URL=https://...
NEXT_PUBLIC_PRIVACY_URL=https://...
NEXT_PUBLIC_SUPPORT_URL=mailto:...
```

Then run `./deploy.sh`. `NEXT_PUBLIC_` values are built into the app, so a restart alone is not enough.

## 5. Create the student accounts

Sign in as the teacher, open **Students**, and use **Add student** for each student: a **username** (what they log in with) and their **email** (for password resets). The LMS shows a generated password once, with a **Copy login details** button. Hand it to the student or their parent. Students can change it from **Manage account → Security**.

The alternative is Clerk's CLI migration ([guide](https://clerk.com/docs/guides/development/migrating/clerk-to-clerk)). Passwords don't carry over that way, and Google-only students have none, so every student needs a new password anyway. With 10 to 15 students the form is simpler.

## 6. Move everyone's data to their new ids

Production gives every user a new id, and course access, progress, submissions and live sessions are stored by id. Run this from the server, dry run first:

```bash
MONGODB_URI=... \
CLERK_PROD_SECRET_KEY=sk_live_... \
CLERK_DEV_SECRET_KEY=sk_test_... \
NEXT_PUBLIC_TEACHER_ID=<old development teacher id> \
node scripts/migrate-clerk-user-ids.mjs
```

It matches users by email (or by `external_id` if you used Clerk's migration) and prints how many documents would change in each collection. It also lists any development user with no production account. If the numbers look right, run it again with `--apply`. Running it twice is safe.

## 7. Check

- A student signs in with their username and the generated password, sees their courses and progress, and can change the password.
- `/sign-up` sends people to sign-in, and the card shows no Google button and no "Sign up" link.
- Sign in as the same student on a second device: within about a minute the first device is signed out. This is the one-device rule; set `SINGLE_DEVICE_LOGIN=off` in the env file to turn it off. The teacher account is never limited.
