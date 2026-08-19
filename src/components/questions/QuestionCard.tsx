"use client";

import Link from "next/link";
import {
  ArrowUp,
  BookmarkSimple,
  ChatCircleDots,
  Eye,
  SealCheck,
} from "@phosphor-icons/react";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { UserAvatar } from "@/components/users/UserAvatar";
import type { MockQuestion } from "@/lib/mock-questions";
import { getMockUserByFullName } from "@/lib/mock-users";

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
    <Card className="group flex flex-col gap-3 rounded-none border-x-0 border-t-0 border-b border-border bg-transparent p-4 shadow-none transition-colors hover:bg-muted/25">
      {/* Top Row: Avatar, Name, Role, Timestamp & Save button */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          {authorHref ? (
            <Link href={authorHref} className="flex items-center gap-2 hover:opacity-90">
              <UserAvatar
                name={question.authorName}
                imageUrl={question.authorAvatarUrl}
                size="sm"
                className="h-6 w-6"
                fallbackClassName="text-[10px] font-bold"
              />
              <span className="font-semibold text-foreground hover:text-primary">
                {question.authorName}
              </span>
            </Link>
          ) : (
            <div className="flex items-center gap-2">
              <UserAvatar
                name={question.authorName}
                imageUrl={question.authorAvatarUrl}
                size="sm"
                className="h-6 w-6"
                fallbackClassName="text-[10px] font-bold"
              />
              <span className="font-semibold text-foreground">
                {question.authorName}
              </span>
            </div>
          )}

          <span>•</span>
          <span>{question.createdAt}</span>

          {question.status === "Instructor Verified" || question.status === "Accepted Answer" ? (
            <>
              <span>•</span>
              <span className="inline-flex items-center gap-1 font-medium text-primary">
                <SealCheck size={13} weight="fill" />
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
          className="h-7 w-7 text-muted-foreground hover:text-foreground"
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
          <h3 className="text-base font-bold text-foreground leading-snug cursor-pointer transition hover:text-primary sm:text-lg">
            {question.title}
          </h3>
        </Link>
        <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
          {question.excerpt}
        </p>
      </div>

      {/* Tags: 2-3 small flat badges */}
      <div className="flex flex-wrap items-center gap-1.5 pt-1">
        {question.tags.slice(0, 3).map((tag) => (
          <Badge
            key={tag}
            variant="secondary"
            className="h-5 px-2 text-[11px] font-normal bg-muted/50 text-muted-foreground hover:bg-muted"
          >
            {tag}
          </Badge>
        ))}
      </div>

      {/* Bottom Action Bar: Ghost stats row & Instructor Quick Actions */}
      <div className="flex items-center justify-between pt-1">
        <div className="flex items-center gap-4 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1 hover:text-foreground">
            <ArrowUp size={15} />
            {question.upvotesCount}
          </span>
          <span className="inline-flex items-center gap-1 hover:text-foreground">
            <ChatCircleDots size={15} />
            {question.answersCount}
          </span>
          <span className="inline-flex items-center gap-1">
            <Eye size={15} />
            {question.viewsCount}
          </span>
        </div>

        {isInstructor && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => onVerify?.(question.id)}
            className="text-primary hover:text-primary bg-primary/10 hover:bg-primary/15 border border-primary/20 h-7 px-2.5 text-xs font-medium"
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
