"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Question } from "@phosphor-icons/react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { MockUser } from "@/lib/mock-users";
import {
  mockQuestions,
  popularTopics,
  questionTopics,
  topContributors,
} from "@/lib/mock-questions";
import { QuestionCard } from "@/components/questions/QuestionCard";
import { QuestionFilters } from "@/components/questions/QuestionFilters";
import { QuestionsRightPanel } from "@/components/questions/QuestionsRightPanel";
import { getMergedQuestions, useQuestionStore } from "@/store/use-question-store";
import { useReputationStore } from "@/store/use-reputation-store";

type QuestionsFeedProps = {
  currentUser: Pick<MockUser, "id" | "fullName" | "role" | "stats">;
};

const emptyMessages: Record<string, string> = {
  Latest: "No questions match the current search or topic filter yet.",
  Unanswered: "No unanswered questions match the current search or topic filter yet.",
  Answered: "No answered questions match the current search or topic filter yet.",
  Popular: "No popular questions match the current search or topic filter yet.",
  "Needs Attention": "No questions currently need attention. Great job keeping the community supported!",
};

export function QuestionsFeed({ currentUser }: QuestionsFeedProps) {
  const isInstructor =
    typeof currentUser.role === "string" &&
    currentUser.role.toLowerCase() === "instructor";
  const isAdmin =
    typeof currentUser.role === "string" &&
    currentUser.role.toLowerCase() === "admin";

  const [activeTab, setActiveTab] = useState("Latest");
  const [activeTopic, setActiveTopic] = useState<string | null>(null);
  const [savedOverrides, setSavedOverrides] = useState<Record<string, boolean>>({});
  const [endorsedOverrides, setEndorsedOverrides] = useState<Record<string, boolean>>({});
  const persistedQuestions = useQuestionStore((state) => state.questions);
  const deletedQuestionIds = useQuestionStore((state) => state.deletedQuestionIds);
  const hasHydrated = useQuestionStore((state) => state.hasHydrated);
  const reputationHydrated = useReputationStore((state) => state.hasHydrated);
  useReputationStore((state) => state.userStates[currentUser.id]);

  useEffect(() => {
    useQuestionStore.persist.rehydrate();
    useReputationStore.persist.rehydrate();
  }, []);

  const questions = useMemo(() => {
    const mergedQuestions = hasHydrated
      ? getMergedQuestions(persistedQuestions, mockQuestions, deletedQuestionIds)
      : mockQuestions.filter((q) => !deletedQuestionIds?.includes(q.id));

    return mergedQuestions.map((question) => {
      let q = question;
      if (q.id in savedOverrides) {
        q = { ...q, isSaved: savedOverrides[q.id] };
      }
      if (q.id in endorsedOverrides) {
        const isEndorsed = endorsedOverrides[q.id];
        q = {
          ...q,
          status: isEndorsed ? "Instructor Verified" : q.status === "Instructor Verified" ? "Open" : q.status,
        };
      }
      return q;
    });
  }, [deletedQuestionIds, endorsedOverrides, hasHydrated, persistedQuestions, savedOverrides]);

  const filteredQuestions = useMemo(() => {
    const list = [...questions];

    if (activeTab === "Popular") {
      list.sort((left, right) => {
        const leftScore = left.upvotesCount * 2 + left.viewsCount;
        const rightScore = right.upvotesCount * 2 + right.viewsCount;
        return rightScore - leftScore;
      });
    } else if (activeTab === "Needs Attention") {
      // Needs attention: questions with 0 answers or waiting longest
      list.sort((left, right) => {
        // Prioritize 0 answers first
        if (left.answersCount === 0 && right.answersCount > 0) return -1;
        if (right.answersCount === 0 && left.answersCount > 0) return 1;
        const leftTime = left.createdAtTimestamp ?? 0;
        const rightTime = right.createdAtTimestamp ?? 0;
        return leftTime - rightTime; // Oldest waiting first
      });
    }

    return list.filter((question) => {
      const matchesTab =
        activeTab === "Latest" ||
        (activeTab === "Unanswered" &&
          (question.status === "Open" || question.status === "Unanswered")) ||
        (activeTab === "Answered" &&
          (
            question.status === "Answered" ||
            question.status === "Instructor Verified" ||
            question.status === "Accepted Answer"
          )) ||
        activeTab === "Popular" ||
        (activeTab === "Needs Attention" &&
          (question.answersCount === 0 ||
            question.status === "Open" ||
            question.status === "Unanswered"));

      const matchesTopic =
        activeTopic === null ||
        question.tags.some((tag) => tag.toLowerCase() === activeTopic.toLowerCase());

      return matchesTab && matchesTopic;
    });
  }, [activeTab, activeTopic, questions]);

  function handleToggleSaved(id: string) {
    const currentQuestion = questions.find((question) => question.id === id);

    if (!currentQuestion) {
      return;
    }

    setSavedOverrides((current) => ({
      ...current,
      [id]: !currentQuestion.isSaved,
    }));
  }

  function handleToggleVerify(id: string) {
    const currentQuestion = questions.find((question) => question.id === id);
    if (!currentQuestion) return;

    const currentlyVerified =
      endorsedOverrides[id] ?? (currentQuestion.status === "Instructor Verified");

    setEndorsedOverrides((current) => ({
      ...current,
      [id]: !currentlyVerified,
    }));
  }

  const dynamicSnapshotStats = reputationHydrated
    ? useReputationStore.getState().getUserStats(currentUser.id)
    : null;

  const verifiedGivenCount = Object.values(endorsedOverrides).filter(Boolean).length + 12; // base mock verifications

  const snapshot = isInstructor
    ? {
        questionsAsked: dynamicSnapshotStats?.acceptedAnswers ?? currentUser.stats.acceptedAnswers ?? 18, // Helpful Answers
        savedQuestions: verifiedGivenCount, // Verifications Given
        helpfulAnswers: dynamicSnapshotStats?.answersGiven ?? currentUser.stats.answersGiven, // Questions Answered
        reputation: dynamicSnapshotStats?.reputation ?? currentUser.stats.reputation,
      }
    : !reputationHydrated
    ? {
        questionsAsked: currentUser.stats.questionsAsked,
        savedQuestions: questions.filter((question) => question.isSaved).length,
        helpfulAnswers: currentUser.stats.answersGiven,
        reputation: currentUser.stats.reputation,
      }
    : {
        questionsAsked: dynamicSnapshotStats?.questionsAsked ?? currentUser.stats.questionsAsked,
        savedQuestions: questions.filter((question) => question.isSaved).length,
        helpfulAnswers: dynamicSnapshotStats?.answersGiven ?? currentUser.stats.answersGiven,
        reputation: dynamicSnapshotStats?.reputation ?? currentUser.stats.reputation,
      };

  return (
    <div className="relative w-full max-w-none space-y-6">
        {/* Streamlined Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Questions
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Browse discussions, follow topics, and learn from community answers.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Button
              asChild
              className="h-10 rounded-xl bg-blue-600 px-4 text-white font-medium shadow-sm transition-all duration-150 active:scale-[0.98] hover:bg-blue-700 cursor-pointer"
            >
              <Link href="/questions/ask">
                <Plus className="mr-1.5 h-4 w-4" />
                <span>Ask Question</span>
              </Link>
            </Button>
          </div>
        </div>

        {/* Sticky Filter Row */}
        <div id="topic-filters">
          <QuestionFilters
            activeTab={activeTab}
            onTabChange={setActiveTab}
            activeTopic={activeTopic}
            onTopicChange={setActiveTopic}
            topics={questionTopics}
            isInstructor={isInstructor}
          />
        </div>

        {/* 2-Column Content Grid */}
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_300px]">
          <main className="min-w-0">
            {filteredQuestions.length > 0 ? (
              <div className="space-y-0">
                {filteredQuestions.map((question) => (
                  <QuestionCard
                    key={question.id}
                    question={question}
                    onToggleSaved={handleToggleSaved}
                    isInstructor={isInstructor}
                    isAdmin={isAdmin}
                    onVerify={handleToggleVerify}
                    isVerified={endorsedOverrides[question.id]}
                  />
                ))}
              </div>
            ) : (
              <div className="py-12 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
                  <Question size={22} weight="fill" />
                </div>
                <p className="mt-4 text-base font-semibold text-foreground">
                  No questions match your filter
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {emptyMessages[activeTab] ??
                    "No questions are available for this view yet."}
                </p>
                <div className="mt-5 flex justify-center gap-3">
                  <Button
                    asChild
                    size="sm"
                    className="rounded-xl bg-blue-600 px-3.5 text-white font-medium shadow-sm transition-all duration-150 active:scale-[0.98] hover:bg-blue-700 cursor-pointer"
                  >
                    <Link href="/questions/ask">
                      <Plus className="mr-1 h-3.5 w-3.5" />
                      <span>Ask Question</span>
                    </Link>
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setActiveTab("Latest");
                      setActiveTopic(null);
                    }}
                    className="rounded-xl"
                  >
                    Clear filters
                  </Button>
                </div>
              </div>
            )}
          </main>

          <aside className="hidden lg:block min-w-0">
            <QuestionsRightPanel
              topics={popularTopics}
              contributors={topContributors}
              snapshot={snapshot}
              isInstructor={isInstructor}
              isAdmin={isAdmin}
              totalQuestionsCount={questions.length}
            />
          </aside>
        </div>
      </div>
  );
}
