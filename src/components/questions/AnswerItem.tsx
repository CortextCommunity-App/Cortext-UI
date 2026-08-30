"use client";

import { useState } from "react";
import { JetBrains_Mono } from "next/font/google";
import { sileo } from "sileo";
import {
  ArrowUp,
  CheckCircle,
  NotePencil,
  SealCheck,
  Trash,
} from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { UserAvatar } from "@/components/users/UserAvatar";
import { MarkdownPreview } from "@/components/questions/MarkdownPreview";
import type { MockAnswer } from "@/lib/mock-questions";
import { questionService } from "@/services/question.service";
import { cn } from "@/lib/utils";

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

interface AnswerItemProps {
  answer: MockAnswer;
  questionAuthorId?: string | number;
  questionAuthorName?: string;
  currentUser: {
    id?: string | number;
    fullName?: string;
    username?: string;
    role?: string;
  } | null;
  onRefresh: () => void;
  onDeleteRequest: (answerId: string) => void;
}

export function AnswerItem({
  answer,
  questionAuthorId,
  questionAuthorName,
  currentUser,
  onRefresh,
  onDeleteRequest,
}: AnswerItemProps) {
  const [loading, setLoading] = useState(false);
  const [upvotes, setUpvotes] = useState(answer.upvotesCount);
  const [isUpvoted, setIsUpvoted] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(answer.content);
  const [editError, setEditError] = useState<string | null>(null);

  const currentRoleUpper = (currentUser?.role || "STUDENT").toUpperCase();
  const isInstructorOrAdmin = currentRoleUpper === "INSTRUCTOR" || currentRoleUpper === "ADMIN";

  // Check if current user is the question author by ID, username, or full name
  const isQuestionAuthor = Boolean(
    (currentUser?.id && questionAuthorId && String(currentUser.id) === String(questionAuthorId)) ||
    (currentUser?.fullName && questionAuthorName && currentUser.fullName.toLowerCase() === questionAuthorName.toLowerCase()) ||
    (currentUser?.username && questionAuthorName && currentUser.username.toLowerCase() === questionAuthorName.toLowerCase())
  );

  const isAnswerAuthor = Boolean(
    answer.isMine ||
    answer.isOwner ||
    (currentUser?.id && answer.authorId && String(currentUser.id) === String(answer.authorId)) ||
    (currentUser?.fullName && answer.authorName && currentUser.fullName.toLowerCase() === answer.authorName.toLowerCase()) ||
    (currentUser?.username && answer.authorName && currentUser.username.toLowerCase() === answer.authorName.toLowerCase())
  );

  const canEditOrDelete = isAnswerAuthor || currentRoleUpper === "ADMIN";

  // 1. Accept Answer (Author only)
  const handleToggleAccept = async () => {
    if (!isQuestionAuthor) {
      sileo.error({
        title: "Permission Denied",
        description: "Only the author of the question can accept a solution.",
      });
      return;
    }

    setLoading(true);
    try {
      if (answer.isAccepted) {
        await questionService.unacceptAnswer(answer.id);
        sileo.success({
          title: "Accepted Status Removed",
          description: "This answer is no longer marked as the accepted solution.",
        });
      } else {
        await questionService.acceptAnswer(answer.id);
        sileo.success({
          title: "Solution Accepted!",
          description: "You marked this answer as the accepted solution.",
        });
      }
      onRefresh();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Could not update accepted answer status.";
      sileo.error({
        title: "Action Failed",
        description: msg,
      });
    } finally {
      setLoading(false);
    }
  };

  // 2. Verify Answer (Instructor/Admin only)
  const handleToggleVerify = async () => {
    if (!isInstructorOrAdmin) {
      sileo.error({
        title: "Permission Denied",
        description: "Only instructors and administrators can endorse solutions.",
      });
      return;
    }

    setLoading(true);
    try {
      if (answer.isVerified) {
        await questionService.unverifyAnswer(answer.id);
        sileo.success({
          title: "Endorsement Removed",
          description: "Instructor verification has been removed.",
        });
      } else {
        await questionService.verifyAnswer(answer.id);
        sileo.success({
          title: "Answer Verified!",
          description: "This answer is now officially endorsed as an instructor-verified solution.",
        });
      }
      onRefresh();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to update verification status.";
      sileo.error({
        title: "Action Failed",
        description: msg,
      });
    } finally {
      setLoading(false);
    }
  };

  // 3. Upvote Answer
  const handleToggleUpvote = async () => {
    const next = !isUpvoted;
    setIsUpvoted(next);
    setUpvotes((prev) => prev + (next ? 1 : -1));
    try {
      await questionService.upvoteAnswer(answer.id);
    } catch {
      setIsUpvoted(!next);
      setUpvotes((prev) => prev + (next ? -1 : 1));
      sileo.error({
        title: "Upvote Failed",
        description: "Could not sync answer upvote with server.",
      });
    }
  };

  // 4. Save Edited Answer
  const handleSaveEdit = async () => {
    const trimmed = editContent.trim();
    if (!trimmed) {
      setEditError("Answer content cannot be empty.");
      return;
    }
    setLoading(true);
    try {
      await questionService.updateAnswer(answer.id, { content: trimmed });
      sileo.success({
        title: "Answer Updated",
        description: "Your answer modifications have been saved.",
      });
      setIsEditing(false);
      onRefresh();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to save answer modifications.";
      sileo.error({
        title: "Update Failed",
        description: msg,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className={cn(
        "rounded-2xl p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] backdrop-blur-xl relative transition-all duration-200",
        answer.isVerified
          ? "bg-white/95 border-2 border-emerald-500/40 ring-1 ring-emerald-500/20"
          : answer.isAccepted
            ? "bg-white/95 border-2 border-emerald-500/40 ring-1 ring-emerald-500/20"
            : "bg-white/90 border border-slate-200/80",
      )}
    >
      {/* Top Status Badges */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div className="flex flex-wrap items-center gap-2">
          {answer.isVerified && (
            <span className="bg-emerald-600 text-white font-mono text-xs font-semibold px-3 py-1 rounded-full shadow-xs inline-flex items-center gap-1.5">
              <SealCheck size={14} weight="fill" />
              <span>Instructor Verified</span>
            </span>
          )}

          {answer.isAccepted && (
            <span className="bg-emerald-700 text-white font-mono text-xs font-semibold px-3 py-1 rounded-full shadow-xs inline-flex items-center gap-1.5">
              <CheckCircle size={14} weight="fill" />
              <span>Accepted Solution</span>
            </span>
          )}
        </div>

        <span className={cn("font-mono text-xs text-slate-400", jetbrainsMono.className)}>
          {answer.createdAt}
        </span>
      </div>

      {/* Author Header Row */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <UserAvatar
            name={answer.authorName}
            imageUrl={answer.authorAvatarUrl}
            size="md"
            className="h-10 w-10 ring-1 ring-slate-200"
            fallbackClassName="text-xs font-bold"
          />
          <div>
            <div className="flex items-center gap-2">
              <p className="font-semibold text-sm text-[#082B63]">{answer.authorName}</p>
              <Badge
                variant="secondary"
                className={cn(
                  "rounded-md px-1.5 py-0 text-[10px] font-mono font-medium capitalize",
                  answer.authorRole === "Instructor"
                    ? "bg-amber-50 text-amber-700 border border-amber-200/60"
                    : "bg-indigo-50 text-indigo-700 border border-indigo-200/60",
                  jetbrainsMono.className,
                )}
              >
                {answer.authorRole}
              </Badge>
            </div>

            {answer.updatedAt && (
              <p className={cn("text-[11px] font-mono text-slate-400 mt-0.5", jetbrainsMono.className)}>
                edited {answer.updatedAt}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Answer Body / Inline Edit Mode */}
      {isEditing ? (
        <div className="space-y-3 mb-4">
          <textarea
            value={editContent}
            onChange={(e) => setEditContent(e.target.value)}
            rows={8}
            className="w-full rounded-xl border border-slate-200 bg-white p-3.5 font-mono text-xs text-slate-800 shadow-2xs focus:border-blue-600 focus:outline-none"
          />
          {editError && (
            <p className="text-xs font-medium text-rose-600">{editError}</p>
          )}
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setIsEditing(false);
                setEditContent(answer.content);
                setEditError(null);
              }}
              className="rounded-xl text-xs"
            >
              Cancel
            </Button>
            <Button
              type="button"
              size="sm"
              disabled={loading}
              onClick={handleSaveEdit}
              className="rounded-xl bg-blue-600 text-white hover:bg-blue-700 text-xs"
            >
              {loading ? "Saving..." : "Save Answer"}
            </Button>
          </div>
        </div>
      ) : (
        <div className="text-[14px] leading-relaxed text-slate-800 mb-5">
          <MarkdownPreview source={answer.content} className="bg-transparent" />
        </div>
      )}

      <Separator className="my-3.5 bg-slate-100" />

      {/* Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        {/* Upvote Tally */}
        <button
          type="button"
          onClick={handleToggleUpvote}
          className={cn(
            "rounded-xl px-3 py-1.5 font-mono text-xs font-semibold transition-all inline-flex items-center gap-1.5 cursor-pointer border",
            isUpvoted
              ? "bg-orange-50 text-orange-600 border-orange-300 font-bold shadow-2xs"
              : "bg-slate-50 hover:bg-orange-50 text-slate-700 hover:text-orange-600 border-slate-200 hover:border-orange-200",
            jetbrainsMono.className,
          )}
        >
          <ArrowUp size={13} className={cn(isUpvoted ? "text-orange-600" : "text-slate-500")} />
          <span>{upvotes} {upvotes === 1 ? "vote" : "votes"}</span>
        </button>

        {/* Role Gated Actions */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Author: Accept Solution Button */}
          {isQuestionAuthor && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={loading}
              onClick={handleToggleAccept}
              className={cn(
                "h-8 px-2.5 rounded-xl text-xs font-mono font-medium transition-colors",
                answer.isAccepted
                  ? "bg-emerald-600 text-white hover:bg-emerald-700 border border-emerald-600"
                  : "text-slate-700 hover:text-slate-900 bg-white border border-slate-200 hover:bg-slate-50",
                jetbrainsMono.className,
              )}
            >
              <CheckCircle size={14} weight={answer.isAccepted ? "fill" : "regular"} className="mr-1" />
              <span>{answer.isAccepted ? "Accepted" : "Accept Solution"}</span>
            </Button>
          )}

          {/* Instructor/Admin: Verify / Endorse Button */}
          {isInstructorOrAdmin && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={loading}
              onClick={handleToggleVerify}
              className={cn(
                "h-8 px-2.5 rounded-xl text-xs font-mono font-medium transition-colors",
                answer.isVerified
                  ? "bg-blue-600 text-white hover:bg-blue-700 border border-blue-600"
                  : "text-blue-700 hover:text-blue-800 bg-blue-50 border border-blue-200 hover:bg-blue-100",
                jetbrainsMono.className,
              )}
            >
              <SealCheck size={14} weight={answer.isVerified ? "fill" : "regular"} className="mr-1" />
              <span>{answer.isVerified ? "Verified" : "Verify (Endorse)"}</span>
            </Button>
          )}

          {/* Answer Author / Admin: Edit & Delete */}
          {canEditOrDelete && (
            <>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  setIsEditing(!isEditing);
                  setEditContent(answer.content);
                  setEditError(null);
                }}
                className="h-8 px-2 text-xs font-mono text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition-colors"
              >
                <NotePencil size={14} className="mr-1" />
                <span>{isEditing ? "Cancel" : "Edit"}</span>
              </Button>

              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => onDeleteRequest(answer.id)}
                className="h-8 px-2.5 text-xs font-mono text-rose-600 hover:bg-rose-50 rounded-xl transition-colors font-medium"
              >
                <Trash size={14} className="mr-1" />
                <span>{currentRoleUpper === "ADMIN" && !isAnswerAuthor ? "Moderate / Delete" : "Delete"}</span>
              </Button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default AnswerItem;
