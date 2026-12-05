import './globals.css'
import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import { ClerkProvider } from '@clerk/nextjs'
import { ToasterProvider } from '@/components/providers/toaster-provider'
import { ConfettiProvider } from '@/components/providers/confetti-provider'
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
  },
  signUp: {
    start: {
      title: 'Create your Roboautomators account',
      subtitle: 'Set up your student account to get started.',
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
