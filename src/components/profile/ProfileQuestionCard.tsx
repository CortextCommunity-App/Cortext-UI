import Link from "next/link";
import {
  ArrowUp,
  BookmarkSimple,
  ChatCircleDots,
  Eye,
  SealCheck,
} from "@phosphor-icons/react";
import { Badge } from "@/components/ui/badge";
import type { ProfileQuestion } from "./types";

type ProfileQuestionCardProps = {
  question: ProfileQuestion;
  mode?: "questions" | "saved";
};

export function ProfileQuestionCard({
  question,
  mode = "questions",
}: ProfileQuestionCardProps) {
  return (
    <div className="py-4 space-y-3 transition-colors hover:bg-muted/20 px-2 rounded-lg">
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          {mode === "saved" ? (
            <Badge variant="secondary" className="px-2 py-0.5 text-xs font-normal">
              <BookmarkSimple size={12} weight="fill" className="mr-1 text-orange-500" />
              Saved
            </Badge>
          ) : null}
          {question.status ? (
            <Badge
              variant="outline"
              className="px-2 py-0.5 text-xs font-normal border-border"
            >
              {question.status === "Instructor Verified" ? (
                <SealCheck size={12} weight="fill" className="mr-1 text-primary" />
              ) : null}
              {question.status}
            </Badge>
          ) : null}
        </div>

        <div>
          <Link href={question.id ? `/questions/${question.id}` : "/questions"}>
            <h3 className="text-base font-bold text-[#082B63] leading-snug cursor-pointer transition hover:text-blue-600">
              {question.title}
            </h3>
          </Link>
          {question.description ? (
            <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
              {question.description}
            </p>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          {question.tags.map((tag) => (
            <Badge
              key={tag}
              variant="secondary"
              className="h-5 px-2 text-[11px] font-normal bg-muted/50 text-muted-foreground hover:bg-muted"
            >
              {tag}
            </Badge>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground pt-1">
        {mode === "saved" && question.savedDate ? (
          <span className="font-medium text-foreground/80">Saved on {question.savedDate}</span>
        ) : null}
        <span className="inline-flex items-center gap-1">
          <ChatCircleDots size={15} />
          {question.answers}
        </span>
        {typeof question.upvotes === "number" ? (
          <span className="inline-flex items-center gap-1">
            <ArrowUp size={15} />
            {question.upvotes}
          </span>
        ) : null}
        {typeof question.views === "number" ? (
          <span className="inline-flex items-center gap-1">
            <Eye size={15} />
            {question.views}
          </span>
        ) : null}
      </div>
    </div>
  );
}
