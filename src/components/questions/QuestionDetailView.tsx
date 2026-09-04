"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { JetBrains_Mono } from "next/font/google";
import { sileo } from "sileo";
import {
  ArrowLeft,
  ArrowUp,
  BookmarkSimple,
  NotePencil,
  PaperPlaneTilt,
  ShareNetwork,
  Trash,
  WarningCircle,
  Sparkle,
  Code,
  Eye,
} from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { UserAvatar } from "@/components/users/UserAvatar";
import type { MockAnswer, MockQuestion } from "@/lib/mock-questions";
const communityTips = [
  "Be clear and specific when describing the problem.",
  "Share what you tried and include useful error details.",
  "Keep replies respectful and focused on learning.",
];
import { MarkdownPreview } from "@/components/questions/MarkdownPreview";
import { AnswerItem } from "@/components/questions/AnswerItem";
import { useAuthStore } from "@/store/useAuthStore";
import { cn } from "@/lib/utils";
import { questionService, normalizeBackendQuestion } from "@/services/question.service";

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

type QuestionDetailViewProps = {
  question: MockQuestion;
};

type AnswerSortMode = "top" | "newest" | "oldest";

const answerStarter = `### Proposed Solution

Explain your technical approach and reasoning here.

\`\`\`typescript
// Example implementation snippet
function authenticateUser(token: string): boolean {
  return token.startsWith("cortex_");
}
\`\`\`

Key considerations:
1. Always handle edge cases and token expiration.
2. Ensure database indexes are properly applied.
`;

function getRoleLabel(role?: string) {
  if (role === "admin") return "Admin";
  if (role === "instructor") return "Instructor";
  return "Student";
}

function shouldShowEditedLabel(createdAt?: string, updatedAt?: string) {
  return Boolean(updatedAt && updatedAt !== createdAt);
}

function sortAnswers(answers: MockAnswer[], sortMode: AnswerSortMode) {
  return [...answers].sort((left, right) => {
    // Accepted and verified answers always float near top
    if (left.isAccepted !== right.isAccepted) {
      return left.isAccepted ? -1 : 1;
    }
    if (left.isVerified !== right.isVerified) {
      return left.isVerified ? -1 : 1;
    }

    if (sortMode === "top") {
      return right.upvotesCount - left.upvotesCount;
    }

    const rightTime = right.createdAtTimestamp ?? 0;
    const leftTime = left.createdAtTimestamp ?? 0;

    if (sortMode === "oldest") {
      return leftTime - rightTime;
    }

    return rightTime - leftTime;
  });
}

