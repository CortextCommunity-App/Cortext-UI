"use client";

import Link from "next/link";
import {
  ChartBar,
  ChatCircleDots,
  CheckCircle,
  Lightbulb,
  Tag,
  Trophy,
  User,
} from "@phosphor-icons/react/dist/ssr";
import { UserAvatar } from "@/components/users/UserAvatar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { Contributor, TopicCount } from "@/lib/mock-questions";
import { getMockUserByFullName } from "@/lib/mock-users";

type QuestionsRightPanelProps = {
  topics: TopicCount[];
  contributors: Contributor[];
  tips: string[];
  snapshot: {
    questionsAsked: number;
    savedQuestions: number;
    helpfulAnswers: number;
    reputation: number;
  };
};

export function QuestionsRightPanel({
  topics,
  contributors,
  tips,
  snapshot,
}: QuestionsRightPanelProps) {
  return (
    <div className="space-y-5">
      <Card className="overflow-hidden rounded-2xl border border-[#E9EEF5] bg-white py-0 shadow-sm ring-0 transition-all duration-200 ease-out motion-reduce:transition-none">
        <div className="h-1.5 bg-[#0B3F8C]" />
        <CardHeader className="px-5 py-5">
          <CardTitle className="flex items-center gap-2 text-lg font-semibold text-[#082B63]">
            <ChartBar size={18} className="text-[#1E73BE]" />
            Your Learning Snapshot
          </CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-2 gap-3 px-5 pb-5 pt-0">
          {[
            { label: "Questions Asked", value: snapshot.questionsAsked, accent: "#0B3F8C" },
            { label: "Saved Questions", value: snapshot.savedQuestions, accent: "#1E73BE" },
            { label: "Helpful Answers", value: snapshot.helpfulAnswers, accent: "#F58220" },
            { label: "Reputation", value: snapshot.reputation, accent: "#6FA8DC" },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-xl border border-[#E9EEF5] bg-[#F8FAFC] px-4 py-3"
            >
              <div
                className="mb-3 h-1.5 w-10 rounded-full"
                style={{ backgroundColor: item.accent }}
              />
              <p className="text-2xl font-semibold text-[#082B63]">{item.value}</p>
              <p className="mt-1 text-xs font-medium text-[#1F2937]/62">{item.label}</p>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card className="overflow-hidden rounded-2xl border border-[#E9EEF5] bg-white py-0 shadow-sm ring-0 transition-all duration-200 ease-out motion-reduce:transition-none">
        <div className="h-1.5 bg-[#1E73BE]" />
        <CardHeader className="px-5 py-5">
          <CardTitle className="flex items-center gap-2 text-lg font-semibold text-[#082B63]">
            <Tag size={18} className="text-[#1E73BE]" />
            Popular Tags
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 px-5 py-5">
          {topics.map((topic) => (
            <div
              key={topic.name}
              className="flex items-center justify-between rounded-xl border border-[#E9EEF5] bg-[#F8FAFC] px-4 py-3 transition hover:bg-[#EEF5FF]"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EAF2FF] text-[#0B3F8C] shadow-sm">
                  <ChatCircleDots size={18} />
                </div>
                <div>
                  <p className="font-semibold text-[#082B63]">{topic.name}</p>
                  <p className="text-xs text-[#1F2937]/60">Community topic</p>
                </div>
              </div>
              <span className="text-sm font-semibold text-[#1E73BE]">{topic.count}</span>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card className="overflow-hidden rounded-2xl border border-[#E9EEF5] bg-white py-0 shadow-sm ring-0 transition-all duration-200 ease-out motion-reduce:transition-none">
        <div className="h-1.5 bg-[#0B3F8C]" />
        <CardHeader className="px-5 py-5">
          <CardTitle className="flex items-center gap-2 text-lg font-semibold text-[#082B63]">
            <Trophy size={18} className="text-[#F58220]" />
            Top Contributors
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 px-5 py-5">
          {contributors.map((contributor) => (
            <div
              key={contributor.id}
              className="flex items-center gap-3 rounded-xl border border-[#E9EEF5] bg-white px-4 py-3 transition hover:bg-[#F8FAFC]"
            >
              {(() => {
                const contributorUser = getMockUserByFullName(contributor.name);
                const contributorContent = (
                  <>
                    <UserAvatar
                      name={contributor.name}
                      imageUrl={contributor.avatarUrl}
                      size="md"
                      className="h-11 w-11"
                      fallbackClassName="text-xs font-bold"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold text-[#082B63]">{contributor.name}</p>
                      <p className="inline-flex items-center gap-1 text-xs text-[#1F2937]/60">
                        <User size={12} />
                        {contributor.role}
                      </p>
                    </div>
                  </>
                );

                if (contributorUser) {
                  return (
                    <Link
                      href={`/users/${contributorUser.username}`}
                      className="flex min-w-0 flex-1 items-center gap-3"
                    >
                      {contributorContent}
                    </Link>
                  );
                }

                return contributorContent;
              })()}
              <div className="rounded-xl bg-[#FFF9F2] px-3 py-2 text-right">
                <p className="inline-flex items-center gap-1 text-sm font-semibold text-[#F58220]">
                  <Trophy size={14} />
                  {contributor.reputation}
                </p>
                <p className="text-[11px] text-[#1F2937]/55">reputation</p>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card className="overflow-hidden rounded-2xl border border-[#E9EEF5] bg-white py-0 shadow-sm ring-0 transition-all duration-200 ease-out motion-reduce:transition-none">
        <div className="h-1.5 bg-[#F58220]" />
        <CardHeader className="px-5 py-5">
          <CardTitle className="flex items-center gap-2 text-lg font-semibold text-[#082B63]">
            <Lightbulb size={18} className="text-[#F58220]" />
            Community Tips
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 px-5 py-5">
          {tips.map((tip) => (
            <div
              key={tip}
              className="flex items-start gap-3 rounded-xl border border-[#E9EEF5] bg-[#FFF9F2] px-4 py-3"
            >
              <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#F58220]/10 text-[#F58220]">
                <CheckCircle size={16} weight="fill" />
              </div>
              <p className="text-sm font-medium leading-6 text-[#1F2937]/78">{tip}</p>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
