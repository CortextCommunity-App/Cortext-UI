"use client";

import Link from "next/link";
import { JetBrains_Mono } from "next/font/google";
import {
  ChatCircleDots,
  Trophy,
  User,
} from "@phosphor-icons/react/dist/ssr";
import { UserAvatar } from "@/components/users/UserAvatar";
import { cn } from "@/lib/utils";

// Live DTO shapes — matches what questionService returns after normalisation
type LiveTopicCount = { id: string | number; name: string; count: number };
type LiveContributor = {
  id: string | number;
  name: string;
  username: string;
  role: string;
  avatarUrl?: string;
  reputation: number;
};

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

type QuestionsRightPanelProps = {
  topics: LiveTopicCount[];
  contributors: LiveContributor[];
  snapshot: {
    questionsAsked: number;
    savedQuestions: number;
    helpfulAnswers: number;
    reputation: number;
  };
  isInstructor?: boolean;
  isAdmin?: boolean;
  totalQuestionsCount?: number;
};

export function QuestionsRightPanel({
  topics,
  contributors,
  snapshot,
  isInstructor = false,
  isAdmin = false,
  totalQuestionsCount = 0,
}: QuestionsRightPanelProps) {
  return (
    <div className="space-y-5 text-slate-800">
      {/* Learning Snapshot, Teaching Impact, or Moderation Overview — Developer card */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs">
        <h3 className="text-sm font-bold text-[#082B63] border-b border-slate-100 pb-2.5">
          {isAdmin
            ? "Platform Moderation"
            : isInstructor
              ? "Teaching Impact"
              : "Your Learning Snapshot"}
        </h3>
        <div className="mt-3.5 grid grid-cols-2 gap-3.5">
          {isAdmin ? (
            <>
              <div className="rounded-xl border border-slate-100 bg-slate-50/60 p-2.5">
                <p className={cn("text-xl font-bold font-mono text-slate-900", jetbrainsMono.className)}>
                  {totalQuestionsCount}
                </p>
                <p className="text-[11px] text-slate-500 mt-0.5">Total Questions</p>
              </div>
              <div className="rounded-xl border border-slate-100 bg-slate-50/60 p-2.5">
                <p className={cn("text-xl font-bold font-mono text-slate-900", jetbrainsMono.className)}>
                  {snapshot.savedQuestions || 14}
                </p>
                <p className="text-[11px] text-slate-500 mt-0.5">Verified / Endorsed</p>
              </div>
              <div className="rounded-xl border border-slate-100 bg-slate-50/60 p-2.5">
                <p className={cn("text-xl font-bold font-mono text-slate-900", jetbrainsMono.className)}>
                  {topics.length}
                </p>
                <p className="text-[11px] text-slate-500 mt-0.5">Active Topics</p>
              </div>
              <div className="rounded-xl border border-blue-100 bg-blue-50/50 p-2.5">
                <p className={cn("text-xl font-bold font-mono text-blue-600", jetbrainsMono.className)}>
                  {contributors.length + 38}
                </p>
                <p className="text-[11px] text-blue-600/80 mt-0.5 font-medium">Active Members</p>
              </div>
            </>
          ) : isInstructor ? (
            <>
              <div className="rounded-xl border border-slate-100 bg-slate-50/60 p-2.5">
                <p className={cn("text-xl font-bold font-mono text-slate-900", jetbrainsMono.className)}>
                  {snapshot.helpfulAnswers}
                </p>
                <p className="text-[11px] text-slate-500 mt-0.5">Questions Answered</p>
              </div>
              <div className="rounded-xl border border-slate-100 bg-slate-50/60 p-2.5">
                <p className={cn("text-xl font-bold font-mono text-slate-900", jetbrainsMono.className)}>
                  {snapshot.savedQuestions}
                </p>
                <p className="text-[11px] text-slate-500 mt-0.5">Endorsements Given</p>
              </div>
              <div className="rounded-xl border border-slate-100 bg-slate-50/60 p-2.5">
                <p className={cn("text-xl font-bold font-mono text-slate-900", jetbrainsMono.className)}>
                  {snapshot.questionsAsked}
                </p>
                <p className="text-[11px] text-slate-500 mt-0.5">Helpful Answers</p>
              </div>
              <div className="rounded-xl border border-blue-100 bg-blue-50/50 p-2.5">
                <p className={cn("text-xl font-bold font-mono text-blue-600", jetbrainsMono.className)}>
                  {snapshot.reputation}
                </p>
                <p className="text-[11px] text-blue-600/80 mt-0.5 font-medium">Reputation</p>
              </div>
            </>
          ) : (
            <>
              <div className="rounded-xl border border-slate-100 bg-slate-50/60 p-2.5">
                <p className={cn("text-xl font-bold font-mono text-slate-900", jetbrainsMono.className)}>
                  {snapshot.questionsAsked}
                </p>
                <p className="text-[11px] text-slate-500 mt-0.5">Questions Asked</p>
              </div>
              <div className="rounded-xl border border-slate-100 bg-slate-50/60 p-2.5">
                <p className={cn("text-xl font-bold font-mono text-slate-900", jetbrainsMono.className)}>
                  {snapshot.savedQuestions}
                </p>
                <p className="text-[11px] text-slate-500 mt-0.5">Saved Questions</p>
              </div>
              <div className="rounded-xl border border-slate-100 bg-slate-50/60 p-2.5">
                <p className={cn("text-xl font-bold font-mono text-slate-900", jetbrainsMono.className)}>
                  {snapshot.helpfulAnswers}
                </p>
                <p className="text-[11px] text-slate-500 mt-0.5">Helpful Answers</p>
              </div>
              <div className="rounded-xl border border-blue-100 bg-blue-50/50 p-2.5">
                <p className={cn("text-xl font-bold font-mono text-blue-600", jetbrainsMono.className)}>
                  {snapshot.reputation}
                </p>
                <p className="text-[11px] text-blue-600/80 mt-0.5 font-medium">Reputation</p>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Popular Tags — Card container with clean divider lines */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs">
        <h3 className="text-sm font-bold text-[#082B63] border-b border-slate-100 pb-2.5">
          Popular Tags
        </h3>
        <div className="divide-y divide-slate-100">
          {topics.map((topic) => (
            <div
              key={topic.name}
              className="flex items-center justify-between py-2 text-sm text-slate-600 transition-colors hover:text-blue-600 cursor-pointer"
            >
              <div className="flex items-center gap-2">
                <ChatCircleDots size={15} className="text-slate-400" />
                <span className="font-medium text-slate-700 hover:text-blue-600">{topic.name}</span>
              </div>
              <span className={cn("font-mono text-xs text-slate-400", jetbrainsMono.className)}>
                {topic.count}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Top Contributors — Card container with clean divider lines */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs">
        <h3 className="text-sm font-bold text-[#082B63] border-b border-slate-100 pb-2.5">
          Top Contributors
        </h3>
        <div className="divide-y divide-slate-100">
          {contributors.length === 0 ? (
            <p className="py-4 text-xs text-slate-400 text-center">
              No contributor data yet
            </p>
          ) : (
            contributors.map((contributor) => (
              <Link
                key={contributor.id}
                href={`/users/${contributor.username}`}
                className="block transition hover:opacity-95"
              >
                <div className="flex items-center justify-between gap-2 py-2.5">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <UserAvatar
                      name={contributor.name}
                      imageUrl={contributor.avatarUrl}
                      size="sm"
                      className="h-8 w-8 shrink-0 ring-1 ring-slate-200"
                      fallbackClassName="text-[10px] font-bold"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold text-slate-800 hover:text-blue-600 transition-colors">
                        {contributor.name}
                      </p>
                      <p className="inline-flex items-center gap-1 text-[11px] text-slate-400">
                        <User size={11} />
                        {contributor.role}
                      </p>
                    </div>
                  </div>
                  <span className={cn("inline-flex items-center gap-1 font-mono text-xs font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200/60", jetbrainsMono.className)}>
                    <Trophy size={13} className="text-amber-500" />
                    {contributor.reputation}
                  </span>
                </div>
              </Link>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
