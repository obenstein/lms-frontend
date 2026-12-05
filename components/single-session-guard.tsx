"use client";

import { useEffect } from "react";
import { useAuth } from "@clerk/nextjs";

const STORAGE_KEY = "single-session-checked";

/**
 * After a sign-in, asks the server once to sign this account out of every
 * other device (see app/api/session/single/route.ts). Renders nothing.
 */
export const SingleSessionGuard = () => {
  const { isSignedIn, sessionId } = useAuth();

  useEffect(() => {
    if (!isSignedIn || !sessionId) return;
    try {
      if (sessionStorage.getItem(STORAGE_KEY) === sessionId) return;
    } catch {
      // storage unavailable (private mode): just call the server again
    }
    fetch("/api/session/single", { method: "POST" })
      .then((res) => {
        if (res.ok) {
          try {
            sessionStorage.setItem(STORAGE_KEY, sessionId);
          } catch {}
        }
      })
      .catch(() => {});
  }, [isSignedIn, sessionId]);

  return null;
};
