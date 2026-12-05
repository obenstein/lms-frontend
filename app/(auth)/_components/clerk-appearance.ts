// Shared look for Clerk's <SignIn /> and <SignUp /> cards. Kept in app/ so
// Tailwind picks up the classes below.
export const authAppearance = {
  layout: {
    // Our own logo sits above the card; Clerk's slot showed an empty square
    // because no logo is set in the Clerk dashboard.
    logoPlacement: "none" as const,
  },
  elements: {
    rootBox: "w-full",
    cardBox: "w-full max-w-none rounded-2xl shadow-xl",
    card: "px-6 py-8 sm:px-10 sm:py-10",
    headerTitle: "text-2xl font-bold text-slate-800",
    headerSubtitle: "text-base text-slate-600",
    socialButtonsBlockButton: "h-11",
    formFieldLabel: "text-sm",
    formFieldInput: "h-11 text-base",
    formButtonPrimary: "h-11 text-base",
    footerActionText: "text-sm",
    footerActionLink: "text-sm",
  },
};
