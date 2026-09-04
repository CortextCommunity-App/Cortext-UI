"use client";

import { useState } from "react";
import Link from "next/link";
import { JetBrains_Mono } from "next/font/google";
import {
  ArrowUp,
  BookmarkSimple,
  ChatCircleDots,
  Eye,
  SealCheck,
} from "@phosphor-icons/react";
import { CheckCircle2, MoreHorizontal, ShieldAlert, Trash2, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { UserAvatar } from "@/components/users/UserAvatar";
import type { MockQuestion } from "@/lib/mock-questions";
import { questionService } from "@/services/question.service";
import { cn } from "@/lib/utils";
import { sileo } from "sileo";

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

type QuestionCardProps = {
  question: MockQuestion;
  onToggleSaved: (id: string) => void;
  onUpvote?: () => void;
  isInstructor?: boolean;
  isAdmin?: boolean;
  onVerify?: (id: string) => void;
  isVerified?: boolean;
};

export function QuestionCard({
  question,
  onToggleSaved,
  onUpvote,
  isInstructor = false,
  isAdmin = false,
  onVerify,
  isVerified = false,
}: QuestionCardProps) {
  const authorId = question.authorId || "";
  const authorUsername = question.authorUsername || question.authorName.toLowerCase().replace(/\s+/g, "-");
  const authorHref = authorId ? `/users/${authorUsername}` : null;

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [banModalOpen, setBanModalOpen] = useState(false);
  const [banReason, setBanReason] = useState("Spam / Unsolicited Promotion");
  const [banDuration, setBanDuration] = useState("7 Days");

  return (
    <>
      <Card className="group flex flex-col gap-3.5 border border-slate-200/80 bg-white hover:border-blue-300 transition-colors duration-150 rounded-xl p-5 mb-4 shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
        {/* Top Row: Avatar, Name, Role, Timestamp & Actions */}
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

            {(question.status === "Instructor Verified" || question.status === "Accepted Answer" || isVerified) ? (
              <>
                <span className="text-slate-300">•</span>
                <span className="inline-flex items-center gap-1 rounded-full border border-blue-200/60 bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-700">
                  <SealCheck size={13} weight="fill" className="text-blue-600" />
                  <span>Verified</span>
                </span>
              </>
            ) : null}
          </div>

          <div className="flex items-center gap-1">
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

            {/* Contextual Admin Moderation Menu */}
            {isAdmin && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
                    aria-label="Admin moderation options"
                  >
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48 rounded-xl shadow-md border-slate-200">
                  <DropdownMenuItem asChild>
                    <Link
                      href={`/admin/users?id=${authorId}`}
                      className="cursor-pointer text-xs font-medium"
                    >
                      <User className="mr-2 h-3.5 w-3.5 text-slate-500" />
                      <span>View User Details</span>
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={() => setBanModalOpen(true)}
                    className="cursor-pointer text-xs font-medium text-amber-700 focus:text-amber-700 focus:bg-amber-50"
                  >
                    <ShieldAlert className="mr-2 h-3.5 w-3.5 text-amber-600" />
                    <span>Suspend / Ban User</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => setDeleteDialogOpen(true)}
                    className="cursor-pointer text-xs font-medium text-rose-600 focus:text-rose-600 focus:bg-rose-50"
                  >
                    <Trash2 className="mr-2 h-3.5 w-3.5 text-rose-600" />
                    <span>Delete Question</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>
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

        {/* Uploaded Photo Preview Card */}
        {question.imageUrl && (
          <div className="relative overflow-hidden rounded-xl border border-slate-200/80 bg-slate-900/5 max-h-80">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={question.imageUrl}
              alt={question.title}
              className="w-full h-auto max-h-80 object-cover object-center transition-transform duration-200 hover:scale-[1.01]"
              loading="lazy"
            />
          </div>
        )}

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
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onUpvote?.();
              }}
              aria-label="Upvote question"
              className="inline-flex items-center gap-1 hover:text-blue-600 transition-colors cursor-pointer group/upvote"
            >
              <ArrowUp size={14} className="group-hover/upvote:scale-115 transition-transform" />
              <span>{question.upvotesCount}</span>
            </button>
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

      {/* Delete Question Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent className="rounded-2xl max-w-md">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Question?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently remove &quot;{question.title}&quot; from the community feed. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-2 sm:gap-0">
            <AlertDialogCancel className="rounded-xl">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={async () => {
                try {
                  await questionService.deleteQuestion(question.id);
                  sileo.success({
                    title: "Question Deleted",
                    description: `"${question.title}" has been deleted.`,
                  });
                } catch {
                  sileo.error({
                    title: "Delete Failed",
                    description: "Could not delete the question. Please try again.",
                  });
                }
                setDeleteDialogOpen(false);
              }}
              className="rounded-xl bg-rose-600 hover:bg-rose-700 text-white"
            >
              Delete Question
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Suspend / Ban User Modal */}
      <Dialog open={banModalOpen} onOpenChange={setBanModalOpen}>
        <DialogContent className="rounded-2xl sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-rose-600">
              <ShieldAlert className="h-5 w-5" />
              <span>Suspend / Ban User</span>
            </DialogTitle>
            <DialogDescription>
              Restrict community access, forum posting, and account permissions for this author.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            {/* Author Preview Card */}
            <div className="flex items-center gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3">
              <UserAvatar
                name={question.authorName}
                imageUrl={question.authorAvatarUrl}
                size="md"
                className="h-10 w-10 ring-1 ring-slate-200"
              />
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-sm text-slate-800 truncate">{question.authorName}</p>
                <p className="text-xs font-mono text-slate-500">
                  @{authorUsername} • ID: {authorId}
                </p>
              </div>
            </div>

            {/* Suspension Reason */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700">Reason for Action</label>
              <select
                value={banReason}
                onChange={(e) => setBanReason(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 shadow-2xs focus:border-blue-600 focus:outline-none"
              >
                <option value="Spam / Unsolicited Promotion">Spam / Unsolicited Promotion</option>
                <option value="Inappropriate / Harassing Behavior">Inappropriate / Harassing Behavior</option>
                <option value="Academic Dishonesty / Plagiarism">Academic Dishonesty / Plagiarism</option>
                <option value="Community Guidelines Violation">Community Guidelines Violation</option>
                <option value="Repeated Offenses">Repeated Offenses</option>
              </select>
            </div>

            {/* Duration */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700">Suspension Duration</label>
              <select
                value={banDuration}
                onChange={(e) => setBanDuration(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 shadow-2xs focus:border-blue-600 focus:outline-none"
              >
                <option value="24 Hours">24 Hours (Temporary Warning)</option>
                <option value="3 Days">3 Days</option>
                <option value="7 Days">7 Days (1 Week)</option>
                <option value="30 Days">30 Days (1 Month)</option>
                <option value="Permanent">Permanent Account Ban</option>
              </select>
            </div>
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              type="button"
              variant="outline"
              onClick={() => setBanModalOpen(false)}
              className="rounded-xl"
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={() => {
                sileo.success({
                  title: "User Suspended",
                  description: `${question.authorName} has been suspended (${banDuration}) for: ${banReason}.`,
                });
                setBanModalOpen(false);
              }}
              className="rounded-xl bg-rose-600 hover:bg-rose-700 text-white"
            >
              Ban User
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
