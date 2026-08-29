"use client";

import Link from "next/link";
import { JetBrains_Mono } from "next/font/google";
import {
  ArrowUp,
  BookmarkSimple,
  ChatCircleDots,
  Eye,
  SealCheck,
} from "@phosphor-icons/react";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { UserAvatar } from "@/components/users/UserAvatar";
import type { MockQuestion } from "@/lib/mock-questions";
import { getMockUserByFullName } from "@/lib/mock-users";
import { cn } from "@/lib/utils";

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

type QuestionCardProps = {
  question: MockQuestion;
  onToggleSaved: (id: string) => void;
  isInstructor?: boolean;
  onVerify?: (id: string) => void;
  isVerified?: boolean;
};

export function QuestionCard({
  question,
  onToggleSaved,
  isInstructor = false,
  onVerify,
  isVerified = false,
}: QuestionCardProps) {
  const authorUser = getMockUserByFullName(question.authorName);
  const authorHref = authorUser ? `/users/${authorUser.username}` : null;

  return (
    <Card className="group flex flex-col gap-3.5 border border-slate-200/80 bg-white hover:border-blue-300 transition-colors duration-150 rounded-xl p-5 mb-4 shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
      {/* Top Row: Avatar, Name, Role, Timestamp & Save button */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs text-slate-500">
          {authorHref ? (
            <Link href={authorHref} className="flex items-center gap-2 hover:opacity-90">
              <UserAvatar
                name={question.authorName}
                imageUrl={question.authorAvatarUrl}
                size="sm"
                className="h-6 w-6 ring-1 ring-slate-200"
                fallbackClassName="text-[10px] font-bold"
              />
              <span className="font-semibold text-slate-800 hover:text-blue-600 transition-colors">
                {question.authorName}
              </span>
            </Link>
          ) : (
            <div className="flex items-center gap-2">
              <UserAvatar
                name={question.authorName}
                imageUrl={question.authorAvatarUrl}
                size="sm"
                className="h-6 w-6 ring-1 ring-slate-200"
                fallbackClassName="text-[10px] font-bold"
              />
              <span className="font-semibold text-slate-800">
                {question.authorName}
              </span>
            </div>
          )}

          <span className="text-slate-300">•</span>
          <span className={cn("font-mono text-xs text-slate-500", jetbrainsMono.className)}>
            {question.createdAt}
          </span>

          {question.status === "Instructor Verified" || question.status === "Accepted Answer" ? (
            <>
              <span className="text-slate-300">•</span>
              <span className={cn("inline-flex items-center gap-1 font-mono text-xs font-medium text-blue-600", jetbrainsMono.className)}>
                <SealCheck size={14} weight="fill" />
                Verified
              </span>
            </>
          ) : null}
        </div>

        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => onToggleSaved(question.id)}
          className="h-7 w-7 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
          aria-label={question.isSaved ? "Remove bookmark" : "Save question"}
        >
          <BookmarkSimple
            size={16}
            weight={question.isSaved ? "fill" : "regular"}
            className={question.isSaved ? "text-orange-500" : ""}
          />
        </Button>
      </div>

      {/* Middle: Title & Excerpt */}
      <div>
        <Link href={`/questions/${question.id}`}>
          <h3 className="text-base font-bold text-[#082B63] leading-snug cursor-pointer transition-colors hover:text-blue-600 sm:text-lg">
            {question.title}
          </h3>
        </Link>
        <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-slate-600">
          {question.excerpt}
        </p>
      </div>

      {/* Tags: Inline code badges */}
      <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
        {question.tags.slice(0, 3).map((tag) => (
          <span
            key={tag}
            className={cn(
              "font-mono text-xs bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md border border-slate-200/60 transition-colors hover:bg-slate-200/70",
              jetbrainsMono.className,
            )}
          >
            {tag}
          </span>
        ))}
      </div>

      {/* Bottom Action Bar: Monospace stats row & Instructor Quick Actions */}
      <div className="flex items-center justify-between pt-1 border-t border-slate-100/80">
        <div className={cn("flex items-center gap-4 font-mono text-xs text-slate-500", jetbrainsMono.className)}>
          <span className="inline-flex items-center gap-1 hover:text-slate-800 transition-colors">
            <ArrowUp size={14} />
            {question.upvotesCount}
          </span>
          <span className="inline-flex items-center gap-1 hover:text-slate-800 transition-colors">
            <ChatCircleDots size={14} />
            {question.answersCount}
          </span>
          <span className="inline-flex items-center gap-1">
            <Eye size={14} />
            {question.viewsCount}
          </span>
        </div>

        {isInstructor && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => onVerify?.(question.id)}
            className="text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100/70 border border-blue-200/60 h-7 px-2.5 text-xs font-mono font-medium rounded-lg"
          >
            <CheckCircle2
              className="mr-1 h-3.5 w-3.5"
            />
            <span>{isVerified || question.status === "Instructor Verified" ? "Verified" : "Verify"}</span>
          </Button>
        )}
      </div>
    </Card>
  );
}
