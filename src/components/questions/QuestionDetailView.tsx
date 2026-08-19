"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { sileo } from "sileo";
import {
  ArrowLeft,
  ArrowUp,
  BookmarkSimple,
  ChatCircleDots,
  CheckCircle,
  Clock,
  NotePencil,
  PaperPlaneTilt,
  SealCheck,
  ShareNetwork,
  Trash,
  User,
  WarningCircle,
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
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import { CortexMarkdownEditor } from "@/components/questions/CortexMarkdownEditor";
import { MarkdownPreview } from "@/components/questions/MarkdownPreview";
import { useNotificationStore } from "@/store/use-notification-store";
import { useQuestionStore } from "@/store/use-question-store";
import { useReputationStore } from "@/store/use-reputation-store";
import { getMockUserByFullName } from "@/lib/mock-users";

type QuestionDetailViewProps = {
  question: MockQuestion;
  currentUser: Pick<MockUser, "id" | "fullName" | "role" | "profileImageUrl">;
};

type AnswerSortMode = "top" | "newest";

const answerStarter = `You can explain your answer here.

Example:

\`\`\`js
const token = localStorage.getItem("token");
\`\`\`
`;

function getRoleLabel(role: MockUser["role"]) {
  if (role === "admin") {
    return "Admin";
  }

  if (role === "instructor") {
    return "Instructor";
  }

  return "Student";
}

function getResolvedQuestionStatus(question: MockQuestion): "Unanswered" | "Answered" | "Accepted Answer" {
  if (question.answers.some((answer) => answer.isAccepted)) {
    return "Accepted Answer";
  }

  if (question.answers.length > 0) {
    return "Answered";
  }

  return "Unanswered";
}

function getAnswerRoleBadge(answer: MockAnswer) {
  if (answer.authorRole === "Instructor") {
    return {
      label: "Verified Instructor",
      className: "bg-[#EAF2FF] text-[#082B63] border border-[#D7E6FB]",
      icon: <SealCheck size={13} weight="fill" className="text-[#0B3F8C]" />,
    };
  }

  if (answer.authorRole === "Admin") {
    return {
      label: "Admin",
      className: "bg-[#EEF2FF] text-[#312E81] border border-[#C7D2FE]",
      icon: <User size={13} className="text-[#312E81]" />,
    };
  }

  return {
    label: "Student",
    className: "bg-[#F8FAFC] text-[#082B63] border border-[#E9EEF5]",
    icon: <User size={13} className="text-[#1E73BE]" />,
  };
}

function shouldShowEditedLabel(createdAt?: string, updatedAt?: string) {
  return Boolean(updatedAt && updatedAt !== createdAt);
}

function sortAnswers(
  answers: MockAnswer[],
  sortMode: AnswerSortMode,
) {
  return [...answers].sort((left, right) => {
    if (left.isAccepted !== right.isAccepted) {
      return left.isAccepted ? -1 : 1;
    }

    if (sortMode === "top") {
      return right.upvotesCount - left.upvotesCount;
    }

    const rightTime = right.createdAtTimestamp ?? 0;
    const leftTime = left.createdAtTimestamp ?? 0;

    if (rightTime !== leftTime) {
      return rightTime - leftTime;
    }

    return 0;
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
  const [draftAnswer, setDraftAnswer] = useState(answerStarter);
  const [draftError, setDraftError] = useState<string | null>(null);
  const [editingAnswerId, setEditingAnswerId] = useState<string | null>(null);
  const [editingAnswerContent, setEditingAnswerContent] = useState("");
  const [editingAnswerError, setEditingAnswerError] = useState<string | null>(null);
  const [isSaved, setIsSaved] = useState(question.isSaved);
  const [isUpvoted, setIsUpvoted] = useState(false);
  const [recentAnswerId, setRecentAnswerId] = useState<string | null>(null);
  const [questionDeleteOpen, setQuestionDeleteOpen] = useState(false);
  const [answerDeleteId, setAnswerDeleteId] = useState<string | null>(null);
  const [answerSortMode, setAnswerSortMode] = useState<AnswerSortMode>("top");

  useEffect(() => {
    useReputationStore.persist.rehydrate();
    useNotificationStore.persist.rehydrate();
  }, []);

  const resolvedStatus = useMemo(() => getResolvedQuestionStatus(question), [question]);
  const answerCount = question.answers.length;
  const canEditQuestion =
    question.isMine || question.isOwner || question.authorName === currentUser.fullName;
  const canDeleteQuestion = canEditQuestion && question.id.startsWith("local-");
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

  function resetAnswerComposer() {
    setDraftAnswer(answerStarter);
    setDraftError(null);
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
        description: "We could not save your answer in the demo store.",
      });
      return;
    }

    setRecentAnswerId(createdAnswer.id);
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
        metadata: {
          badgeId: badge.id,
          questionId: question.id,
        },
      });
    });

    sileo.success({
      title: "Answer posted",
      description: "Your answer is now part of the discussion.",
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
    if (!editingAnswerId) {
      return;
    }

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
        description: "We could not save your answer changes.",
      });
      return;
    }

    cancelAnswerEdit();
    sileo.success({
      title: "Answer updated",
      description: "Your answer changes were saved.",
    });
  }

  function handleDeleteAnswer(answerId: string) {
    const deleted = deleteAnswer(question.id, answerId, question);

    if (!deleted) {
      sileo.error({
        title: "Answer not deleted",
        description: "We could not remove that answer from the demo discussion.",
      });
      return;
    }

    setAnswerDeleteId(null);
    if (editingAnswerId === answerId) {
      cancelAnswerEdit();
    }

    sileo.success({
      title: "Answer deleted",
      description: "Your answer was removed.",
    });
  }

  function handleAcceptAnswer(answer: MockAnswer) {
    const action = answer.isAccepted ? unacceptAnswer : acceptAnswer;
    const updatedAnswer = action(question.id, answer.id, question);

    if (!updatedAnswer) {
      sileo.error({
        title: "Answer status not updated",
        description: "We could not update the accepted-answer state.",
      });
      return;
    }

    if (!answer.isAccepted) {
      const answerAuthor = getMockUserByFullName(answer.authorName);

      if (answerAuthor) {
        const rewardSummary = recordAnswerAccepted(answerAuthor.id, question.id, answer.id);

        if (rewardSummary.awarded && answerAuthor.id === currentUser.id) {
          sileo.success({
            title: "Reputation updated",
            description: "You earned 25 points for an accepted answer.",
          });
        }

        rewardSummary.badgesEarned.forEach((badge) => {
          addNotification({
            userId: answerAuthor.id,
            type: "badge",
            title: "Badge earned",
            description: `You unlocked ${badge.name}.`,
            targetUrl: "/profile",
            actorId: currentUser.id,
            metadata: {
              badgeId: badge.id,
              questionId: question.id,
            },
          });

          if (answerAuthor.id === currentUser.id) {
            sileo.success({
              title: "Badge earned",
              description: `You unlocked ${badge.name}.`,
            });
          }
        });

        if (rewardSummary.awarded) {
          addNotification({
            userId: answerAuthor.id,
            type: "accepted_answer",
            title: "Answer accepted",
            description: `${question.authorName} marked your answer as the accepted solution.`,
            actorId: currentUser.id,
            targetUrl: `/questions/${question.id}`,
            metadata: {
              questionId: question.id,
            },
          });
        }
      }
    }

    sileo.success({
      title: answer.isAccepted ? "Accepted answer removed" : "Answer accepted",
      description: answer.isAccepted
        ? "This answer is no longer marked as the solution."
        : "This answer is now marked as the solution.",
    });
  }

  function handleDeleteQuestion() {
    const deleted = deleteQuestion(question.id);

    if (!deleted) {
      sileo.error({
        title: "Question not deleted",
        description: "Only local demo questions can be removed safely.",
      });
      return;
    }

    setQuestionDeleteOpen(false);
    sileo.success({
      title: "Question deleted",
      description: "Your question was removed from the demo feed.",
    });
    router.replace("/questions");
    router.refresh();
  }

  return (
    <div className="w-full max-w-none space-y-6">
      {/* Back button */}
      <div>
        <Button
          asChild
          variant="ghost"
          size="sm"
          className="h-8 -ml-2 text-muted-foreground hover:text-foreground"
        >
          <Link href="/questions">
            <ArrowLeft size={16} className="mr-1.5" />
            <span>Back to Questions</span>
          </Link>
        </Button>
      </div>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_280px]">
        <main className="min-w-0">
          {/* Task 1: The Unified Question Card */}
          <div className="bg-card border border-border shadow-sm rounded-xl p-6 md:p-8 mb-8">
            {/* Title */}
            <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl leading-tight">
              {question.title}
            </h1>

            {/* Meta Row: [Avatar] Name • asked 2 hours ago */}
            <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              {questionAuthor ? (
                <Link
                  href={`/users/${questionAuthor.username}`}
                  className="flex items-center gap-2 hover:opacity-90"
                >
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
              <span>asked {question.createdAt}</span>
              {hasEditedQuestion ? (
                <>
                  <span>•</span>
                  <span>updated {question.updatedAt}</span>
                </>
              ) : null}
              {resolvedStatus === "Accepted Answer" ? (
                <>
                  <span>•</span>
                  <span className="inline-flex items-center gap-1 font-medium text-primary">
                    <SealCheck size={13} weight="fill" />
                    Resolved
                  </span>
                </>
              ) : null}
            </div>

            {/* Task 2: Question Body (max-w-4xl leading-relaxed) */}
            <div className="max-w-4xl pt-5 text-[15px] leading-relaxed text-foreground/90">
              <MarkdownPreview source={question.content} className="bg-transparent" />
            </div>

            {/* Task 3: Tags (shadcn/ui Badge in flex flex-wrap gap-2 mt-6 mb-6) */}
            <div className="flex flex-wrap gap-2 mt-6 mb-6">
              {question.tags.map((tag) => (
                <Badge
                  key={tag}
                  variant="secondary"
                  className="font-normal text-muted-foreground hover:text-foreground"
                >
                  {tag}
                </Badge>
              ))}
            </div>

            {/* Task 4: Separator right above the action bar */}
            <Separator className="my-4" />

            {/* Action Bar (Upvote, Answer, Saved, Share, Edit) */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsUpvoted((value) => !value)}
                  className={`h-8 px-2.5 text-xs text-muted-foreground hover:text-foreground ${
                    isUpvoted ? "text-primary font-semibold" : ""
                  }`}
                  aria-label={isUpvoted ? "Remove upvote" : "Upvote question"}
                >
                  <ArrowUp size={15} className="mr-1" />
                  <span>Upvote ({question.upvotesCount + (isUpvoted ? 1 : 0)})</span>
                </Button>

                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  asChild
                  className="h-8 px-2.5 text-xs text-muted-foreground hover:text-foreground"
                >
                  <a href="#answers-section">
                    <ChatCircleDots size={15} className="mr-1" />
                    <span>Answer</span>
                  </a>
                </Button>

                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsSaved((value) => !value)}
                  className="h-8 px-2.5 text-xs text-muted-foreground hover:text-foreground"
                  aria-label={isSaved ? "Remove saved question" : "Save question"}
                >
                  <BookmarkSimple
                    size={15}
                    weight={isSaved ? "fill" : "regular"}
                    className={`mr-1 ${isSaved ? "text-orange-500" : ""}`}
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
                  className="h-8 px-2.5 text-xs text-muted-foreground hover:text-foreground"
                  aria-label="Share question"
                >
                  <ShareNetwork size={15} className="mr-1" />
                  <span>Share</span>
                </Button>
              </div>

              {/* Owner Actions */}
              {canEditQuestion ? (
                <div className="flex items-center gap-1">
                  <Button
                    asChild
                    variant="ghost"
                    size="sm"
                    className="h-8 px-2.5 text-xs text-muted-foreground hover:text-foreground"
                  >
                    <Link href={`/questions/${question.id}/edit`}>
                      <NotePencil size={15} className="mr-1" />
                      <span>Edit</span>
                    </Link>
                  </Button>

                  {canDeleteQuestion ? (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setQuestionDeleteOpen(true)}
                      className="h-8 px-2.5 text-xs text-destructive hover:bg-destructive/10 hover:text-destructive"
                      aria-label="Delete question"
                    >
                      <Trash size={15} className="mr-1" />
                      <span>Delete</span>
                    </Button>
                  ) : null}
                </div>
              ) : null}
            </div>
          </div>

          {/* Answers Section */}
          <div id="answers-section" className="space-y-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-xl font-bold text-foreground">
                  {answerCount} {answerCount === 1 ? "Answer" : "Answers"}
                </h2>
              </div>

              <div className="flex items-center gap-2">
                <div className="hidden rounded-lg bg-muted/60 p-0.5 sm:flex">
                  {[
                    { id: "top", label: "Top" },
                    { id: "newest", label: "Newest" },
                  ].map((item) => (
                    <Button
                      key={item.id}
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setAnswerSortMode(item.id as AnswerSortMode)}
                      className={`h-7 px-3 text-xs font-medium ${
                        answerSortMode === item.id
                          ? "bg-background text-foreground shadow-xs"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                      aria-pressed={answerSortMode === item.id}
                    >
                      {item.label}
                    </Button>
                  ))}
                </div>

                <div className="sm:hidden">
                  <Select
                    value={answerSortMode}
                    onValueChange={(value) => setAnswerSortMode(value as AnswerSortMode)}
                  >
                    <SelectTrigger className="h-8 min-w-[130px] rounded-lg text-xs">
                      <SelectValue placeholder="Sort answers" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="top">Top</SelectItem>
                      <SelectItem value="newest">Newest</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              {sortedAnswers.length > 0 ? (
                sortedAnswers.map((answer, index) => {
                  const roleBadge = getAnswerRoleBadge(answer);
                  const answerAuthor = getMockUserByFullName(answer.authorName);
                  const canEditAnswer =
                    answer.isOwner || answer.isMine || answer.authorName === currentUser.fullName;
                  const canAcceptAnswer = canEditQuestion;
                  const hasEditedAnswer = shouldShowEditedLabel(answer.createdAt, answer.updatedAt);

                  return (
                    <Card
                      key={answer.id}
                      className={[
                        "overflow-hidden rounded-2xl border border-[#E9EEF5] bg-white py-0 shadow-sm ring-0",
                        recentAnswerId === answer.id ? "cortex-pop" : "cortex-enter-soft",
                      ].join(" ")}
                      style={{ animationDelay: `${Math.min(index, 5) * 45}ms` }}
                    >
                      <div
                        className="h-1.5"
                        style={{
                          backgroundColor: answer.isAccepted
                            ? "#0B3F8C"
                            : answer.authorRole === "Instructor"
                              ? "#1E73BE"
                              : "#6FA8DC",
                        }}
                      />

                      <CardContent className="space-y-4 px-5 py-5">
                        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                          <div className="flex items-start gap-3">
                            {answerAuthor ? (
                              <Link href={`/users/${answerAuthor.username}`} className="transition hover:opacity-90">
                                <UserAvatar
                                  name={answer.authorName}
                                  imageUrl={answer.authorAvatarUrl}
                                  size="md"
                                  className="h-11 w-11"
                                  fallbackClassName="text-xs font-bold"
                                />
                              </Link>
                            ) : (
                              <UserAvatar
                                name={answer.authorName}
                                imageUrl={answer.authorAvatarUrl}
                                size="md"
                                className="h-11 w-11"
                                fallbackClassName="text-xs font-bold"
                              />
                            )}
                            <div className="space-y-2">
                              <div className="flex flex-wrap items-center gap-2">
                                {answerAuthor ? (
                                  <Link
                                    href={`/users/${answerAuthor.username}`}
                                    className="font-semibold text-[#082B63] hover:text-[#0B3F8C] hover:underline"
                                  >
                                    {answer.authorName}
                                  </Link>
                                ) : (
                                  <p className="font-semibold text-[#082B63]">{answer.authorName}</p>
                                )}
                                <span
                                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${roleBadge.className}`}
                                >
                                  {roleBadge.icon}
                                  {roleBadge.label}
                                </span>
                                {answer.isAccepted ? (
                                  <span className="inline-flex items-center gap-1 rounded-full bg-[#0B3F8C] px-2.5 py-1 text-xs font-semibold text-white">
                                    <CheckCircle size={13} weight="fill" />
                                    Accepted Answer
                                  </span>
                                ) : null}
                              </div>

                              <div className="flex flex-wrap items-center gap-3 text-xs text-[#1F2937]/58">
                                <span className="inline-flex items-center gap-1">
                                  <Clock size={13} className="text-[#1E73BE]" />
                                  Posted {answer.createdAt}
                                </span>
                                {hasEditedAnswer ? (
                                  <span className="inline-flex items-center gap-1">
                                    <NotePencil size={13} className="text-[#F58220]" />
                                    Updated {answer.updatedAt}
                                  </span>
                                ) : null}
                              </div>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <span className="inline-flex items-center gap-1 rounded-xl bg-[#F8FAFC] px-3 py-2 text-sm text-[#1F2937]/68">
                              <ArrowUp size={15} className="text-[#1E73BE]" />
                              {answer.upvotesCount} votes
                            </span>

                            {canAcceptAnswer ? (
                              <Button
                                type="button"
                                variant="outline"
                                onClick={() => handleAcceptAnswer(answer)}
                                className={`h-9 rounded-xl px-3 transition ${
                                  answer.isAccepted
                                    ? "border-[#D7E6FB] bg-[#EAF2FF] text-[#082B63] hover:bg-[#DCEBFF]"
                                    : "border-[#E9EEF5] bg-white text-[#082B63] hover:bg-[#EAF2FF]"
                                }`}
                                aria-label={answer.isAccepted ? "Unmark accepted answer" : "Mark answer as accepted"}
                              >
                                <SealCheck size={15} />
                                <span>{answer.isAccepted ? "Unmark accepted" : "Mark as accepted"}</span>
                              </Button>
                            ) : null}

                            {canEditAnswer ? (
                              <Button
                                type="button"
                                variant="outline"
                                onClick={() =>
                                  editingAnswerId === answer.id
                                    ? cancelAnswerEdit()
                                    : startEditAnswer(answer)
                                }
                                className="h-9 rounded-xl border-[#E9EEF5] bg-white px-3 text-[#082B63] transition hover:bg-[#E9EEF5]/60"
                                aria-label={editingAnswerId === answer.id ? "Cancel answer editing" : "Edit answer"}
                              >
                                <NotePencil size={15} />
                                <span>{editingAnswerId === answer.id ? "Cancel" : "Edit Answer"}</span>
                              </Button>
                            ) : null}

                            {canEditAnswer ? (
                              <Button
                                type="button"
                                variant="outline"
                                onClick={() => setAnswerDeleteId(answer.id)}
                                className="h-9 rounded-xl border-[#F5D0D0] bg-white px-3 text-[#B42318] transition hover:bg-[#FFF5F5]"
                                aria-label="Delete answer"
                              >
                                <Trash size={15} />
                                <span>Delete</span>
                              </Button>
                            ) : null}
                          </div>
                        </div>

                        {editingAnswerId === answer.id ? (
                          <div className="space-y-3">
                            <CortexMarkdownEditor
                              value={editingAnswerContent}
                              onChange={setEditingAnswerContent}
                              minHeight={240}
                              mode="compact"
                            />
                            {editingAnswerError ? (
                              <p className="text-xs font-medium text-[#F58220]">{editingAnswerError}</p>
                            ) : null}
                            <div className="flex justify-end gap-3">
                              <Button
                                type="button"
                                variant="outline"
                                onClick={cancelAnswerEdit}
                                className="h-10 rounded-xl border-[#E9EEF5] bg-white px-4 text-[#082B63] hover:bg-[#E9EEF5]/60"
                              >
                                Cancel
                              </Button>
                              <Button
                                type="button"
                                onClick={handleSaveEditedAnswer}
                                className="h-10 rounded-xl bg-[#0B3F8C] px-4 text-white hover:bg-[#082B63]"
                              >
                                Save Answer
                              </Button>
                            </div>
                          </div>
                        ) : (
                          <MarkdownPreview source={answer.content} className="bg-[#FCFDFE]" />
                        )}
                      </CardContent>
                    </Card>
                  );
                })
              ) : (
                <Card className="rounded-2xl border border-dashed border-[#D7E6FB] bg-[#FBFDFF] py-0 shadow-none ring-0">
                  <CardContent className="px-5 py-8">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EAF2FF] text-[#0B3F8C]">
                      <ChatCircleDots size={22} weight="fill" />
                    </div>
                    <p className="mt-4 text-base font-semibold text-[#082B63]">No answers yet</p>
                    <p className="mt-2 max-w-2xl text-sm leading-7 text-[#1F2937]/68">
                      Be the first to help this learner.
                    </p>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>

          <Card className="cortex-enter cortex-delay-2 rounded-2xl border border-[#E9EEF5] bg-white py-0 shadow-sm ring-0">
            <CardHeader className="border-b border-[#E9EEF5] px-5 py-5">
              <CardTitle className="text-xl font-semibold text-[#082B63]">
                Write an answer
              </CardTitle>
              <p className="text-sm text-[#1F2937]/68">
                Answer with Markdown formatting, explanations, and code snippets.
              </p>
            </CardHeader>
            <CardContent className="space-y-4 px-5 py-5">
              <CortexMarkdownEditor
                value={draftAnswer}
                onChange={setDraftAnswer}
                placeholder="You can explain your answer here."
                minHeight={300}
                label="Write an answer"
                description="Answer with Markdown formatting, explanations, and code snippets."
                tips={["Use triple backticks for code blocks"]}
                error={draftError ?? undefined}
                mode="compact"
              />
              <div className="flex justify-end">
                <Button
                  type="button"
                  onClick={handleSubmitAnswer}
                  className="h-11 rounded-xl bg-[#0B3F8C] px-5 text-white hover:bg-[#082B63]"
                >
                  <PaperPlaneTilt size={18} />
                  <span>Post Answer</span>
                </Button>
              </div>
            </CardContent>
          </Card>
        </main>

        <aside className="hidden lg:block min-w-0 space-y-6 text-foreground">
          {/* Related Topics — Borderless list */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Related Topics
            </h3>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {relatedTopics.map((topic) => (
                <span
                  key={topic}
                  className="rounded-md bg-muted/60 px-2 py-0.5 text-xs text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  {topic}
                </span>
              ))}
            </div>
          </div>

          {/* Soft Community Tips Callout */}
          <div className="rounded-xl bg-amber-500/10 p-4 text-amber-900 dark:text-amber-200">
            <div className="flex items-start gap-2.5">
              <WarningCircle size={18} weight="fill" className="shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
              <div className="space-y-1">
                <h4 className="text-xs font-bold uppercase tracking-wider">
                  Community Tips
                </h4>
                <div className="space-y-1.5 pt-1">
                  {communityTips.map((tip) => (
                    <p key={tip} className="text-xs leading-relaxed opacity-90">
                      • {tip}
                    </p>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </aside>
      </div>

      <AlertDialog open={questionDeleteOpen} onOpenChange={setQuestionDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-[rgb(245_130_32_/_0.10)] text-[#F58220]">
              <WarningCircle size={22} weight="fill" />
            </div>
            <AlertDialogTitle>Delete this question?</AlertDialogTitle>
            <AlertDialogDescription>
              This will remove the question and its answers from your local demo data.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction asChild>
              <Button
                type="button"
                onClick={handleDeleteQuestion}
                className="rounded-xl bg-[#B42318] text-white hover:bg-[#912018]"
              >
                Delete
              </Button>
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={Boolean(answerDeleteId)} onOpenChange={(open) => setAnswerDeleteId(open ? answerDeleteId : null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-[rgb(245_130_32_/_0.10)] text-[#F58220]">
              <WarningCircle size={22} weight="fill" />
            </div>
            <AlertDialogTitle>Delete this answer?</AlertDialogTitle>
            <AlertDialogDescription>
              This will remove the answer from your local demo discussion.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction asChild>
              <Button
                type="button"
                onClick={() => {
                  if (answerDeleteId) {
                    handleDeleteAnswer(answerDeleteId);
                  }
                }}
                className="rounded-xl bg-[#B42318] text-white hover:bg-[#912018]"
              >
                Delete
              </Button>
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
