import Image from "next/image";
import { ClipboardCheck, TrendingUp, Video } from "lucide-react";
import { siteLinks } from "@/lib/site-links";

const highlights = [
  { icon: Video, title: "Live classes every week", text: "Join your class from one place, with the link ready." },
  { icon: ClipboardCheck, title: "Videos and assignments", text: "Watch each lesson and hand in your work." },
  { icon: TrendingUp, title: "Your progress", text: "See what you have finished and what comes next." },
];

const AuthLayout = ({ children }: { children: React.ReactNode }) => {
  const year = new Date().getFullYear();

  return (
    <div className="flex min-h-screen w-full bg-slate-50">
      {/* Left panel: brand and what the LMS is for (hidden on mobile) */}
      <div className="relative hidden md:flex md:w-1/2 lg:w-[55%] flex-col bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500 p-10 lg:p-14 text-white overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.15),transparent_45%)]" />

        <div className="relative z-10">
          <div className="inline-flex items-center rounded-2xl bg-white px-6 py-3 shadow-lg">
            <Image
              src="/logo1.png"
              alt="Roboautomators"
              width={196}
              height={51}
              priority
              className="h-14 w-auto"
            />
          </div>
        </div>

        <div className="relative z-10 my-auto max-w-lg py-12">
          <h2 className="text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight">
            Learn robotics, coding and engineering.
          </h2>
          <p className="mt-4 text-lg text-indigo-50">
            Live classes, video lessons and hands-on projects, all in one place.
          </p>

          <ul className="mt-10 space-y-5">
            {highlights.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex items-start gap-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/15 border border-white/20">
                  <Icon className="h-5 w-5" aria-hidden />
                </span>
                <span>
                  <span className="block text-lg font-semibold">{title}</span>
                  <span className="block text-base text-indigo-100">{text}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Right panel: sign-in / sign-up card */}
      <div className="flex w-full md:w-1/2 lg:w-[45%] flex-col items-center px-5 py-10 sm:px-10">
        <div className="flex w-full max-w-lg flex-1 flex-col items-center justify-center">
          {/* Logo for mobile, where the left panel is hidden */}
          <Image
            src="/logo1.png"
            alt="Roboautomators"
            width={196}
            height={51}
            priority
            className="mb-8 h-12 w-auto md:hidden"
          />

          <div className="w-full">{children}</div>
        </div>

        <footer className="mt-10 flex w-full max-w-lg flex-col items-center gap-2 text-sm text-slate-600 sm:flex-row sm:justify-between">
          <span>© {year} Roboautomators. All rights reserved.</span>
          {siteLinks.length > 0 && (
            <nav aria-label="Legal and help" className="flex items-center gap-4">
              {siteLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  className="font-medium text-slate-700 underline-offset-4 hover:text-indigo-700 hover:underline"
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
