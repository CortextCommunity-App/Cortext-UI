"use client";

import { useEffect, useState } from "react";
import { JetBrains_Mono } from "next/font/google";
import {
  BookmarkSimple,
  CalendarBlank,
  Question,
  User,
} from "@phosphor-icons/react";
import { Trophy } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ProfileEventCard } from "./ProfileEventCard";
import { ProfileQuestionCard } from "./ProfileQuestionCard";
import type { ProfileData, ProfileTabId } from "./types";
import { useReputationStore } from "@/store/use-reputation-store";
import { cn } from "@/lib/utils";

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

type ProfileTabsProps = {
  data: ProfileData;
};

const tabOptions: { id: ProfileTabId; label: string; fileLabel: string; icon: typeof User }[] = [
  { id: "overview", label: "Overview", fileLabel: "overview.tsx", icon: User },
  { id: "questions", label: "Questions", fileLabel: "questions.ts", icon: Question },
  { id: "saved", label: "Saved", fileLabel: "saved.ts", icon: BookmarkSimple },
  { id: "events", label: "Events", fileLabel: "events.json", icon: CalendarBlank },
];

export function ProfileTabs({ data }: ProfileTabsProps) {
  const [activeTab, setActiveTab] = useState<ProfileTabId>("overview");
  const hasHydrated = useReputationStore((state) => state.hasHydrated);
  useReputationStore((state) => state.userStates[data.userId]);

  useEffect(() => {
    useReputationStore.persist.rehydrate();
  }, []);

  const earnedBadges = hasHydrated
    ? useReputationStore.getState().getUserBadges(data.userId)
    : [];

  const currentSkills = data.user.topics?.length
    ? data.user.topics
    : ["Spring Boot", "Next.js", "PostgreSQL", "JavaScript", "React"];

  return (
    <div className="w-full space-y-6">
      {/* Task 1 & 3: IDE Editor Tab Bar */}
      <div className="border-b border-slate-200">
        <nav className="flex space-x-2 overflow-x-auto scrollbar-hide px-2">
          {tabOptions.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;

            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "flex items-center gap-2 rounded-t-xl px-4 py-2.5 text-xs font-mono font-medium transition-all duration-150 ease-in-out active:scale-[0.98] cursor-pointer whitespace-nowrap border-b-2",
                  isActive
                    ? "border-[#0B3F8C] bg-white text-[#082B63] font-bold shadow-2xs"
                    : "border-transparent text-slate-500 hover:text-slate-900 hover:bg-slate-100/60",
                  jetbrainsMono.className,
                )}
              >
                <Icon size={14} className={isActive ? "text-[#0B3F8C]" : "text-slate-400"} />
                <span>{tab.fileLabel}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Task 3: Split-Pane Content Area */}
      <div className="pt-2 animate-in fade-in duration-200">
        {activeTab === "overview" && (
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
            {/* Left Pane (Main Activity Feed) */}
            <div className="min-w-0 space-y-8">
              <div>
                <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
                  <h2 className="text-base font-bold text-[#082B63]">Recent Activity</h2>
                  <span className={cn("text-xs font-mono text-slate-400", jetbrainsMono.className)}>
                    {data.activities.length} logs
                  </span>
                </div>
                <div className="divide-y divide-slate-100">
                  {data.activities.map((activity) => (
                    <div
                      key={activity.title}
                      className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 py-3.5 transition-colors hover:bg-slate-50/50 rounded-lg px-2"
                    >
                      <div className="space-y-1">
                        <p className="text-sm font-semibold text-[#082B63]">{activity.title}</p>
                        <p className="text-xs text-slate-600 leading-relaxed">
                          {activity.description}
                        </p>
                      </div>
                      <span className={cn("text-xs font-mono text-slate-400 shrink-0", jetbrainsMono.className)}>
                        {activity.time}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recent Questions Preview */}
              {data.questions.length > 0 && (
                <div>
                  <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
                    <h2 className="text-base font-bold text-[#082B63]">Recent Questions</h2>
                    <span className={cn("text-xs font-mono text-slate-400", jetbrainsMono.className)}>
                      {data.questions.length} total
                    </span>
                  </div>
                  <div className="divide-y divide-slate-100">
                    {data.questions.slice(0, 3).map((question) => (
                      <ProfileQuestionCard key={question.title} question={question} />
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Right Pane (Sidebar Metadata Drawer) */}
            <aside className="min-w-0 space-y-6">
              {/* Earned Badges Drawer */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-3">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                  <h3 className="text-sm font-bold text-[#082B63]">Earned Badges</h3>
                  <span className={cn("text-xs font-mono font-bold text-slate-500", jetbrainsMono.className)}>
                    {earnedBadges.length}
                  </span>
                </div>
                {earnedBadges.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {earnedBadges.map((earned) => {
                      const badge = earned.badge;
                      if (!badge) return null;

                      return (
                        <Badge
                          key={earned.badgeId}
                          variant="outline"
                          className="border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-normal text-slate-700"
                        >
                          <Trophy className="w-3 h-3 mr-1 text-amber-500 shrink-0" />
                          <span>{badge.name}</span>
                        </Badge>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-xs text-slate-400">No badges earned yet.</p>
                )}
              </div>

              {/* Skills & Focus Code Pills */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-3">
                <h3 className="text-sm font-bold text-[#082B63] border-b border-slate-100 pb-2.5">
                  Skills &amp; Focus
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {currentSkills.map((tag) => (
                    <span
                      key={tag}
                      className={cn(
                        "rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-mono text-slate-800",
                        jetbrainsMono.className,
                      )}
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </aside>
          </div>
        )}

        {activeTab === "questions" && (
          <div className="divide-y divide-slate-100">
            {data.questions.map((question) => (
              <ProfileQuestionCard key={question.title} question={question} />
            ))}
          </div>
        )}

        {activeTab === "saved" && (
          <div className="divide-y divide-slate-100">
            {data.savedQuestions.map((question) => (
              <ProfileQuestionCard
                key={question.title}
                question={question}
                mode="saved"
              />
            ))}
          </div>
        )}

        {activeTab === "events" && (
          <div className="grid gap-4 sm:grid-cols-2">
            {data.registeredEvents.map((event) => (
              <ProfileEventCard key={event.title} event={event} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
