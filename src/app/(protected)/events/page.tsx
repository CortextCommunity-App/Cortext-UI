"use client";

import { useState, useEffect } from "react";
import dynamic from "next/dynamic";

const CalendarWrapper = dynamic(
  () => import("@/components/events/CalendarWrapper"),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-96 w-full items-center justify-center rounded-2xl border border-[#E9EEF5] bg-white">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#0B3F8C] border-t-transparent" />
          <p className="text-sm font-medium text-[#082B63]">Loading Calendar Component...</p>
        </div>
      </div>
    ),
  }
);

export default function EventsPage() {
  const [viewMode, setViewMode] = useState<"calendar" | "list">("calendar");
  const [currentUser, setCurrentUser] = useState<{ id?: string; role?: string }>({
    role: "student",
  });

  useEffect(() => {
    async function loadSession() {
      try {
        const res = await fetch("/api/auth/session");
        if (res.ok) {
          const data = await res.json();
          if (data?.user) {
            setCurrentUser({
              id: data.user.id,
              role: data.user.role || "student",
            });
          }
        }
      } catch (e) {
        console.error("Failed to load session:", e);
      }
    }
    loadSession();
  }, []);

  return (
    <div className="relative w-full max-w-none space-y-6 overflow-hidden">
      {/* Decorative background shapes */}
      <div className="pointer-events-none absolute -left-16 top-4 h-72 w-72 rounded-full bg-[#6FA8DC]/15 blur-3xl" />
      <div className="pointer-events-none absolute right-20 top-[18rem] h-28 w-28 rounded-full bg-[#F58220]/10 blur-3xl" />

      {/* Interactive Calendar Component */}
      <div className="cortex-enter cortex-delay-1 relative z-10">
        <CalendarWrapper
          role={currentUser.role || "student"}
          userId={currentUser.id}
          viewMode={viewMode}
          setViewMode={setViewMode}
        />
      </div>
    </div>
  );
}
