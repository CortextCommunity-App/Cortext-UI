"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { JetBrains_Mono } from "next/font/google";
import { sileo } from "sileo";
import {
  ArrowLeft,
  ArrowUp,
  BookmarkSimple,
  CheckCircle,
  NotePencil,
  PaperPlaneTilt,
  SealCheck,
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
import { communityTips, questionTopics } from "@/lib/mock-questions";
import type { MockUser } from "@/lib/mock-users";
import { MarkdownPreview } from "@/components/questions/MarkdownPreview";
import { useNotificationStore } from "@/store/use-notification-store";
import { useQuestionStore } from "@/store/use-question-store";
import { useReputationStore } from "@/store/use-reputation-store";
import { getMockUserByFullName } from "@/lib/mock-users";
import { cn } from "@/lib/utils";

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

type QuestionDetailViewProps = {
  question: MockQuestion;
  currentUser: Pick<MockUser, "id" | "fullName" | "role" | "profileImageUrl">;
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

function getRoleLabel(role: MockUser["role"]) {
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

export function QuestionDetailView({
  question,
  currentUser,
}: QuestionDetailViewProps) {
  const router = useRouter();
  const addAnswer = useQuestionStore((state) => state.addAnswer);
  const updateAnswer = useQuestionStore((state) => state.updateAnswer);
  const deleteAnswer = useQuestionStore((state) => state.deleteAnswer);
  const deleteQuestion = useQuestionStore((state) => state.deleteQuestion);
  const acceptAnswer = useQuestionStore((state) => state.acceptAnswer);
  const unacceptAnswer = useQuestionStore((state) => state.unacceptAnswer);
  const recordAnswerPosted = useReputationStore((state) => state.recordAnswerPosted);
  const recordAnswerAccepted = useReputationStore((state) => state.recordAnswerAccepted);
  const addNotification = useNotificationStore((state) => state.addNotification);

  // Local state
  const [draftAnswer, setDraftAnswer] = useState(answerStarter);
  const [editorTab, setEditorTab] = useState<"write" | "preview">("write");
  const [draftError, setDraftError] = useState<string | null>(null);
  const [editingAnswerId, setEditingAnswerId] = useState<string | null>(null);
  const [editingAnswerContent, setEditingAnswerContent] = useState("");
  const [editingAnswerError, setEditingAnswerError] = useState<string | null>(null);
  const [isSaved, setIsSaved] = useState(question.isSaved);
  const [isUpvoted, setIsUpvoted] = useState(false);
  const [questionUpvotes, setQuestionUpvotes] = useState(question.upvotesCount);
  const [answerUpvotes, setAnswerUpvotes] = useState<Record<string, number>>({});
  const [verifiedAnswerIds, setVerifiedAnswerIds] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    question.answers.forEach((ans) => {
      if (ans.authorRole === "Instructor") {
        initial[ans.id] = true;
      }
    });
    return initial;
  });

  const [questionDeleteOpen, setQuestionDeleteOpen] = useState(false);
  const [answerDeleteId, setAnswerDeleteId] = useState<string | null>(null);
  const [answerSortMode, setAnswerSortMode] = useState<AnswerSortMode>("top");

  useEffect(() => {
    useReputationStore.persist.rehydrate();
    useNotificationStore.persist.rehydrate();
  }, []);

  const answerCount = question.answers.length;
  const isInstructor =
    typeof currentUser.role === "string" &&
    currentUser.role.toLowerCase() === "instructor";
  const isAdmin =
    typeof currentUser.role === "string" &&
    currentUser.role.toLowerCase() === "admin";
  const isQuestionAuthor =
    question.isMine || question.isOwner || question.authorName === currentUser.fullName;
  const canEditQuestion = isQuestionAuthor;
  const canDeleteQuestion = canEditQuestion || isAdmin;
  const hasEditedQuestion = shouldShowEditedLabel(question.createdAt, question.updatedAt);

  const sortedAnswers = useMemo(
    () => sortAnswers(question.answers, answerSortMode),
    [answerSortMode, question.answers],
  );

  const relatedTopics = useMemo(() => {
    const topicSet = new Set<string>([question.topic, ...question.tags]);
    return questionTopics.filter((topic) => topicSet.has(topic)).slice(0, 5);
  }, [question.tags, question.topic]);

  const questionAuthor = useMemo(
    () => getMockUserByFullName(question.authorName),
    [question.authorName],
  );

  // Upvote question toggle
  const handleToggleQuestionUpvote = () => {
    const next = !isUpvoted;
    setIsUpvoted(next);
    setQuestionUpvotes((count) => count + (next ? 1 : -1));
  };

  // Upvote answer toggle
  const handleToggleAnswerUpvote = (answerId: string, baseCount: number) => {
    const current = answerUpvotes[answerId] ?? baseCount;
    const isCurrentlyAdded = answerUpvotes[answerId] !== undefined && answerUpvotes[answerId] > baseCount;
    const nextCount = isCurrentlyAdded ? baseCount : current + 1;
    setAnswerUpvotes((prev) => ({ ...prev, [answerId]: nextCount }));
  };

  // Instructor verify toggle
  const handleToggleVerifyAnswer = (answerId: string) => {
    const isCurrentlyVerified = verifiedAnswerIds[answerId] ?? false;
    const next = !isCurrentlyVerified;
    setVerifiedAnswerIds((prev) => ({ ...prev, [answerId]: next }));
    sileo.success({
      title: next ? "Answer Verified" : "Verification Removed",
      description: next
        ? "You marked this answer as an instructor-verified technical solution (+15 pts)."
        : "Instructor endorsement has been removed.",
    });
  };

  const handleToggleBookmark = () => {
    const next = !isSaved;
    setIsSaved(next);
    sileo.success({
      title: next ? "Question Bookmarked" : "Bookmark Removed",
      description: next
        ? "Question saved to your bookmarks."
        : "Question has been removed from your saved list.",
    });
  };

  function resetAnswerComposer() {
    setDraftAnswer(answerStarter);
    setDraftError(null);
    setEditorTab("write");
  }

  function handleSubmitAnswer() {
    const trimmed = draftAnswer.trim();
    if (!trimmed) {
      setDraftError("Write an answer before posting.");
      return;
    }

    const createdAnswer = addAnswer(
      question.id,
      {
        authorName: currentUser.fullName,
        authorRole: getRoleLabel(currentUser.role),
        authorAvatarUrl: currentUser.profileImageUrl || undefined,
        content: trimmed,
      },
      question,
    );

    if (!createdAnswer) {
      sileo.error({
        title: "Answer not posted",
        description: "Could not save your answer in the demo store.",
      });
      return;
    }

    resetAnswerComposer();
    setAnswerSortMode("newest");
    const rewardSummary = recordAnswerPosted(currentUser.id, question.id, createdAnswer.id);

    rewardSummary.badgesEarned.forEach((badge) => {
      sileo.success({
        title: "Badge earned",
        description: `You unlocked ${badge.name}.`,
      });
      addNotification({
        userId: currentUser.id,
        type: "badge",
        title: "Badge earned",
        description: `You unlocked ${badge.name}.`,
        targetUrl: "/profile",
        metadata: { badgeId: badge.id, questionId: question.id },
      });
    });

    sileo.success({
      title: "Answer Posted",
      description: "Your solution has been added to the discussion thread.",
    });
  }

  function startEditAnswer(answer: MockAnswer) {
    setEditingAnswerId(answer.id);
    setEditingAnswerContent(answer.content);
    setEditingAnswerError(null);
  }

  function cancelAnswerEdit() {
    setEditingAnswerId(null);
    setEditingAnswerContent("");
    setEditingAnswerError(null);
  }

  function handleSaveEditedAnswer() {
    if (!editingAnswerId) return;
    const trimmed = editingAnswerContent.trim();
    if (!trimmed) {
      setEditingAnswerError("Answer content cannot be empty.");
      return;
    }

    const updatedAnswer = updateAnswer(
      question.id,
      editingAnswerId,
      { content: trimmed },
      question,
    );

    if (!updatedAnswer) {
      sileo.error({
        title: "Answer not updated",
        description: "Could not save your answer changes.",
      });
      return;
    }

    cancelAnswerEdit();
    sileo.success({
      title: "Answer Updated",
      description: "Your answer modifications have been saved.",
    });
  }

  function handleDeleteAnswer(answerId: string) {
    const deleted = deleteAnswer(question.id, answerId, question);
    if (!deleted) {
      sileo.error({
        title: "Answer not deleted",
        description: "Could not remove that answer from the demo discussion.",
      });
      return;
    }

    setAnswerDeleteId(null);
    if (editingAnswerId === answerId) {
      cancelAnswerEdit();
    }
    sileo.success({
      title: "Answer Deleted",
      description: "The answer was removed from this question thread.",
    });
  }

  function handleAcceptAnswer(answer: MockAnswer) {
    const action = answer.isAccepted ? unacceptAnswer : acceptAnswer;
    const updatedAnswer = action(question.id, answer.id, question);
    if (!updatedAnswer) {
      sileo.error({
        title: "Status not updated",
        description: "Could not update the accepted answer status.",
      });
      return;
    }

    if (!answer.isAccepted) {
      const answerAuthor = getMockUserByFullName(answer.authorName);
      if (answerAuthor) {
        const rewardSummary = recordAnswerAccepted(answerAuthor.id, question.id, answer.id);
        if (rewardSummary.awarded && answerAuthor.id === currentUser.id) {
          sileo.success({
            title: "Reputation Updated",
            description: "You earned 10 points for an accepted answer.",
          });
        }
      }
    }

    sileo.success({
      title: answer.isAccepted ? "Accepted Status Removed" : "Answer Accepted",
      description: answer.isAccepted
        ? "This answer is no longer marked as the accepted solution."
        : "You accepted this answer as the correct solution.",
    });
  }

  function handleDeleteQuestion() {
    deleteQuestion(question.id);
    setQuestionDeleteOpen(false);
    sileo.success({
      title: "Question Deleted",
      description: "The question was removed from the community feed.",
    });
    router.replace("/questions");
    router.refresh();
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
          {/* ── Task 1: Top Primary Question Card ───────────────── */}
          <div className="bg-white/90 backdrop-blur-xl border border-slate-200/80 rounded-2xl p-6 sm:p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)] mb-6 relative overflow-hidden">
            {/* Title */}
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#082B63] leading-tight mb-3">
              {question.title}
            </h1>

            {/* Author Meta Row */}
            <div className="flex flex-wrap items-center gap-2.5 text-xs text-slate-500 mb-5">
              {questionAuthor ? (
                <Link
                  href={`/users/${questionAuthor.username}`}
                  className="flex items-center gap-2 hover:opacity-90 transition-opacity"
                >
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
                {/* Landing Page Style Upvote Button */}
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

                {/* Bookmark Toggle */}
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

                {/* Share Link */}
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

              {/* Author & Admin Action Buttons */}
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
                    className="h-8 px-2.5 text-xs font-mono text-rose-600 hover:bg-rose-50 rounded-xl transition-colors"
                    aria-label="Delete question"
                  >
                    <Trash size={15} className="mr-1" />
                    <span>Delete</span>
                  </Button>
                </div>
              )}
            </div>
          </div>

          {/* ── Task 2: Answers Section Header ──────────────────── */}
          <div id="answers-section" className="space-y-4 mb-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between pt-2">
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold text-[#082B63]">
                  Answers ({answerCount})
                </h2>
              </div>

              {/* Sort Dropdown & Pills */}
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

            {/* ── Task 3: Answer Cards List ─────────────────────── */}
            <div className="space-y-4">
              {sortedAnswers.length > 0 ? (
                sortedAnswers.map((answer) => {
                  const answerAuthor = getMockUserByFullName(answer.authorName);
                  const isAnswerAuthor =
                    answer.isOwner || answer.isMine || answer.authorName === currentUser.fullName;
                  const canEditAnswer = isAnswerAuthor || isAdmin;
                  const hasEditedAnswer = shouldShowEditedLabel(answer.createdAt, answer.updatedAt);
                  const isVerified = verifiedAnswerIds[answer.id] || answer.authorRole === "Instructor";
                  const isAccepted = Boolean(answer.isAccepted);
                  const upvoteCount = answerUpvotes[answer.id] ?? answer.upvotesCount;
                  const isAnswerUpvoted = answerUpvotes[answer.id] !== undefined && answerUpvotes[answer.id] > answer.upvotesCount;

                  return (
                    <div
                      key={answer.id}
                      className={cn(
                        "rounded-2xl p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] backdrop-blur-xl relative transition-all duration-200",
                        isVerified
                          ? "bg-white/95 border-2 border-blue-500/40 ring-1 ring-blue-500/20"
                          : isAccepted
                            ? "bg-white/95 border-2 border-emerald-500/40 ring-1 ring-emerald-500/20"
                            : "bg-white/90 border border-slate-200/80",
                      )}
                    >
                      {/* Highlight Top Status Badges */}
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                        <div className="flex flex-wrap items-center gap-2">
                          {/* Verified Instructor Answer Badge */}
                          {isVerified && (
                            <span className="bg-blue-600 text-white font-mono text-xs font-semibold px-3 py-1 rounded-full shadow-xs inline-flex items-center gap-1.5">
                              <SealCheck size={14} weight="fill" />
                              <span>Verified Instructor Answer</span>
                            </span>
                          )}

                          {/* Student Accepted Answer Badge */}
                          {isAccepted && (
                            <span className="bg-emerald-600 text-white font-mono text-xs font-semibold px-3 py-1 rounded-full shadow-xs inline-flex items-center gap-1.5">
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
                          {answerAuthor ? (
                            <Link href={`/users/${answerAuthor.username}`} className="transition hover:opacity-90">
                              <UserAvatar
                                name={answer.authorName}
                                imageUrl={answer.authorAvatarUrl}
                                size="md"
                                className="h-10 w-10 ring-1 ring-slate-200"
                                fallbackClassName="text-xs font-bold"
                              />
                            </Link>
                          ) : (
                            <UserAvatar
                              name={answer.authorName}
                              imageUrl={answer.authorAvatarUrl}
                              size="md"
                              className="h-10 w-10 ring-1 ring-slate-200"
                              fallbackClassName="text-xs font-bold"
                            />
                          )}

                          <div>
                            <div className="flex items-center gap-2">
                              {answerAuthor ? (
                                <Link
                                  href={`/users/${answerAuthor.username}`}
                                  className="font-semibold text-sm text-[#082B63] hover:text-blue-600 transition-colors"
                                >
                                  {answer.authorName}
                                </Link>
                              ) : (
                                <p className="font-semibold text-sm text-[#082B63]">{answer.authorName}</p>
                              )}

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

                            {hasEditedAnswer && (
                              <p className={cn("text-[11px] font-mono text-slate-400 mt-0.5", jetbrainsMono.className)}>
                                edited {answer.updatedAt}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Answer Body / Inline Edit Mode */}
                      {editingAnswerId === answer.id ? (
                        <div className="space-y-3 mb-4">
                          <textarea
                            value={editingAnswerContent}
                            onChange={(e) => setEditingAnswerContent(e.target.value)}
                            rows={8}
                            className="w-full rounded-xl border border-slate-200 bg-white p-3.5 font-mono text-xs text-slate-800 shadow-2xs focus:border-blue-600 focus:outline-none"
                          />
                          {editingAnswerError && (
                            <p className="text-xs font-medium text-rose-600">{editingAnswerError}</p>
                          )}
                          <div className="flex justify-end gap-2">
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={cancelAnswerEdit}
                              className="rounded-xl text-xs"
                            >
                              Cancel
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              onClick={handleSaveEditedAnswer}
                              className="rounded-xl bg-blue-600 text-white hover:bg-blue-700 text-xs"
                            >
                              Save Answer
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <div className="text-[14px] leading-relaxed text-slate-800 mb-5">
                          <MarkdownPreview source={answer.content} className="bg-transparent" />
                        </div>
                      )}

                      <Separator className="my-3.5 bg-slate-100" />

                      {/* Card Action Bar */}
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        {/* Left: Upvote tally */}
                        <button
                          type="button"
                          onClick={() => handleToggleAnswerUpvote(answer.id, answer.upvotesCount)}
                          className={cn(
                            "rounded-xl px-3 py-1.5 font-mono text-xs font-semibold transition-all inline-flex items-center gap-1.5 cursor-pointer border",
                            isAnswerUpvoted
                              ? "bg-orange-50 text-orange-600 border-orange-300 font-bold shadow-2xs"
                              : "bg-slate-50 hover:bg-orange-50 text-slate-700 hover:text-orange-600 border-slate-200 hover:border-orange-200",
                            jetbrainsMono.className,
                          )}
                        >
                          <ArrowUp size={13} className={cn(isAnswerUpvoted ? "text-orange-600" : "text-slate-500")} />
                          <span>{upvoteCount} votes</span>
                        </button>

                        {/* Right: Role-based actions */}
                        <div className="flex flex-wrap items-center gap-2">
                          {/* Question Author: Mark as Accepted */}
                          {isQuestionAuthor && (
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => handleAcceptAnswer(answer)}
                              className={cn(
                                "h-8 px-2.5 rounded-xl text-xs font-mono font-medium transition-colors",
                                isAccepted
                                  ? "text-emerald-700 hover:text-emerald-800 hover:bg-emerald-50"
                                  : "text-slate-500 hover:text-slate-800 hover:bg-slate-100",
                                jetbrainsMono.className,
                              )}
                            >
                              <CheckCircle size={14} weight={isAccepted ? "fill" : "regular"} className="mr-1" />
                              <span>{isAccepted ? "Unmark accepted" : "Mark as Accepted"}</span>
                            </Button>
                          )}

                          {/* Instructor: Verify Answer Toggle */}
                          {isInstructor && (
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => handleToggleVerifyAnswer(answer.id)}
                              className={cn(
                                "h-8 px-2.5 rounded-xl text-xs font-mono font-medium transition-colors",
                                isVerified
                                  ? "text-blue-700 hover:text-blue-800 hover:bg-blue-50"
                                  : "text-slate-500 hover:text-slate-800 hover:bg-slate-100",
                                jetbrainsMono.className,
                              )}
                            >
                              <SealCheck size={14} weight={isVerified ? "fill" : "regular"} className="mr-1 text-blue-600" />
                              <span>{isVerified ? "Unverify" : "Verify Answer"}</span>
                            </Button>
                          )}

                          {/* Answer Author / Admin: Edit & Delete */}
                          {canEditAnswer && (
                            <>
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() =>
                                  editingAnswerId === answer.id
                                    ? cancelAnswerEdit()
                                    : startEditAnswer(answer)
                                }
                                className="h-8 px-2 text-xs font-mono text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition-colors"
                              >
                                <NotePencil size={14} className="mr-1" />
                                <span>{editingAnswerId === answer.id ? "Cancel" : "Edit"}</span>
                              </Button>

                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() => setAnswerDeleteId(answer.id)}
                                className="h-8 px-2 text-xs font-mono text-rose-600 hover:bg-rose-50 rounded-xl transition-colors"
                              >
                                <Trash size={14} className="mr-1" />
                                <span>Delete</span>
                              </Button>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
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

          {/* ── Task 5: "Write an Answer" Editor ────────────────── */}
          <div className="bg-white/90 backdrop-blur-xl border border-slate-200/80 rounded-2xl p-6 sm:p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
            {/* Header */}
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-bold text-slate-900">
                  Write an Answer
                </h3>
                <span className={cn("font-mono text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md border border-slate-200/60 font-medium", jetbrainsMono.className)}>
                  MARKDOWN SUPPORTED
                </span>
              </div>

              {/* Landing Page Style Write / Preview Tab Switcher */}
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

            {/* Editor Textarea or Live Preview */}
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

              {/* Submit Row */}
              <div className="flex items-center justify-between pt-2">
                <p className={cn("text-[11px] font-mono text-slate-400 hidden sm:block", jetbrainsMono.className)}>
                  Tip: Use ```language for syntax highlighted code blocks
                </p>
                <button
                  type="button"
                  onClick={handleSubmitAnswer}
                  className="bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-semibold px-5 py-2.5 rounded-xl shadow-sm hover:shadow transition-all inline-flex items-center gap-2 cursor-pointer active:scale-[0.98] ml-auto text-sm"
                >
                  <PaperPlaneTilt size={16} weight="fill" />
                  <span>Post Answer</span>
                </button>
              </div>
            </div>
          </div>
        </main>

        {/* ── Right Sidebar ───────────────────────────────────── */}
        <aside className="hidden lg:block min-w-0 space-y-6">
          {/* Related Topics */}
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

          {/* Community Tips */}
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
