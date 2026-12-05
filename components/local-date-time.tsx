"use client";

import { useEffect, useState } from "react";

interface LocalDateTimeProps {
  iso: string | Date;
  options: Intl.DateTimeFormatOptions;
}

/**
 * Formats a date in the viewer's own time zone. Server Components run in the
 * server's zone, which is usually not the student's, so dates are formatted
 * after mount (an empty placeholder keeps server and client markup equal).
 */
export const LocalDateTime = ({ iso, options }: LocalDateTimeProps) => {
  const [text, setText] = useState("");

  useEffect(() => {
    setText(new Date(iso).toLocaleString(undefined, options));
    // options are literals at the call site; iso is the only real input
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [iso]);

  return <span suppressHydrationWarning>{text || " "}</span>;
};
