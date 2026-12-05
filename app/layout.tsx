import './globals.css'
import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import { ClerkProvider } from '@clerk/nextjs'
import { ToasterProvider } from '@/components/providers/toaster-provider'
import { ConfettiProvider } from '@/components/providers/confetti-provider'
import { SingleSessionGuard } from '@/components/single-session-guard'
import { NextSSRPlugin } from "@uploadthing/react/next-ssr-plugin";
import { ourFileRouter } from './api/uploadthing/core';
import { extractRouterConfig } from "uploadthing/server";

// import { ourFileRouter } from "~/app/apij/uploadthing/core";


const inter = Inter({ subsets: ['latin'] })

// Wording for Clerk's sign-in and sign-up cards. Without this the card says
// "Sign in to <Clerk app name>" and "Welcome back!" even to new users.
const clerkLocalization = {
  signIn: {
    start: {
      title: 'Sign in to Roboautomators',
      subtitle: 'Log in to see your classes, assignments and progress.',
    },
    password: {
      subtitle: 'Enter the password your teacher gave you, or the one you set.',
    },
  },
}

export const metadata: Metadata = {
  title: 'LMS Roboautomators',
  description: 'Learn robotics, coding and engineering with Roboautomators',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <ClerkProvider localization={clerkLocalization}>
    <html lang="en">
      <body className={inter.className}>

        <SingleSessionGuard />
        <ConfettiProvider />
        <ToasterProvider />
           <NextSSRPlugin
     
          routerConfig={extractRouterConfig(ourFileRouter)}
        />
        {children}
        </body>
    </html>
    </ClerkProvider>
  )
}
