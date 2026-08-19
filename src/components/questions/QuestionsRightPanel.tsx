"use client";

import Link from "next/link";
import {
  ChatCircleDots,
  Trophy,
  User,
} from "@phosphor-icons/react/dist/ssr";
import { UserAvatar } from "@/components/users/UserAvatar";
import { Separator } from "@/components/ui/separator";
import type { Contributor, TopicCount } from "@/lib/mock-questions";
import { getMockUserByFullName } from "@/lib/mock-users";

type QuestionsRightPanelProps = {
  topics: TopicCount[];
  contributors: Contributor[];
  snapshot: {
    questionsAsked: number;
    savedQuestions: number;
    helpfulAnswers: number;
    reputation: number;
  };
  isInstructor?: boolean;
};

export function QuestionsRightPanel({
  topics,
  contributors,
  snapshot,
  isInstructor = false,
}: QuestionsRightPanelProps) {
  return (
    <div className="space-y-6 text-foreground">
      {/* Learning Snapshot or Teaching Impact — 2x2 borderless grid */}
      <div>
        <h3 className="text-sm font-bold text-foreground">
          {isInstructor ? "Teaching Impact" : "Your Learning Snapshot"}
        </h3>
        <div className="mt-3 grid grid-cols-2 gap-4 rounded-xl bg-muted/30 p-3.5">
          {isInstructor ? (
            <>
              <div>
                <p className="text-2xl font-extrabold text-foreground">
                  {snapshot.helpfulAnswers}
                </p>
                <p className="text-xs text-muted-foreground">Questions Answered</p>
              </div>
              <div>
                <p className="text-2xl font-extrabold text-foreground">
                  {snapshot.savedQuestions}
                </p>
                <p className="text-xs text-muted-foreground">Endorsements Given</p>
              </div>
              <div>
                <p className="text-2xl font-extrabold text-foreground">
                  {snapshot.questionsAsked}
                </p>
                <p className="text-xs text-muted-foreground">Helpful Answers</p>
              </div>
              <div>
                <p className="text-2xl font-extrabold text-primary">
                  {snapshot.reputation}
                </p>
                <p className="text-xs text-muted-foreground">Reputation</p>
              </div>
            </>
          ) : (
            <>
              <div>
                <p className="text-2xl font-extrabold text-foreground">
                  {snapshot.questionsAsked}
                </p>
                <p className="text-xs text-muted-foreground">Questions Asked</p>
              </div>
              <div>
                <p className="text-2xl font-extrabold text-foreground">
                  {snapshot.savedQuestions}
                </p>
                <p className="text-xs text-muted-foreground">Saved Questions</p>
              </div>
              <div>
                <p className="text-2xl font-extrabold text-foreground">
                  {snapshot.helpfulAnswers}
                </p>
                <p className="text-xs text-muted-foreground">Helpful Answers</p>
              </div>
              <div>
                <p className="text-2xl font-extrabold text-primary">
                  {snapshot.reputation}
                </p>
                <p className="text-xs text-muted-foreground">Reputation</p>
              </div>
            </>
          )}
        </div>
      </div>

      <Separator />

      {/* Popular Tags — Flat vertical list with count on right edge */}
      <div>
        <h3 className="text-sm font-bold text-foreground">
          Popular Tags
        </h3>
        <div className="mt-3 space-y-1.5">
          {topics.map((topic) => (
            <div
              key={topic.name}
              className="flex items-center justify-between py-1 text-sm text-muted-foreground transition hover:text-foreground cursor-pointer"
            >
              <div className="flex items-center gap-2">
                <ChatCircleDots size={15} className="text-muted-foreground" />
                <span className="font-medium text-foreground">{topic.name}</span>
              </div>
              <span className="text-xs text-muted-foreground">{topic.count}</span>
            </div>
          ))}
        </div>
      </div>

      <Separator />

      {/* Top Contributors — Clean borderless list */}
      <div>
        <h3 className="text-sm font-bold text-foreground">
          Top Contributors
        </h3>
        <div className="mt-3 space-y-2.5">
          {contributors.map((contributor) => {
            const contributorUser = getMockUserByFullName(contributor.name);
            const content = (
              <div className="flex items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2.5">
                  <UserAvatar
                    name={contributor.name}
                    imageUrl={contributor.avatarUrl}
                    size="sm"
                    className="h-8 w-8 shrink-0"
                    fallbackClassName="text-[10px] font-bold"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-semibold text-foreground hover:text-primary">
                      {contributor.name}
                    </p>
                    <p className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                      <User size={11} />
                      {contributor.role}
                    </p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-orange-500">
                  <Trophy size={13} />
                  {contributor.reputation}
                </span>
              </div>
            );

            if (contributorUser) {
              return (
                <Link
                  key={contributor.id}
                  href={`/users/${contributorUser.username}`}
                  className="block transition hover:opacity-90"
                >
                  {content}
                </Link>
              );
            }

            return <div key={contributor.id}>{content}</div>;
          })}
        </div>
      </div>
    </div>
  );
}
