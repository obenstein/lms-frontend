"use client";

import { useUser } from "@clerk/nextjs";
import { Bot } from "lucide-react";
import { useEffect, useState } from "react";

// One line is picked at random on each visit.
const messages = [
  "Ready to build your next robot? 🔧",
  "Let's code something amazing today 💡",
  "Your engineering journey continues ⚙️",
  "Time to level up your skills 📈",
  "Small steps, big builds. Keep going 🧩",
  "Every expert started as a beginner 🌱",
];

export const WelcomeBanner = () => {
  const { user, isLoaded } = useUser();
  const name = user?.firstName || user?.username || null;
  const [message, setMessage] = useState(messages[0]);

  useEffect(() => {
    setMessage(messages[Math.floor(Math.random() * messages.length)]);
  }, []);

  return (
    <section className="w-full bg-gradient-to-br from-indigo-600 via-purple-600 to-blue-600 rounded-[2rem] p-6 sm:p-8 md:p-10 flex items-center justify-between gap-6 shadow-xl relative overflow-hidden border-4 border-white/20">
      <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full -mr-20 -mt-20 blur-3xl" />
      <div className="absolute bottom-0 left-0 w-72 h-72 bg-blue-400/20 rounded-full -ml-16 -mb-16 blur-2xl" />

      <div className="relative z-10 max-w-2xl">
        <h1 className="text-3xl sm:text-4xl xl:text-5xl font-black text-white tracking-tight drop-shadow-sm">
          {/* Avoid flashing a placeholder name while Clerk loads */}
          {isLoaded ? (name ? `Hi, ${name}!` : "Hi there!") : " "}
        </h1>
        <p className="mt-4 text-lg md:text-2xl font-semibold text-blue-50 leading-relaxed">
          {message}
        </p>
      </div>

      <div className="relative z-10 hidden lg:flex h-36 w-36 shrink-0 items-center justify-center rounded-full bg-white/15 border border-white/25 backdrop-blur-sm animate-float">
        <Bot className="h-20 w-20 text-white" aria-hidden />
      </div>
    </section>
  );
};
