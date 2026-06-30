"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  ChatCircleDots,
  MagnifyingGlass,
  Plus,
  Question,
  Tag,
} from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import type { MockUser } from "@/lib/mock-users";
import {
  communityTips,
  mockQuestions,
  popularTopics,
  questionTopics,
  topContributors,
} from "@/lib/mock-questions";
import { PinnedAnnouncement } from "@/components/questions/PinnedAnnouncement";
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
};

export function QuestionsFeed({ currentUser }: QuestionsFeedProps) {
  const [activeTab, setActiveTab] = useState("Latest");
  const [activeTopic, setActiveTopic] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [savedOverrides, setSavedOverrides] = useState<Record<string, boolean>>({});
  const persistedQuestions = useQuestionStore((state) => state.questions);
  const hasHydrated = useQuestionStore((state) => state.hasHydrated);
  const reputationHydrated = useReputationStore((state) => state.hasHydrated);
  useReputationStore((state) => state.userStates[currentUser.id]);

  useEffect(() => {
    useQuestionStore.persist.rehydrate();
    useReputationStore.persist.rehydrate();
  }, []);

  const questions = useMemo(() => {
    const mergedQuestions = hasHydrated
      ? getMergedQuestions(persistedQuestions, mockQuestions)
      : mockQuestions;

    return mergedQuestions.map((question) =>
      question.id in savedOverrides
        ? { ...question, isSaved: savedOverrides[question.id] }
        : question,
    );
  }, [hasHydrated, persistedQuestions, savedOverrides]);

  const filteredQuestions = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    const rankedQuestions = [...questions].sort((left, right) => {
      if (activeTab !== "Popular") {
        return 0;
      }

      const leftScore = left.upvotesCount * 2 + left.viewsCount;
      const rightScore = right.upvotesCount * 2 + right.viewsCount;

      return rightScore - leftScore;
    });

    return rankedQuestions.filter((question) => {
      const matchesSearch =
        normalizedQuery.length === 0 ||
        [question.title, question.excerpt, question.authorName, question.course, question.topic, ...question.tags]
          .join(" ")
          .toLowerCase()
          .includes(normalizedQuery);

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
        activeTab === "Popular";

      const matchesTopic =
        activeTopic === null ||
        question.tags.some((tag) => tag.toLowerCase() === activeTopic.toLowerCase());

      return matchesSearch && matchesTab && matchesTopic;
    });
  }, [activeTab, activeTopic, questions, searchQuery]);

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

  const dynamicSnapshotStats = reputationHydrated
    ? useReputationStore.getState().getUserStats(currentUser.id)
    : null;
  const snapshot = !reputationHydrated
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
    <div className="cortex-enter relative w-full max-w-none space-y-4 overflow-hidden">
      <div className="pointer-events-none absolute -right-16 top-4 h-48 w-48 rounded-full bg-[#6FA8DC]/20 blur-3xl" />
      <div className="pointer-events-none absolute left-[38%] top-52 h-28 w-28 rounded-full bg-[#F58220]/12 blur-3xl" />
      <div className="pointer-events-none absolute right-10 top-16 h-12 w-12 rotate-12 rounded-2xl border border-[#6FA8DC]/30 bg-white/50" />
      <div className="pointer-events-none absolute right-0 top-[22rem] h-[30rem] w-[22rem] rounded-[40px] border border-[#E9EEF5]/80 bg-white/20" />
      <div className="pointer-events-none absolute left-6 top-10 grid grid-cols-4 gap-2 opacity-25">
        {Array.from({ length: 12 }).map((_, index) => (
          <span key={index} className="h-1.5 w-1.5 rounded-full bg-[#1E73BE]" />
        ))}
      </div>

      <div className="relative z-10 space-y-4">
        <Card className="cortex-enter overflow-hidden rounded-2xl border border-[#E9EEF5] bg-white py-0 shadow-sm ring-0">
          <CardContent className="relative px-5 py-5">
            <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(135deg,#FFFFFF_0%,#F8FAFC_65%,#EEF5FF_100%)]" />
            <div className="pointer-events-none absolute bottom-5 right-24 h-10 w-20 rounded-[22px] bg-[#F58220]/10" />
            <div className="pointer-events-none absolute right-6 top-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#EAF2FF] text-[#0B3F8C] shadow-sm">
              <ChatCircleDots size={28} weight="fill" />
            </div>
            <div className="pointer-events-none absolute right-10 top-20 h-24 w-24 rounded-full bg-[#6FA8DC]/12 blur-2xl" />

            <div className="relative flex min-w-0 flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
              <div className="min-w-0 space-y-3">
                <div className="inline-flex items-center rounded-xl bg-[#EAF2FF] px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-[#0B3F8C]">
                  Student Home
                </div>
                <div>
                  <h1 className="text-2xl font-semibold tracking-[-0.03em] text-[#082B63] sm:text-3xl">
                    Questions
                  </h1>
                  <p className="mt-2 max-w-3xl text-sm leading-7 text-[#1F2937]/72">
                    Browse the latest discussions, follow topics, and learn from
                    community answers. Welcome back, {currentUser.fullName}.
                  </p>
                </div>
              </div>

              <div className="min-w-0 space-y-3 lg:min-w-[420px]">
                <div className="relative">
                  <MagnifyingGlass
                    size={18}
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#6FA8DC]"
                  />
                  <Input
                    value={searchQuery}
                    onChange={(event) => setSearchQuery(event.target.value)}
                    placeholder="Search questions, authors, tags, or topics"
                    className="h-12 rounded-xl border-[#E9EEF5] bg-white pl-11 shadow-sm focus:border-[#0B3F8C] focus:ring-[color:rgb(11_63_140_/_0.12)]"
                  />
                </div>

                <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                  {/* TODO: Build Ask Question page/modal later. */}
                  <Button
                    asChild
                    className="h-11 rounded-xl bg-[#0B3F8C] px-5 text-white hover:bg-[#082B63]"
                  >
                    <Link href="/questions/ask" className="text-white">
                      <Plus size={18} className="text-white" />
                      <span className="text-white">Ask Question</span>
                    </Link>
                  </Button>
                  <Button
                    asChild
                    variant="outline"
                    className="h-11 rounded-xl border-[#E9EEF5] bg-white px-5 text-[#082B63] hover:bg-[#E9EEF5]/60"
                  >
                    <Link href="#topic-filters">
                      <Tag size={18} />
                      <span>Browse Topics</span>
                    </Link>
                  </Button>
                  <div className="inline-flex items-center rounded-xl border border-[#E9EEF5] bg-[#F8FAFC] px-3 py-2 text-xs font-medium text-[#1F2937]/65">
                    {filteredQuestions.length} discussions visible
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="cortex-enter-soft cortex-delay-1">
          <PinnedAnnouncement />
        </div>

        <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
          <main className="min-w-0 space-y-5">
            <Card className="cortex-enter cortex-delay-1 rounded-2xl border border-[#E9EEF5] bg-white py-0 shadow-sm ring-0">
              <CardContent className="px-5 py-5">
                <div id="topic-filters" className="space-y-4">
                  <div className="space-y-1">
                    <h2 className="text-lg font-semibold text-[#082B63]">Explore Questions</h2>
                    <p className="text-sm text-[#1F2937]/68">
                      Switch tabs, filter by topics, and find the right discussion faster.
                    </p>
                  </div>
                  <QuestionFilters
                    activeTab={activeTab}
                    onTabChange={setActiveTab}
                    activeTopic={activeTopic}
                    onTopicChange={setActiveTopic}
                    topics={questionTopics}
                  />
                </div>
              </CardContent>
            </Card>

            <div className="space-y-4">
              {filteredQuestions.length > 0 ? (
                filteredQuestions.map((question, index) => (
                  <div
                    key={question.id}
                    className="cortex-enter-soft"
                    style={{ animationDelay: `${Math.min(index, 6) * 40}ms` }}
                  >
                    <QuestionCard
                      question={question}
                      onToggleSaved={handleToggleSaved}
                    />
                  </div>
                ))
              ) : (
                <Card className="cortex-enter rounded-2xl border border-[#E9EEF5] bg-white py-0 shadow-sm ring-0">
                  <CardContent className="px-5 py-8">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EAF2FF] text-[#0B3F8C]">
                      <Question size={22} weight="fill" />
                    </div>
                    <p className="mt-4 text-base font-medium text-[#082B63]">
                      No questions match your search
                    </p>
                    <p className="mt-2 max-w-2xl text-sm leading-7 text-[#1F2937]/68">
                      {emptyMessages[activeTab] ??
                        "No questions are available for this view yet."}
                    </p>
                    <div className="mt-5 flex flex-wrap gap-3">
                      <Button
                        asChild
                        className="h-10 rounded-xl bg-[#0B3F8C] px-4 text-white hover:bg-[#082B63]"
                      >
                        <Link href="/questions/ask" className="text-white">
                          <Plus size={16} className="text-white" />
                          <span className="text-white">Ask Question</span>
                        </Link>
                      </Button>
                      <Button
                        asChild
                        variant="outline"
                        className="h-10 rounded-xl border-[#E9EEF5] bg-white px-4 text-[#082B63] hover:bg-[#E9EEF5]/60"
                      >
                        <Link href="#topic-filters">Clear focus</Link>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </main>

          <aside className="min-w-0 space-y-5">
            <div className="cortex-enter cortex-delay-2">
              <QuestionsRightPanel
                topics={popularTopics}
                contributors={topContributors}
                tips={communityTips}
                snapshot={snapshot}
              />
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