export function QuestionDetailView({ question }: QuestionDetailViewProps) {
  const router = useRouter();
  const authUser = useAuthStore((state) => state.user);

  const currentUserName = authUser
    ? `${authUser.firstName || ""} ${authUser.lastName || ""}`.trim() || authUser.username
    : "Community Member";
  const currentUserRole = (authUser?.role?.toLowerCase() || "student") as "student" | "instructor" | "admin";

  const isAdmin = currentUserRole === "admin";
  const isQuestionAuthor =
    question.isMine ||
    question.isOwner ||
    (authUser?.id && question.authorId && String(authUser.id) === String(question.authorId)) ||
    question.authorName.toLowerCase() === currentUserName.toLowerCase();

  const canEditQuestion = isQuestionAuthor;
  const canDeleteQuestion = canEditQuestion || isAdmin;
  const hasEditedQuestion = shouldShowEditedLabel(question.createdAt, question.updatedAt);

  // Local state
  const [answers, setAnswers] = useState<MockAnswer[]>(question.answers);
  const [draftAnswer, setDraftAnswer] = useState(answerStarter);
  const [editorTab, setEditorTab] = useState<"write" | "preview">("write");
  const [draftError, setDraftError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSaved, setIsSaved] = useState(question.isSaved);
  const [isUpvoted, setIsUpvoted] = useState(false);
  const [questionUpvotes, setQuestionUpvotes] = useState(question.upvotesCount);

  const [questionDeleteOpen, setQuestionDeleteOpen] = useState(false);
  const [answerDeleteId, setAnswerDeleteId] = useState<string | null>(null);
  const [answerSortMode, setAnswerSortMode] = useState<AnswerSortMode>("top");

  const answerCount = answers.length;

  const sortedAnswers = useMemo(
    () => sortAnswers(answers, answerSortMode),
    [answerSortMode, answers],
  );

  const relatedTopics = useMemo(() => {
    return Array.from(new Set([question.topic, ...question.tags])).filter(Boolean).slice(0, 5);
  }, [question.tags, question.topic]);

  // Live Refresh handler
  const refreshLiveQuestion = async () => {
    try {
      const liveData = await questionService.getQuestionById(question.id);
      if (liveData) {
        const normalized = normalizeBackendQuestion(liveData);
        setAnswers(normalized.answers);
        setIsSaved(normalized.isSaved);
        setQuestionUpvotes(normalized.upvotesCount);
      }
    } catch {
      // Retain current local state on failure
    }
  };

  // Upvote question toggle — optimistic + API sync
  const handleToggleQuestionUpvote = async () => {
    const next = !isUpvoted;
    setIsUpvoted(next);
    setQuestionUpvotes((count) => count + (next ? 1 : -1));
    try {
      await questionService.toggleUpvote(question.id);
    } catch {
      setIsUpvoted(!next);
      setQuestionUpvotes((count) => count + (next ? -1 : 1));
      sileo.error({ title: "Upvote failed", description: "Could not sync upvote with server." });
    }
  };

  // Bookmark toggle — optimistic + API sync
  const handleToggleBookmark = async () => {
    const next = !isSaved;
    setIsSaved(next);
    sileo.success({
      title: next ? "Question Bookmarked" : "Bookmark Removed",
      description: next ? "Question saved to your bookmarks." : "Question removed from your saved list.",
    });
    try {
      await questionService.toggleBookmark(question.id, isSaved);
    } catch {
      setIsSaved(!next);
      sileo.error({ title: "Bookmark failed", description: "Could not sync bookmark with server." });
    }
  };

  function resetAnswerComposer() {
    setDraftAnswer(answerStarter);
    setDraftError(null);
    setEditorTab("write");
  }

  async function handleSubmitAnswer() {
    const trimmed = draftAnswer.trim();
    if (!trimmed) {
      setDraftError("Write an answer before posting.");
      return;
    }

    setIsSubmitting(true);
    const optimisticId = `temp-${Date.now()}`;
    const authorRole = getRoleLabel(currentUserRole);
    const newAnswer: MockAnswer = {
      id: optimisticId,
      authorId: authUser?.id ? String(authUser.id) : undefined,
      authorName: currentUserName,
      authorRole: authorRole as "Student" | "Instructor" | "Admin",
      content: trimmed,
      createdAt: "Just now",
      createdAtTimestamp: Date.now(),
      upvotesCount: 0,
      isAccepted: false,
      isVerified: currentUserRole === "instructor" || currentUserRole === "admin",
      isMine: true,
    };

    setAnswers((prev) => [newAnswer, ...prev]);
    resetAnswerComposer();
    setAnswerSortMode("newest");

    try {
      const res = await questionService.addAnswer(question.id, { content: trimmed });
      if (res?.id) {
        setAnswers((prev) =>
          prev.map((a) => (a.id === optimisticId ? { ...a, id: String(res.id) } : a))
        );
      }
      sileo.success({
        title: "Answer Posted",
        description: "Your solution has been added to the discussion thread.",
      });
      refreshLiveQuestion();
    } catch {
      sileo.error({
        title: "Failed to Post Answer",
        description: "Could not sync your answer with the server. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleDeleteAnswer(answerId: string) {
    const previous = answers;
    setAnswers((prev) => prev.filter((a) => a.id !== answerId));
    setAnswerDeleteId(null);

    try {
      await questionService.deleteAnswer(answerId);
      sileo.success({
        title: "Answer Deleted",
        description: "The answer was removed from this question thread.",
      });
    } catch {
      setAnswers(previous);
      sileo.error({
        title: "Delete Failed",
        description: "Could not delete answer from server.",
      });
    }
  }

  async function handleDeleteQuestion() {
    setQuestionDeleteOpen(false);
    try {
      await questionService.deleteQuestion(question.id);
      sileo.success({
        title: "Question Deleted",
        description: "The question was removed from the community feed.",
      });
      router.replace("/questions");
    } catch {
      sileo.error({
        title: "Delete Failed",
        description: "Could not delete question from server.",
      });
    }
  }

  return (
    <div className="w-full max-w-none space-y-6">
      {/* Back to Questions button */}
      <div>
        <Button
          asChild
          variant="ghost"
          size="sm"
          className="h-8 -ml-2 text-slate-500 hover:text-slate-900 font-mono text-xs gap-1.5"
        >
          <Link href="/questions">
            <ArrowLeft size={14} />
            <span>Back to Questions</span>
          </Link>
        </Button>
      </div>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_280px]">
        <main className="min-w-0">
          {/* Top Primary Question Card */}
          <div className="bg-white/90 backdrop-blur-xl border border-slate-200/80 rounded-2xl p-6 sm:p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)] mb-6 relative overflow-hidden">
            {/* Title */}
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#082B63] leading-tight mb-3">
              {question.title}
            </h1>

            {/* Author Meta Row */}
            <div className="flex flex-wrap items-center gap-2.5 text-xs text-slate-500 mb-5">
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

              <Badge
                variant="secondary"
                className={cn(
                  "rounded-md px-1.5 py-0 text-[10px] font-mono font-medium capitalize",
                  question.authorRole === "Instructor"
                    ? "bg-amber-50 text-amber-700 border border-amber-200/60"
                    : "bg-indigo-50 text-indigo-700 border border-indigo-200/60",
                  jetbrainsMono.className,
                )}
              >
                {question.authorRole}
              </Badge>

              <span className="text-slate-300">•</span>
              <span className={cn("font-mono text-xs text-slate-400", jetbrainsMono.className)}>
                asked {question.createdAt}
              </span>

              {hasEditedQuestion && (
                <>
                  <span className="text-slate-300">•</span>
                  <span className={cn("font-mono text-xs text-slate-400", jetbrainsMono.className)}>
                    updated {question.updatedAt}
                  </span>
                </>
              )}
            </div>

            {/* Question Markdown Body */}
            <div className="text-[15px] leading-relaxed text-slate-800 mb-6">
              <MarkdownPreview source={question.content} className="bg-transparent" />
            </div>

            {/* Attached Photo Display */}
            {question.imageUrl && !question.content?.includes(question.imageUrl) && (
              <div className="relative mb-6 overflow-hidden rounded-2xl border border-slate-200/90 bg-slate-900/5 max-h-[500px]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={question.imageUrl}
                  alt={question.title}
                  className="w-full h-auto max-h-[500px] object-contain mx-auto"
                />
              </div>
            )}

            {/* Topic Tags */}
            <div className="flex flex-wrap items-center gap-1.5 mb-5">
              {question.tags.map((tag) => (
                <span
                  key={tag}
                  className={cn(
                    "font-mono text-xs bg-slate-100 text-slate-700 px-2.5 py-0.5 rounded-md border border-slate-200/60 transition-colors hover:bg-slate-200/70",
                    jetbrainsMono.className,
                  )}
                >
                  {tag}
                </span>
              ))}
            </div>

            <Separator className="my-4 bg-slate-100" />

            {/* Action Bar */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleToggleQuestionUpvote}
                  className={cn(
                    "rounded-xl px-3 py-1.5 font-mono text-xs font-semibold transition-all inline-flex items-center gap-1.5 cursor-pointer border",
                    isUpvoted
                      ? "bg-orange-50 text-orange-600 border-orange-300 font-bold shadow-2xs"
                      : "bg-slate-50 hover:bg-orange-50 text-slate-700 hover:text-orange-600 border-slate-200 hover:border-orange-200",
                    jetbrainsMono.className,
                  )}
                >
                  <ArrowUp size={14} className={cn(isUpvoted ? "text-orange-600" : "text-slate-500")} />
                  <span>{questionUpvotes} {questionUpvotes === 1 ? "vote" : "votes"}</span>
                </button>

                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={handleToggleBookmark}
                  className="h-8 px-2.5 text-xs text-slate-500 hover:text-slate-800 rounded-xl transition-colors"
                  aria-label={isSaved ? "Remove bookmark" : "Save question"}
                >
                  <BookmarkSimple
                    size={15}
                    weight={isSaved ? "fill" : "regular"}
                    className={cn("mr-1", isSaved ? "text-orange-500" : "")}
                  />
                  <span>{isSaved ? "Saved" : "Save"}</span>
                </Button>

                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    if (navigator.clipboard) {
                      navigator.clipboard.writeText(window.location.href);
                      sileo.success({ title: "Link copied to clipboard" });
                    }
                  }}
                  className="h-8 px-2.5 text-xs text-slate-500 hover:text-slate-800 rounded-xl transition-colors"
                  aria-label="Share question link"
                >
                  <ShareNetwork size={15} className="mr-1" />
                  <span>Share</span>
                </Button>
              </div>

              {canDeleteQuestion && (
                <div className="flex items-center gap-1">
                  {canEditQuestion && (
                    <Button
                      asChild
                      variant="ghost"
                      size="sm"
                      className="h-8 px-2.5 text-xs font-mono text-slate-500 hover:text-slate-800 rounded-xl transition-colors"
                    >
                      <Link href={`/questions/${question.id}/edit`}>
                        <NotePencil size={15} className="mr-1" />
                        <span>Edit</span>
                      </Link>
                    </Button>
                  )}

                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setQuestionDeleteOpen(true)}
                    className="h-8 px-2.5 text-xs font-mono text-rose-600 hover:bg-rose-50 rounded-xl transition-colors font-medium"
                    aria-label="Delete question"
                  >
                    <Trash size={15} className="mr-1" />
                    <span>{isAdmin && !isQuestionAuthor ? "Moderate / Delete" : "Delete"}</span>
                  </Button>
                </div>
              )}
            </div>
          </div>

          {/* Answers Section Header */}
          <div id="answers-section" className="space-y-4 mb-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between pt-2">
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold text-[#082B63]">
                  Answers ({answerCount})
                </h2>
              </div>

              <div className="flex items-center gap-2">
                <div className="hidden sm:flex rounded-xl bg-slate-100 p-1">
                  {[
                    { id: "top", label: "Top Voted" },
                    { id: "newest", label: "Newest" },
                    { id: "oldest", label: "Oldest" },
                  ].map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setAnswerSortMode(item.id as AnswerSortMode)}
                      className={cn(
                        "rounded-lg px-2.5 py-1 text-xs font-mono transition-colors",
                        answerSortMode === item.id
                          ? "bg-white text-slate-900 font-bold shadow-2xs"
                          : "text-slate-500 hover:text-slate-800",
                        jetbrainsMono.className,
                      )}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>

                <div className="sm:hidden">
                  <Select
                    value={answerSortMode}
                    onValueChange={(val) => setAnswerSortMode(val as AnswerSortMode)}
                  >
                    <SelectTrigger className="h-8 min-w-[130px] rounded-xl text-xs font-mono">
                      <SelectValue placeholder="Sort answers" />
                    </SelectTrigger>
                    <SelectContent className="rounded-xl">
                      <SelectItem value="top">Top Voted</SelectItem>
                      <SelectItem value="newest">Newest</SelectItem>
                      <SelectItem value="oldest">Oldest</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            {/* Answer Cards List using AnswerItem */}
            <div className="space-y-4">
              {sortedAnswers.length > 0 ? (
                sortedAnswers.map((answer) => (
                  <AnswerItem
                    key={answer.id}
                    answer={answer}
                    questionAuthorId={question.authorId}
                    questionAuthorName={question.authorName}
                    currentUser={
                      authUser
                        ? {
                            id: authUser.id,
                            fullName: `${authUser.firstName || ""} ${authUser.lastName || ""}`.trim() || authUser.username,
                            username: authUser.username,
                            role: authUser.role,
                          }
                        : null
                    }
                    onRefresh={refreshLiveQuestion}
                    onDeleteRequest={(id) => setAnswerDeleteId(id)}
                  />
                ))
              ) : (
                <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/50 p-8 text-center">
                  <p className="text-sm font-semibold text-slate-700">No answers yet</p>
                  <p className="mt-1 text-xs text-slate-500">
                    Be the first to share a solution and earn reputation points.
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Write an Answer Editor */}
          <div className="bg-white/90 backdrop-blur-xl border border-slate-200/80 rounded-2xl p-6 sm:p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-bold text-slate-900">
                  Write an Answer
                </h3>
                <span className={cn("font-mono text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md border border-slate-200/60 font-medium", jetbrainsMono.className)}>
                  MARKDOWN SUPPORTED
                </span>
              </div>

              <div className="bg-slate-100/80 p-1 rounded-xl border border-slate-200/60 flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setEditorTab("write")}
                  className={cn(
                    "flex items-center gap-1 px-3 py-1 font-mono text-xs transition-colors rounded-lg cursor-pointer",
                    editorTab === "write"
                      ? "bg-white text-[#0B192C] shadow-xs font-medium"
                      : "text-slate-500 hover:text-slate-800",
                    jetbrainsMono.className,
                  )}
                >
                  <Code size={13} />
                  <span>Write</span>
                </button>
                <button
                  type="button"
                  onClick={() => setEditorTab("preview")}
                  className={cn(
                    "flex items-center gap-1 px-3 py-1 font-mono text-xs transition-colors rounded-lg cursor-pointer",
                    editorTab === "preview"
                      ? "bg-white text-[#0B192C] shadow-xs font-medium"
                      : "text-slate-500 hover:text-slate-800",
                    jetbrainsMono.className,
                  )}
                >
                  <Eye size={13} />
                  <span>Preview</span>
                </button>
              </div>
            </div>

            <div className="space-y-4">
              {editorTab === "write" ? (
                <div>
                  <textarea
                    value={draftAnswer}
                    onChange={(e) => {
                      setDraftAnswer(e.target.value);
                      if (draftError) setDraftError(null);
                    }}
                    placeholder="Write your explanation and code snippets using Markdown..."
                    rows={9}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/40 p-4 font-mono text-xs leading-relaxed text-slate-800 shadow-2xs focus:border-orange-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/10"
                  />
                  {draftError && (
                    <p className="mt-1 text-xs font-medium text-rose-600">{draftError}</p>
                  )}
                </div>
              ) : (
                <div className="min-h-[220px] rounded-xl border border-slate-200/80 bg-slate-50/30 p-4">
                  {draftAnswer.trim() ? (
                    <MarkdownPreview source={draftAnswer} className="bg-transparent" />
                  ) : (
                    <p className="text-xs text-slate-400 italic">Nothing to preview yet.</p>
                  )}
                </div>
              )}

              <div className="flex items-center justify-between pt-2">
                <p className={cn("text-[11px] font-mono text-slate-400 hidden sm:block", jetbrainsMono.className)}>
                  Tip: Use ```language for syntax highlighted code blocks
                </p>
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={handleSubmitAnswer}
                  className="bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-semibold px-5 py-2.5 rounded-xl shadow-sm hover:shadow transition-all inline-flex items-center gap-2 cursor-pointer active:scale-[0.98] ml-auto text-sm disabled:opacity-50"
                >
                  <PaperPlaneTilt size={16} weight="fill" />
                  <span>{isSubmitting ? "Posting..." : "Post Answer"}</span>
                </button>
              </div>
            </div>
          </div>
        </main>

        {/* Right Sidebar */}
        <aside className="hidden lg:block min-w-0 space-y-6">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
            <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-700 mb-3">
              Related Topics
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {relatedTopics.map((topic) => (
                <span
                  key={topic}
                  className={cn(
                    "rounded-md bg-slate-100 text-slate-700 px-2.5 py-1 text-xs font-mono border border-slate-200/60 transition-colors hover:bg-slate-200/70 cursor-pointer",
                    jetbrainsMono.className,
                  )}
                >
                  {topic}
                </span>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-amber-200/60 bg-amber-50/60 p-5">
            <div className="flex items-start gap-2.5">
              <Sparkle size={18} weight="fill" className="shrink-0 mt-0.5 text-amber-600" />
              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-amber-900 font-mono">
                  Community Rules
                </h4>
                <div className="space-y-1.5 pt-0.5">
                  {communityTips.map((tip) => (
                    <p key={tip} className="text-xs leading-relaxed text-amber-900/80">
                      • {tip}
                    </p>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </aside>
      </div>

      {/* Delete Question Confirmation Alert Dialog */}
      <AlertDialog open={questionDeleteOpen} onOpenChange={setQuestionDeleteOpen}>
        <AlertDialogContent className="rounded-2xl max-w-md">
          <AlertDialogHeader>
            <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
              <WarningCircle size={22} weight="fill" />
            </div>
            <AlertDialogTitle className="text-lg font-bold text-[#082B63]">
              Delete this question?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-xs text-slate-500 leading-relaxed">
              This will permanently remove &quot;{question.title}&quot; and all submitted answers. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-2 sm:gap-0">
            <AlertDialogCancel className="rounded-xl text-xs">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteQuestion}
              className="rounded-xl bg-rose-600 text-white hover:bg-rose-700 text-xs font-semibold"
            >
              Delete Question
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Delete Answer Confirmation Alert Dialog */}
      <AlertDialog open={Boolean(answerDeleteId)} onOpenChange={(open) => setAnswerDeleteId(open ? answerDeleteId : null)}>
        <AlertDialogContent className="rounded-2xl max-w-md">
          <AlertDialogHeader>
            <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
              <WarningCircle size={22} weight="fill" />
            </div>
            <AlertDialogTitle className="text-lg font-bold text-[#082B63]">
              Delete this answer?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-xs text-slate-500 leading-relaxed">
              Are you sure you want to remove this answer from the discussion thread?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-2 sm:gap-0">
            <AlertDialogCancel className="rounded-xl text-xs">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (answerDeleteId) {
                  handleDeleteAnswer(answerDeleteId);
                }
              }}
              className="rounded-xl bg-rose-600 text-white hover:bg-rose-700 text-xs font-semibold"
            >
              Delete Answer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

export default QuestionDetailView;
