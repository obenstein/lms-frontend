// Public links shown on the sign-in screen. Each one appears only when its
// environment variable is set, so the page never shows a dead link.
//
//   NEXT_PUBLIC_TERMS_URL    e.g. https://roboautomators.com/terms
//   NEXT_PUBLIC_PRIVACY_URL  e.g. https://roboautomators.com/privacy
//   NEXT_PUBLIC_SUPPORT_URL  e.g. mailto:support@roboautomators.com
export const siteLinks = [
  { label: "Terms", href: process.env.NEXT_PUBLIC_TERMS_URL },
  { label: "Privacy", href: process.env.NEXT_PUBLIC_PRIVACY_URL },
  { label: "Help", href: process.env.NEXT_PUBLIC_SUPPORT_URL },
].filter((link): link is { label: string; href: string } => Boolean(link.href));
