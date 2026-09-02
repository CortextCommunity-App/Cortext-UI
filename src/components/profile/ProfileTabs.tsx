"use client";

import { useState } from "react";
import Link from "next/link";
import useSWR from "swr";
import { JetBrains_Mono } from "next/font/google";
import {
  BookmarkSimple,
  CalendarBlank,
  Question,
  User,
  SpinnerGap,
  Sparkle,
} from "@phosphor-icons/react";
import { Trophy } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ProfileEventCard } from "./ProfileEventCard";
import { ProfileQuestionCard } from "./ProfileQuestionCard";
import type { ProfileData, ProfileEvent, ProfileQuestion, ProfileTabId } from "./types";
import { eventService } from "@/services/event.service";
import { questionService } from "@/services/question.service";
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
  const earnedBadges: Array<{ badgeId: string; badge?: { name: string } }> = [];

  const currentSkills = data.user.topics ?? [];

  // 1. Fetch user event registrations via SWR
  const { data: userEvents = [], isLoading: eventsLoading } = useSWR<ProfileEvent[]>(
    activeTab === "events" || activeTab === "overview" ? "/api/v1/events/my-registrations" : null,
    async () => {
      try {
        const res = await eventService.getMyRegistrations();
        const list: any[] = Array.isArray(res)
          ? res
          : Array.isArray((res as any)?.content)
          ? (res as any).content
          : Array.isArray((res as any)?.data)
          ? (res as any).data
          : Array.isArray((res as any)?.payload)
          ? (res as any).payload
          : [];

        return list.map((item: any) => ({
          id: String(item.id || ""),
          title: item.title || "Untitled Event",
          date: item.startDatetime
            ? new Date(item.startDatetime).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
              })
            : item.startDate || "Upcoming",
          type: item.eventType || item.type || "Workshop",
          status: item.status || "Upcoming",
          location: item.location || "Phnom Penh",
          organizer: item.organizerName || item.organizer?.name || "Cortex Community",
          ticketCode: item.ticketCode || undefined,
          checkedIn: Boolean(item.checkedIn),
          coverImageUrl: item.coverImageUrl || item.bannerUrl,
        }));
      } catch {
        return [];
      }
    },
    { revalidateOnFocus: true }
  );

  // 2. Fetch user questions via SWR
  const { data: userQuestions = [], isLoading: questionsLoading } = useSWR<ProfileQuestion[]>(
    activeTab === "questions" || activeTab === "overview" ? "/api/v1/questions/my" : null,
    async () => {
      try {
        const res = await questionService.getQuestions({ size: 50 });
        const list: any[] = Array.isArray(res)
          ? res
          : Array.isArray((res as any)?.content)
          ? (res as any).content
          : Array.isArray((res as any)?.data)
          ? (res as any).data
          : Array.isArray((res as any)?.payload)
          ? (res as any).payload
          : [];

        const filtered = list.filter(
          (q: any) =>
            Boolean(q.isMine) ||
            (data.user.username && q.author?.username?.toLowerCase() === data.user.username.toLowerCase()) ||
            (data.userId && String(q.author?.id) === String(data.userId))
        );
        const sourceList = filtered.length > 0 ? filtered : list.slice(0, 5);
        return sourceList.map((q: any) => ({
          id: String(q.id || ""),
          title: q.title || "Untitled Question",
          description: q.excerpt || q.content || "",
          tags: (q.tags || []).map((t: any) => (typeof t === "string" ? t : t.name || "")).filter(Boolean),
          answers: q.answerCount ?? q.answersCount ?? 0,
          upvotes: q.voteCount ?? q.upvotesCount ?? 0,
          views: q.viewCount ?? q.viewsCount ?? 0,
          status: q.status || "Open",
        }));
      } catch {
        return [];
      }
    },
    { revalidateOnFocus: true }
  );

  // 3. Fetch bookmarked / saved questions via SWR
  const { data: savedQuestions = [], isLoading: savedLoading } = useSWR<ProfileQuestion[]>(
    activeTab === "saved" || activeTab === "overview" ? "/api/v1/bookmarks/me" : null,
    async () => {
      try {
        const list = await questionService.getBookmarks();
        return list.map((b: any) => ({
          id: String(b.id || ""),
          title: b.title || "Saved Question",
          description: b.excerpt || b.content || "",
          tags: (b.tags || []).map((t: any) => (typeof t === "string" ? t : t.name || "")).filter(Boolean),
          answers: b.answerCount ?? b.answersCount ?? 0,
          upvotes: b.voteCount ?? b.upvotesCount ?? 0,
          views: b.viewCount ?? b.viewsCount ?? 0,
          status: b.status || "Open",
          savedDate: b.bookmarkedAt ? new Date(b.bookmarkedAt).toLocaleDateString() : "Recently",
        }));
      } catch {
        return [];
      }
    },
    { revalidateOnFocus: true }
  );

  const displayQuestions = userQuestions.length > 0 ? userQuestions : data.questions;
  const displaySaved = savedQuestions.length > 0 ? savedQuestions : data.savedQuestions;
  const displayEvents = userEvents.length > 0 ? userEvents : data.registeredEvents;

  return (
    <div className="w-full space-y-6">
      {/* IDE Editor Tab Bar */}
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

      {/* Split-Pane Content Area */}
      <div className="pt-2 animate-in fade-in duration-200">
        {/* ── overview.tsx ───────────────────────────────────── */}
        {activeTab === "overview" && (
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
            {/* Left Pane (Main Activity Feed & Quick Previews) */}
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

              {/* Registered Events Quick Preview */}
              {displayEvents.length > 0 && (
                <div>
                  <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
                    <h2 className="text-base font-bold text-[#082B63]">Registered Events</h2>
                    <span className={cn("text-xs font-mono text-slate-400", jetbrainsMono.className)}>
                      {displayEvents.length} registered
                    </span>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2 pt-3">
                    {displayEvents.slice(0, 2).map((event) => (
                      <ProfileEventCard key={event.id || event.title} event={event} compact />
                    ))}
                  </div>
                </div>
              )}

              {/* Recent Questions Preview */}
              {displayQuestions.length > 0 && (
                <div>
                  <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
                    <h2 className="text-base font-bold text-[#082B63]">Authored Questions</h2>
                    <span className={cn("text-xs font-mono text-slate-400", jetbrainsMono.className)}>
                      {displayQuestions.length} total
                    </span>
                  </div>
                  <div className="divide-y divide-slate-100">
                    {displayQuestions.slice(0, 3).map((question) => (
                      <ProfileQuestionCard key={question.id || question.title} question={question} />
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
                  <div className="flex items-center gap-2 text-xs text-slate-400 py-1">
                    <Sparkle size={15} className="text-amber-500/80" />
                    <span>Engage in technical discussions and events to unlock badges.</span>
                  </div>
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

        {/* ── questions.ts ───────────────────────────────────── */}
        {activeTab === "questions" && (
          <div>
            {questionsLoading ? (
              <div className="flex items-center justify-center p-12 text-slate-400 gap-2">
                <SpinnerGap className="h-5 w-5 animate-spin text-blue-600" />
                <span className={cn("text-xs font-mono", jetbrainsMono.className)}>Loading questions.ts...</span>
              </div>
            ) : displayQuestions.length > 0 ? (
              <div className="divide-y divide-slate-100">
                {displayQuestions.map((question) => (
                  <ProfileQuestionCard key={question.id || question.title} question={question} />
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/50 p-12 text-center">
                <p className={cn("text-xs font-mono text-slate-500 leading-relaxed", jetbrainsMono.className)}>
                  // No questions authored yet. Ask a technical question to collaborate with the community!
                </p>
                <Button asChild className="mt-4 h-9 rounded-xl bg-blue-600 text-white hover:bg-blue-700 text-xs font-semibold shadow-xs">
                  <Link href="/questions/ask">Ask a Question</Link>
                </Button>
              </div>
            )}
          </div>
        )}

        {/* ── saved.ts ───────────────────────────────────────── */}
        {activeTab === "saved" && (
          <div>
            {savedLoading ? (
              <div className="flex items-center justify-center p-12 text-slate-400 gap-2">
                <SpinnerGap className="h-5 w-5 animate-spin text-blue-600" />
                <span className={cn("text-xs font-mono", jetbrainsMono.className)}>Loading saved.ts...</span>
              </div>
            ) : displaySaved.length > 0 ? (
              <div className="divide-y divide-slate-100">
                {displaySaved.map((question) => (
                  <ProfileQuestionCard
                    key={question.id || question.title}
                    question={question}
                    mode="saved"
                  />
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/50 p-12 text-center">
                <p className={cn("text-xs font-mono text-slate-500 leading-relaxed", jetbrainsMono.className)}>
                  // No bookmarked questions found. Click the bookmark icon on any discussion to save it here.
                </p>
                <Button asChild variant="outline" className="mt-4 h-9 rounded-xl border-slate-200 text-xs font-semibold">
                  <Link href="/questions">Explore Discussions</Link>
                </Button>
              </div>
            )}
          </div>
        )}

        {/* ── events.json ────────────────────────────────────── */}
        {activeTab === "events" && (
          <div>
            {eventsLoading ? (
              <div className="flex items-center justify-center p-12 text-slate-400 gap-2">
                <SpinnerGap className="h-5 w-5 animate-spin text-blue-600" />
                <span className={cn("text-xs font-mono", jetbrainsMono.className)}>Loading events.json...</span>
              </div>
            ) : displayEvents.length > 0 ? (
              <div className="grid gap-4 sm:grid-cols-2">
                {displayEvents.map((event) => (
                  <ProfileEventCard key={event.id || event.title} event={event} />
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/50 p-12 text-center">
                <p className={cn("text-xs font-mono text-slate-500 leading-relaxed", jetbrainsMono.className)}>
                  // No registered events found. Check out the Events &amp; Hackathons tab to join!
                </p>
                <Button asChild className="mt-4 h-9 rounded-xl bg-[#0B3F8C] text-white hover:bg-blue-800 text-xs font-semibold shadow-xs">
                  <Link href="/events">Browse Events &amp; Hackathons</Link>
                </Button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
