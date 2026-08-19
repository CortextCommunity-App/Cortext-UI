"use client";

import { useEffect, useState } from "react";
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

type ProfileTabsProps = {
  data: ProfileData;
};

const tabOptions: { id: ProfileTabId; label: string; icon: typeof User }[] = [
  { id: "overview", label: "Overview", icon: User },
  { id: "questions", label: "Questions", icon: Question },
  { id: "saved", label: "Saved", icon: BookmarkSimple },
  { id: "events", label: "Events", icon: CalendarBlank },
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

  return (
    <div className="w-full space-y-6">
      {/* Underline-style Tabs Navigation */}
      <div className="border-b border-border">
        <nav className="flex space-x-6 overflow-x-auto scrollbar-hide px-4 sm:px-6">
          {tabOptions.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;

            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "flex items-center gap-2 border-b-2 py-3 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap",
                  isActive
                    ? "border-primary text-foreground font-semibold"
                    : "border-transparent text-muted-foreground hover:border-muted-foreground/40 hover:text-foreground",
                )}
              >
                <Icon size={16} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Tab Contents */}
      <div className="px-4 sm:px-6">
        {activeTab === "overview" && (
          <div className="space-y-6">
            {/* Earned Badges Section — Clean flat outline indicators */}
            {earnedBadges.length > 0 && (
              <div>
                <h2 className="text-base font-semibold text-foreground mb-2.5">Badges</h2>
                <div className="flex flex-wrap gap-2">
                  {earnedBadges.map((earned) => {
                    const badge = earned.badge;
                    if (!badge) return null;

                    return (
                      <Badge
                        key={earned.badgeId}
                        variant="outline"
                        className="text-muted-foreground border-border bg-muted/30 px-2.5 py-1 text-xs font-normal"
                      >
                        <Trophy className="w-3 h-3 mr-1 text-amber-500 shrink-0" />
                        <span>{badge.name}</span>
                      </Badge>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Recent Activity — Clean borderless vertical stack */}
            <div>
              <h2 className="text-base font-semibold text-foreground">Recent Activity</h2>
              <div className="mt-3 divide-y divide-border border-y border-border">
                {data.activities.map((activity) => (
                  <div
                    key={activity.title}
                    className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 py-3.5 hover:bg-muted/20 px-2 rounded-md transition-colors"
                  >
                    <div className="space-y-1">
                      <p className="text-sm font-semibold text-foreground">{activity.title}</p>
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        {activity.description}
                      </p>
                    </div>
                    <span className="text-xs text-muted-foreground/80 shrink-0">
                      {activity.time}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === "questions" && (
          <div className="divide-y divide-border">
            {data.questions.map((question) => (
              <ProfileQuestionCard key={question.title} question={question} />
            ))}
          </div>
        )}

        {activeTab === "saved" && (
          <div className="divide-y divide-border">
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
