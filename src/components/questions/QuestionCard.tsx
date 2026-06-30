"use client";

import Link from "next/link";
import { ArrowUp, BookmarkSimple, ChatCircleDots, Clock, Eye, SealCheck, User } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { UserAvatar } from "@/components/users/UserAvatar";
import type { MockQuestion } from "@/lib/mock-questions";
import { getMockUserByFullName } from "@/lib/mock-users";

type QuestionCardProps = {
  question: MockQuestion;
  onToggleSaved: (id: string) => void;
};

function getStatusClasses(status: MockQuestion["status"]) {
  if (status === "Instructor Verified" || status === "Accepted Answer") {
    return "bg-[#0B3F8C] text-white";
  }

  if (status === "Answered") {
    return "bg-[#EAF2FF] text-[#082B63]";
  }

  return "bg-[#FFF4E8] text-[#F58220]";
}

function getStatusAccent(status: MockQuestion["status"]) {
  if (status === "Instructor Verified" || status === "Accepted Answer") {
    return "#0B3F8C";
  }

  if (status === "Answered") {
    return "#1E73BE";
  }

  return "#F58220";
}

export function QuestionCard({ question, onToggleSaved }: QuestionCardProps) {
  const authorUser = getMockUserByFullName(question.authorName);
  const authorHref = authorUser ? `/users/${authorUser.username}` : null;

  return (
    <Card className="group cursor-pointer overflow-hidden rounded-2xl border border-[#E9EEF5] bg-white py-0 shadow-sm ring-0 transition-all duration-200 ease-out hover:-translate-y-0.5 hover:border-[#D7E6FB] hover:shadow-md active:scale-[0.99] motion-reduce:transition-none motion-reduce:hover:transform-none">
      <div
        className="h-1.5"
        style={{ backgroundColor: getStatusAccent(question.status) }}
      />
      <CardContent className="px-5 py-5">
        <div className="flex flex-col gap-5">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 space-y-3">
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#1F2937]/55">
                <span className="inline-flex items-center rounded-xl bg-[#F8FAFC] px-3 py-1 text-[#082B63]">
                  {question.course}
                </span>
                <span className="inline-flex items-center rounded-xl bg-[#F8FAFC] px-3 py-1 text-[#082B63]">
                  {question.topic}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center rounded-xl px-3 py-1 text-xs font-semibold ${getStatusClasses(question.status)}`}
                >
                  {question.status === "Instructor Verified" || question.status === "Accepted Answer" ? (
                    <SealCheck size={14} weight="fill" className="mr-1.5" />
                  ) : null}
                  {question.status}
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-[#1F2937]/55">
                  <Clock size={13} />
                  {question.createdAt}
                </span>
              </div>

              <div>
                <h3 className="break-words text-lg font-semibold leading-snug text-[#082B63] transition group-hover:text-[#0B3F8C] sm:text-xl">
                  <Link
                    href={`/questions/${question.id}`}
                    className="inline-flex transition-transform duration-200 ease-out hover:translate-x-0.5 hover:underline motion-reduce:transition-none"
                  >
                    {question.title}
                  </Link>
                </h3>
                <p className="mt-2 text-sm leading-7 text-[#1F2937]/72">
                  {question.excerpt}
                </p>
              </div>
            </div>

            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={() => onToggleSaved(question.id)}
              className="h-10 w-10 shrink-0 rounded-xl border-[#E9EEF5] bg-white text-[#082B63] hover:border-[#F5A24A]/40 hover:bg-[#FFF8F0]"
              aria-label={question.isSaved ? "Remove bookmark" : "Save question"}
            >
              <BookmarkSimple
                size={18}
                weight={question.isSaved ? "fill" : "regular"}
                className={question.isSaved ? "text-[#F58220]" : ""}
              />
            </Button>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-sm text-[#1F2937]/68">
            {authorHref ? (
              <Link href={authorHref} className="transition hover:opacity-90">
                <UserAvatar
                  name={question.authorName}
                  imageUrl={question.authorAvatarUrl}
                  size="md"
                  className="h-11 w-11"
                  fallbackClassName="text-xs font-bold"
                />
              </Link>
            ) : (
              <UserAvatar
                name={question.authorName}
                imageUrl={question.authorAvatarUrl}
                size="md"
                className="h-11 w-11"
                fallbackClassName="text-xs font-bold"
              />
            )}
            <div className="flex flex-wrap items-center gap-2">
              {authorHref ? (
                <Link href={authorHref} className="font-semibold text-[#082B63] hover:text-[#0B3F8C] hover:underline">
                  {question.authorName}
                </Link>
              ) : (
                <span className="font-semibold text-[#082B63]">{question.authorName}</span>
              )}
              <span className="inline-flex items-center gap-1 text-[#1F2937]/60">
                <User size={13} />
                {question.authorRole}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {question.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-xl border border-[#E9EEF5] bg-[#F8FAFC] px-3 py-1.5 text-xs font-medium text-[#082B63] transition hover:bg-[#EEF5FF]"
              >
                {tag}
              </span>
            ))}
          </div>

          <div className="flex flex-col gap-3 border-t border-[#E9EEF5] pt-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-3 text-sm text-[#1F2937]/68">
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-[#F8FAFC] px-3 py-2">
                <ChatCircleDots size={16} className="text-[#1E73BE]" />
                {question.answersCount} answers
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-[#F8FAFC] px-3 py-2">
                <Eye size={16} className="text-[#1E73BE]" />
                {question.viewsCount} views
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-[#F8FAFC] px-3 py-2">
                <ArrowUp size={16} className="text-[#1E73BE]" />
                {question.upvotesCount} upvotes
              </span>
            </div>

            <Button
              asChild
              className="h-10 w-full rounded-xl border border-[#E9EEF5] bg-white px-4 text-[#082B63] hover:bg-[#EAF2FF] sm:w-auto"
            >
              <Link href={`/questions/${question.id}`}>View Discussion</Link>
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
