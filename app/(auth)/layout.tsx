import Image from "next/image";
import { Lightbulb } from "lucide-react";
import { siteLinks } from "@/lib/site-links";
import loginCover from "@/public/assets/images/login-cover.jpeg";

// The cover already carries the logo, the welcome text and the "Can't sign
// in?" hint, so the alt text repeats what it says for screen readers.
const coverAlt =
  "Roboautomators Student Learning Portal. Hello, Young Creator! Ready to build something new? " +
  "How it works: watch your lessons, build real projects, test and improve your ideas. " +
  "Courses: Robotics, Arduino, Python, Game Dev, AI and ML, Mind Maths. " +
  "Yahya, 7, built his own spinning fan.";

const AuthLayout = ({ children }: { children: React.ReactNode }) => {
  const year = new Date().getFullYear();

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-white">
      {/* Cover (large screens only; its text is too small to read below that) */}
      <div className="relative hidden lg:flex lg:w-[58%] xl:w-[62%] items-center justify-center overflow-hidden bg-gradient-to-br from-[#1d86bf] via-[#3f6fc4] to-[#6955c8]">
        {/* Blurred copy fills the space around the image so its edges blend in */}
        <Image
          src={loginCover}
          alt=""
          aria-hidden
          fill
          sizes="40vw"
          placeholder="blur"
          className="scale-110 object-cover blur-2xl opacity-70"
        />
        <div className="relative h-full w-full p-6 xl:p-10">
          <div className="relative h-full w-full">
            <Image
              src={loginCover}
              alt={coverAlt}
              fill
              priority
              placeholder="blur"
              sizes="(min-width: 1280px) 62vw, 58vw"
              className="object-contain drop-shadow-2xl"
            />
          </div>
        </div>
      </div>

      {/* Sign-in side */}
      <div className="relative flex h-full w-full flex-col items-center overflow-y-auto px-5 py-5 sm:px-10 lg:w-[42%] xl:w-[38%]">
        {/* Soft brand tint and dot grid, matching the cover */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-sky-50 via-white to-indigo-50/60"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-60 [background-image:radial-gradient(#c7d7ee_1px,transparent_1px)] [background-size:22px_22px] [mask-image:linear-gradient(to_bottom,black,transparent_70%)]"
        />
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-[#1d86bf] via-[#3f6fc4] to-[#6955c8]" />

        <div className="relative my-auto flex w-full max-w-md flex-col">
          <div className="mb-5 flex flex-col items-center text-center">
            {/* The cover shows the logo on large screens */}
            <Image
              src="/logo1.png"
              alt="Roboautomators"
              width={196}
              height={51}
              priority
              className="mb-3 h-10 w-auto lg:hidden"
            />
            <span className="inline-flex items-center rounded-full border border-sky-200 bg-white/80 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-sky-700 shadow-sm">
              Student Learning Portal
            </span>
            <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              Welcome back
            </h1>
            <p className="mt-2 text-base text-slate-600">
              Sign in to continue your lessons and projects.
            </p>
          </div>

          <div className="w-full">{children}</div>

          <div className="mt-4 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-sm text-amber-900">
            <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" aria-hidden />
            <p>
              <span className="font-semibold">Can&apos;t sign in?</span> Use the email or username
              from your registration, or ask your teacher.
            </p>
          </div>
        </div>

        <footer className="relative mt-5 flex shrink-0 w-full max-w-md flex-col items-center gap-2 text-sm text-slate-500 sm:flex-row sm:justify-between">
          <span>© {year} Roboautomators</span>
          {siteLinks.length > 0 && (
            <nav aria-label="Legal and help" className="flex items-center gap-4">
              {siteLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  className="font-medium text-slate-600 underline-offset-4 hover:text-sky-700 hover:underline"
                >
                  {link.label}
                </a>
              ))}
            </nav>
          )}
        </footer>
      </div>
    </div>
  );
};

export default AuthLayout;
