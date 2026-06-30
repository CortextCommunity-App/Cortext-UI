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
  Eye,
  NotePencil,
  PaperPlaneTilt,
  SealCheck,
  ShareNetwork,
  Tag,
  Trash,
  User,
  WarningCircle,
} from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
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

function getQuestionStatusClasses(status: ReturnType<typeof getResolvedQuestionStatus>) {
  if (status === "Accepted Answer") {
    return "bg-[#0B3F8C] text-white";
  }

  if (status === "Answered") {
    return "bg-[#EAF2FF] text-[#082B63]";
  }

  return "bg-[#FFF4E8] text-[#F58220]";
}

function getQuestionStatusAccent(status: ReturnType<typeof getResolvedQuestionStatus>) {
  if (status === "Accepted Answer") {
    return "#0B3F8C";
  }

  if (status === "Answered") {
    return "#1E73BE";
  }

  return "#F58220";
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
    <div className="cortex-enter w-full max-w-none space-y-5">
      <div className="cortex-enter-soft flex flex-wrap items-center justify-between gap-3">
        <Button
          asChild
          variant="outline"
          className="h-11 rounded-xl border-[#E9EEF5] bg-white px-4 text-[#082B63] hover:bg-[#E9EEF5]/60"
        >
          <Link href="/questions">
            <ArrowLeft size={18} />
            <span>Back to Questions</span>
          </Link>
        </Button>
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
        <main className="min-w-0 space-y-5">
          <Card className="cortex-enter overflow-hidden rounded-2xl border border-[#E9EEF5] bg-white py-0 shadow-sm ring-0">
            <div className="h-1.5" style={{ backgroundColor: getQuestionStatusAccent(resolvedStatus) }} />
            <CardHeader className="border-b border-[#E9EEF5] px-5 py-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0 space-y-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center rounded-xl px-3 py-1 text-xs font-semibold ${getQuestionStatusClasses(resolvedStatus)}`}
                    >
                      {resolvedStatus === "Accepted Answer" ? (
                        <SealCheck size={14} weight="fill" className="mr-1.5" />
                      ) : null}
                      {resolvedStatus}
                    </span>
                    <span className="inline-flex items-center rounded-xl bg-[#F8FAFC] px-3 py-1 text-xs font-medium text-[#082B63]">
                      {question.course}
                    </span>
                    <span className="inline-flex items-center rounded-xl bg-[#F8FAFC] px-3 py-1 text-xs font-medium text-[#082B63]">
                      {question.topic}
                    </span>
                  </div>

                  <CardTitle className="max-w-4xl break-words text-2xl font-semibold tracking-[-0.03em] text-[#082B63] sm:text-3xl">
                    {question.title}
                  </CardTitle>

                  <div className="flex flex-wrap items-center gap-3 text-sm text-[#1F2937]/68">
                    <div className="flex items-center gap-3">
                      {questionAuthor ? (
                        <Link href={`/users/${questionAuthor.username}`} className="transition hover:opacity-90">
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
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          {questionAuthor ? (
                            <Link
                              href={`/users/${questionAuthor.username}`}
                              className="font-semibold text-[#082B63] hover:text-[#0B3F8C] hover:underline"
                            >
                              {question.authorName}
                            </Link>
                          ) : (
                            <span className="font-semibold text-[#082B63]">{question.authorName}</span>
                          )}
                          <span className="inline-flex items-center gap-1 rounded-full border border-[#E9EEF5] bg-[#F8FAFC] px-2.5 py-1 text-xs font-medium text-[#082B63]">
                            <User size={12} />
                            {question.authorRole}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-3 text-xs text-[#1F2937]/58">
                          <span className="inline-flex items-center gap-1">
                            <Clock size={13} className="text-[#1E73BE]" />
                            Asked {question.createdAt}
                          </span>
                          {hasEditedQuestion ? (
                            <span className="inline-flex items-center gap-1">
                              <NotePencil size={13} className="text-[#F58220]" />
                              Updated {question.updatedAt}
                            </span>
                          ) : null}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex w-full flex-wrap gap-2 sm:w-auto sm:justify-end">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setIsUpvoted((value) => !value)}
                    className="h-10 rounded-xl border-[#E9EEF5] bg-white px-4 text-[#082B63] transition hover:bg-[#EAF2FF]"
                    aria-label={isUpvoted ? "Remove upvote" : "Upvote question"}
                  >
                    <ArrowUp size={16} />
                    <span>{isUpvoted ? "Upvoted" : "Upvote"}</span>
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setIsSaved((value) => !value)}
                    className="h-10 rounded-xl border-[#E9EEF5] bg-white px-4 text-[#082B63] transition hover:bg-[#FFF8F0]"
                    aria-label={isSaved ? "Remove saved question" : "Save question"}
                  >
                    <BookmarkSimple
                      size={16}
                      weight={isSaved ? "fill" : "regular"}
                      className={isSaved ? "text-[#F58220]" : undefined}
                    />
                    <span>{isSaved ? "Saved" : "Save"}</span>
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    className="h-10 rounded-xl border-[#E9EEF5] bg-white px-4 text-[#082B63] transition hover:bg-[#E9EEF5]/60"
                    aria-label="Share question"
                  >
                    <ShareNetwork size={16} />
                    <span>Share</span>
                  </Button>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap gap-2">
                {question.tags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1 rounded-xl border border-[#E9EEF5] bg-[#F8FAFC] px-3 py-1.5 text-xs font-medium text-[#082B63]"
                  >
                    <Tag size={12} />
                    {tag}
                  </span>
                ))}
              </div>
            </CardHeader>

            <CardContent className="space-y-5 px-5 py-5">
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                <div className="rounded-2xl border border-[#E9EEF5] bg-[#F8FAFC] px-4 py-3">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#0B3F8C]/60">
                    Votes
                  </p>
                  <p className="mt-2 flex items-center gap-2 text-lg font-semibold text-[#082B63]">
                    <ArrowUp size={18} className="text-[#1E73BE]" />
                    {question.upvotesCount}
                  </p>
                </div>
                <div className="rounded-2xl border border-[#E9EEF5] bg-[#F8FAFC] px-4 py-3">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#0B3F8C]/60">
                    Views
                  </p>
                  <p className="mt-2 flex items-center gap-2 text-lg font-semibold text-[#082B63]">
                    <Eye size={18} className="text-[#1E73BE]" />
                    {question.viewsCount}
                  </p>
                </div>
                <div className="rounded-2xl border border-[#E9EEF5] bg-[#F8FAFC] px-4 py-3">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#0B3F8C]/60">
                    Answers
                  </p>
                  <p className="mt-2 flex items-center gap-2 text-lg font-semibold text-[#082B63]">
                    <ChatCircleDots size={18} className="text-[#1E73BE]" />
                    {answerCount}
                  </p>
                </div>
                <div className="rounded-2xl border border-[#E9EEF5] bg-[#F8FAFC] px-4 py-3">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#0B3F8C]/60">
                    Status
                  </p>
                  <p className="mt-2 flex items-center gap-2 text-lg font-semibold text-[#082B63]">
                    <SealCheck size={18} className="text-[#0B3F8C]" />
                    {resolvedStatus}
                  </p>
                </div>
              </div>

              <MarkdownPreview source={question.content} className="bg-white" />

              {canEditQuestion ? (
                <div className="rounded-2xl border border-[#E9EEF5] bg-[#F8FAFC] px-4 py-4">
                  <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                    <div>
                      <h2 className="text-sm font-semibold uppercase tracking-[0.18em] text-[#0B3F8C]">
                        Owner Actions
                      </h2>
                      <p className="mt-1 text-sm text-[#1F2937]/68">
                        Manage this question from the local demo discussion.
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <Button
                        asChild
                        variant="outline"
                        className="h-10 rounded-xl border-[#E9EEF5] bg-white px-4 text-[#082B63] transition hover:bg-[#E9EEF5]/60"
                      >
                        <Link href={`/questions/${question.id}/edit`}>
                          <NotePencil size={16} />
                          <span>Edit Question</span>
                        </Link>
                      </Button>

                      <Button
                        type="button"
                        variant="outline"
                        disabled={!canDeleteQuestion}
                        onClick={() => setQuestionDeleteOpen(true)}
                        className="h-10 rounded-xl border-[#F5D0D0] bg-white px-4 text-[#B42318] transition hover:bg-[#FFF5F5] disabled:cursor-not-allowed disabled:border-[#E9EEF5] disabled:text-[#1F2937]/45"
                        aria-label="Delete question"
                      >
                        <Trash size={16} />
                        <span>Delete Question</span>
                      </Button>
                    </div>
                  </div>

                  {!canDeleteQuestion ? (
                    <p className="mt-3 text-xs text-[#1F2937]/58">
                      Seed questions are read-only in this demo and cannot be deleted safely.
                    </p>
                  ) : null}
                </div>
              ) : null}
            </CardContent>
          </Card>

          <Card className="cortex-enter cortex-delay-1 rounded-2xl border border-[#E9EEF5] bg-white py-0 shadow-sm ring-0">
            <CardHeader className="border-b border-[#E9EEF5] px-5 py-5">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div>
                  <CardTitle className="text-xl font-semibold text-[#082B63]">
                    Answers
                  </CardTitle>
                  <p className="mt-1 text-sm text-[#1F2937]/68">
                    {answerCount} {answerCount === 1 ? "answer" : "answers"} in this discussion
                  </p>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <div className="hidden rounded-2xl border border-[#E9EEF5] bg-[#F8FAFC] p-1 sm:flex">
                    {[
                      { id: "top", label: "Top" },
                      { id: "newest", label: "Newest" },
                    ].map((item) => (
                      <Button
                        key={item.id}
                        type="button"
                        variant="ghost"
                        onClick={() => setAnswerSortMode(item.id as AnswerSortMode)}
                        className={`h-9 rounded-xl px-4 text-sm ${
                          answerSortMode === item.id
                            ? "bg-white text-[#082B63] shadow-sm"
                            : "text-[#1F2937]/68 hover:bg-white/80 hover:text-[#082B63]"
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
                      <SelectTrigger className="h-10 min-w-[160px] rounded-xl border-[#E9EEF5] bg-white text-[#082B63]">
                        <SelectValue placeholder="Sort answers" />
                      </SelectTrigger>
                      <SelectContent className="rounded-xl border border-[#E9EEF5] bg-white p-1 shadow-xl">
                        <SelectItem value="top">Top</SelectItem>
                        <SelectItem value="newest">Newest</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
            </CardHeader>

            <CardContent className="space-y-4 px-5 py-5">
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
            </CardContent>
          </Card>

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

        <aside className="min-w-0 space-y-5">
          <Card className="cortex-enter cortex-delay-1 rounded-2xl border border-[#E9EEF5] bg-white py-0 shadow-sm ring-0">
            <CardHeader className="border-b border-[#E9EEF5] px-5 py-5">
              <CardTitle className="text-lg font-semibold text-[#082B63]">
                Question Summary
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 px-5 py-5 text-sm text-[#1F2937]/72">
              <div className="rounded-xl border border-[#E9EEF5] bg-[#F8FAFC] px-4 py-3">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#0B3F8C]/60">
                  Status
                </p>
                <p className="mt-2 font-semibold text-[#082B63]">{resolvedStatus}</p>
              </div>
              <div className="rounded-xl border border-[#E9EEF5] bg-[#F8FAFC] px-4 py-3">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#0B3F8C]/60">
                  Asked
                </p>
                <p className="mt-2 font-semibold text-[#082B63]">{question.createdAt}</p>
              </div>
              <div className="rounded-xl border border-[#E9EEF5] bg-[#F8FAFC] px-4 py-3">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#0B3F8C]/60">
                  Last updated
                </p>
                <p className="mt-2 font-semibold text-[#082B63]">
                  {hasEditedQuestion ? question.updatedAt : "Not edited yet"}
                </p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-[#E9EEF5] bg-[#F8FAFC] px-4 py-3">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#0B3F8C]/60">
                    Views
                  </p>
                  <p className="mt-2 font-semibold text-[#082B63]">{question.viewsCount}</p>
                </div>
                <div className="rounded-xl border border-[#E9EEF5] bg-[#F8FAFC] px-4 py-3">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#0B3F8C]/60">
                    Answers
                  </p>
                  <p className="mt-2 font-semibold text-[#082B63]">{answerCount}</p>
                </div>
              </div>
              <div className="rounded-xl border border-[#E9EEF5] bg-[#F8FAFC] px-4 py-3">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#0B3F8C]/60">
                  Tags
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {question.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-xl border border-[#E9EEF5] bg-white px-3 py-1 text-xs font-medium text-[#082B63]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="cortex-enter cortex-delay-2 rounded-2xl border border-[#E9EEF5] bg-white py-0 shadow-sm ring-0">
            <CardHeader className="border-b border-[#E9EEF5] px-5 py-5">
              <CardTitle className="text-lg font-semibold text-[#082B63]">
                Related Topics
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 px-5 py-5">
              <div className="flex flex-wrap gap-2">
                {relatedTopics.map((topic) => (
                  <span
                    key={topic}
                    className="rounded-xl border border-[#E9EEF5] bg-[#F8FAFC] px-3 py-1.5 text-xs font-medium text-[#082B63]"
                  >
                    {topic}
                  </span>
                ))}
              </div>

              <div className="rounded-2xl border border-[#FFF0E0] bg-[#FFF8F0] px-4 py-4">
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 flex h-9 w-9 items-center justify-center rounded-xl bg-white text-[#F58220]">
                    <WarningCircle size={18} weight="fill" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-[#082B63]">Community tips</h3>
                    <div className="mt-2 space-y-2">
                      {communityTips.map((tip) => (
                        <p key={tip} className="text-sm leading-6 text-[#1F2937]/72">
                          {tip}
                        </p>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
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
