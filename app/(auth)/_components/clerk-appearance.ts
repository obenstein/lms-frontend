// Shared look for Clerk's <SignIn /> card. Kept in app/ so Tailwind picks up
// the classes below. Colours follow the login cover (#1d86bf → #6955c8).
export const authAppearance = {
  layout: {
    // Our own logo and heading sit above the card.
    logoPlacement: "none" as const,
  },
  variables: {
    colorPrimary: "#1d6fb8",
    colorText: "#0f172a",
    colorTextSecondary: "#475569",
    colorInputBackground: "#ffffff",
    borderRadius: "0.75rem",
    fontFamily: "inherit",
    fontSize: "1rem",
  },
  elements: {
    rootBox: "w-full",
    cardBox: "w-full max-w-none rounded-2xl border border-slate-200/80 shadow-xl shadow-sky-900/5",
    card: "px-6 py-6 sm:px-8 sm:py-7",
    // The layout shows "Welcome back" above the card, so Clerk's own
    // "Sign in to …" header would repeat it.
    header: "hidden",
    socialButtonsBlockButton: "h-11",
    formFieldLabel: "text-sm font-medium text-slate-700",
    formFieldInput: "h-11 text-base",
    formButtonPrimary:
      "h-11 text-base font-semibold bg-gradient-to-r from-[#1d86bf] to-[#4f63c6] hover:opacity-95 shadow-md shadow-sky-900/10",
    footerActionText: "text-sm",
    footerActionLink: "text-sm",
  },
};
