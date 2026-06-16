import Link from "next/link";
import {
  ArrowUp,
  BookmarkSimple,
  ChatCircleDots,
  Eye,
  SealCheck,
} from "@phosphor-icons/react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { ProfileQuestion } from "./types";

type ProfileQuestionCardProps = {
  question: ProfileQuestion;
  mode?: "questions" | "saved";
};

const statusStyles: Record<NonNullable<ProfileQuestion["status"]>, string> = {
  Open: "bg-[#0B3F8C]/8 text-[#0B3F8C]",
  Answered: "bg-[#F5A24A]/18 text-[#9A4F08]",
  "Instructor Verified": "bg-[#E8F7EE] text-[#177245]",
};

export function ProfileQuestionCard({
  question,
  mode = "questions",
}: ProfileQuestionCardProps) {
  return (
    <Card className="rounded-2xl border border-[#E9EEF5] bg-white py-0 shadow-sm ring-0 transition duration-200 hover:-translate-y-0.5 hover:shadow-lg">
      <CardContent className="space-y-4 px-5 py-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              {mode === "saved" ? (
                <Badge className="rounded-full bg-[#F8FAFC] px-3 py-1 text-[#0B3F8C]" variant="secondary">
                  <BookmarkSimple size={12} weight="fill" />
                  Saved
                </Badge>
              ) : null}
              {question.status ? (
                <Badge
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[question.status]}`}
                >
                  {question.status === "Instructor Verified" ? (
                    <SealCheck size={12} weight="fill" />
                  ) : null}
                  {question.status}
                </Badge>
              ) : null}
            </div>

            <div className="space-y-2">
              <h3 className="text-lg font-semibold text-[#082B63]">{question.title}</h3>
              {question.description ? (
                <p className="text-sm leading-6 text-[#1F2937]/72">{question.description}</p>
              ) : null}
            </div>

            <div className="flex flex-wrap gap-2">
              {question.tags.map((tag) => (
                <Badge
                  key={tag}
                  variant="outline"
                  className="rounded-full border-[#D7E6FB] bg-[#EAF3FF] px-3 py-1 text-xs font-semibold text-[#0B3F8C]"
                >
                  {tag}
                </Badge>
              ))}
            </div>
          </div>

          {mode === "saved" ? (
            <Button
              asChild
              variant="outline"
              className="h-10 rounded-xl border-[#E9EEF5] px-4 text-[#082B63] hover:bg-[#E9EEF5]/60"
            >
              <Link href="/questions">View</Link>
            </Button>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-4 border-t border-[#E9EEF5] pt-4 text-sm text-[#1F2937]/65">
          {mode === "saved" && question.savedDate ? (
            <span className="font-medium text-[#0B3F8C]/72">Saved on {question.savedDate}</span>
          ) : null}
          <span className="inline-flex items-center gap-1.5">
            <ChatCircleDots size={16} />
            {question.answers} Answers
          </span>
          {typeof question.upvotes === "number" ? (
            <span className="inline-flex items-center gap-1.5">
              <ArrowUp size={16} />
              {question.upvotes} Upvotes
            </span>
          ) : null}
          {typeof question.views === "number" ? (
            <span className="inline-flex items-center gap-1.5">
              <Eye size={16} />
              {question.views} Views
            </span>
          ) : null}
        </div>
      </CardContent>
    </Card>
  );
}
