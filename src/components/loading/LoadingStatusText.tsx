"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

const defaultMessages = [
  "Loading your community dashboard, questions, and messages...",
  "Loading your community feed...",
  "Preparing your messages...",
  "Setting up your learning tools...",
] as const;

type LoadingStatusTextProps = {
  className?: string;
  messages?: readonly string[];
};

export function LoadingStatusText({
  className,
  messages = defaultMessages,
}: LoadingStatusTextProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (messages.length <= 1) {
      return;
    }

    const intervalId = window.setInterval(() => {
      setActiveIndex((currentIndex) => (currentIndex + 1) % messages.length);
    }, 2200);

    return () => window.clearInterval(intervalId);
  }, [messages]);

  return (
    <p
      className={cn(
        "cortex-text-breathe text-sm leading-7 text-[#1F2937]/64 sm:text-base",
        className,
      )}
      aria-live="polite"
    >
      {messages[activeIndex]}
    </p>
  );
}
