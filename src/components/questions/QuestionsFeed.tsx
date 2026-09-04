"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Question } from "@phosphor-icons/react";
import { Plus, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { MockQuestion } from "@/lib/mock-questions";
import { QuestionCard } from "@/components/questions/QuestionCard";
import { QuestionFilters } from "@/components/questions/QuestionFilters";
import { QuestionsRightPanel } from "@/components/questions/QuestionsRightPanel";
import { useAuthStore } from "@/store/useAuthStore";
import {
  questionService,
  normalizeBackendQuestion,
  normalizePopularTag,
  normalizeContributor,
  type RawBackendQuestion,
  type SnapshotDTO,
} from "@/services/question.service";

const emptyMessages: Record<string, string> = {
  Latest: "No questions found. Be the first to ask a question to the community!",
  Unanswered: "No unanswered questions match the current search or topic filter.",
  Answered: "No answered questions match the current search or topic filter.",
  Popular: "No popular questions match the current search or topic filter.",
  "Needs Attention": "No questions currently need attention. Great job keeping the community supported!",
};

function QuestionSkeleton() {
  return (
    <div className="flex flex-col gap-3.5 border border-slate-200/80 bg-white rounded-xl p-5 mb-4 animate-pulse shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
      <div className="flex items-center gap-3">
        <div className="h-6 w-6 rounded-full bg-slate-200" />
        <div className="h-3.5 w-32 rounded bg-slate-200" />
        <div className="h-3 w-16 rounded bg-slate-100" />
      </div>
      <div className="space-y-2 my-1">
        <div className="h-5 w-4/5 rounded bg-slate-200" />
        <div className="h-4 w-full rounded bg-slate-100" />
        <div className="h-4 w-2/3 rounded bg-slate-100" />
      </div>
      <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
        <div className="h-5 w-16 rounded-md bg-slate-100" />
        <div className="h-5 w-14 rounded-md bg-slate-100" />
        <div className="h-5 w-18 rounded-md bg-slate-100" />
      </div>
    </div>
  );
}

export function QuestionsFeed() {
  const searchParams = useSearchParams();
  const authUser = useAuthStore((state) => state.user);

  const currentUserRole = (authUser?.role?.toLowerCase() || "student") as "student" | "instructor" | "admin";
  const isInstructor = currentUserRole === "instructor";
  const isAdmin = currentUserRole === "admin";

  const [activeTab, setActiveTab] = useState("Latest");
  const [activeTopic, setActiveTopic] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [savedOverrides, setSavedOverrides] = useState<Record<string, boolean>>({});
  const [endorsedOverrides, setEndorsedOverrides] = useState<Record<string, boolean>>({});
  const [upvoteOverrides, setUpvoteOverrides] = useState<Record<string, number>>({});

  // Live state from Spring Boot REST API
  const [liveQuestions, setLiveQuestions] = useState<MockQuestion[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  // ?refresh=<timestamp> is set by AskQuestionForm after a successful question creation
  const refreshSignal = searchParams.get("refresh");

  // ── Sidebar live state ───────────────────────────────────────────────────
  type NormTag = { id: string; name: string; count: number };
  type NormContributor = { id: string; name: string; username: string; role: string; avatarUrl?: string; reputation: number };

  const [liveSnapshot, setLiveSnapshot] = useState<SnapshotDTO | null>(null);
  const [liveTags, setLiveTags] = useState<NormTag[]>([]);
  const [liveContributors, setLiveContributors] = useState<NormContributor[]>([]);

  // Parallel fetch for sidebar metadata
  useEffect(() => {
    let isCurrent = true;
    async function fetchSidebarData() {
      const [snapshotResult, tagsResult, contributorsResult] = await Promise.allSettled([
        questionService.getUserSnapshot(),
        questionService.getPopularTags(),
        questionService.getTopContributors(),
      ]);
      if (!isCurrent) return;
      if (snapshotResult.status === "fulfilled") setLiveSnapshot(snapshotResult.value);
      if (tagsResult.status === "fulfilled") setLiveTags(tagsResult.value.map(normalizePopularTag));
      if (contributorsResult.status === "fulfilled") setLiveContributors(contributorsResult.value.map(normalizeContributor));
    }
    fetchSidebarData();
    return () => { isCurrent = false; };
  }, []);

  // ── Live question fetching from Spring Boot ──────────────────────────────
  useEffect(() => {
    let isCurrent = true;
    async function fetchQuestionsFromBackend() {
      setIsLoading(true);
      setFetchError(null);
      try {
        const payload = await questionService.getQuestions({
          filter: activeTab.toLowerCase(),
          topic: activeTopic ?? undefined,
          search: searchQuery.trim() ? searchQuery.trim() : undefined,
          size: 40,
        });

        if (!isCurrent) return;

        // Handle both Spring Page response and raw array
        const rawList = Array.isArray(payload)
          ? payload
          : Array.isArray((payload as { content?: RawBackendQuestion[] })?.content)
            ? (payload as { content: RawBackendQuestion[] }).content
            : [];

        setLiveQuestions(rawList.map(normalizeBackendQuestion));
      } catch (err: unknown) {
        if (!isCurrent) return;
        const msg = err instanceof Error ? err.message : "Failed to load questions from server.";
        setFetchError(msg);
      } finally {
        if (isCurrent) setIsLoading(false);
      }
    }

    const timer = setTimeout(fetchQuestionsFromBackend, searchQuery ? 300 : 0);
    return () => {
      isCurrent = false;
      clearTimeout(timer);
    };
  }, [activeTab, activeTopic, searchQuery, retryCount, refreshSignal]);

  const questions = useMemo(() => {
    return liveQuestions.map((q) => {
      let isSaved = q.isSaved;
      if (savedOverrides[q.id] !== undefined) {
        isSaved = savedOverrides[q.id];
      }

      let upvotesCount = q.upvotesCount;
      if (upvoteOverrides[q.id] !== undefined) {
        upvotesCount = upvoteOverrides[q.id];
      }

      const isVerified = q.status === "Instructor Verified" || endorsedOverrides[q.id] || false;
      const status = isVerified ? ("Instructor Verified" as const) : q.status;

      return {
        ...q,
        isSaved,
        upvotesCount,
        status,
      };
    });
  }, [liveQuestions, savedOverrides, upvoteOverrides, endorsedOverrides]);

  const filteredQuestions = useMemo(() => {
    return questions.filter((question) => {
      const matchesSearch =
        searchQuery.trim().length === 0 ||
        question.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        question.excerpt.toLowerCase().includes(searchQuery.toLowerCase()) ||
        question.tags.some((tag) => tag.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesTopic =
        !activeTopic ||
        question.topic.toLowerCase() === activeTopic.toLowerCase() ||
        question.tags.some((tag) => tag.toLowerCase() === activeTopic.toLowerCase());

      return matchesSearch && matchesTopic;
    });
  }, [questions, searchQuery, activeTopic]);

  async function handleToggleSaved(id: string) {
    const question = questions.find((q) => q.id === id);
    const isCurrentlySaved = savedOverrides[id] ?? question?.isSaved ?? false;
    const nextSaved = !isCurrentlySaved;
    setSavedOverrides((prev) => ({ ...prev, [id]: nextSaved }));
    try {
      await questionService.toggleBookmark(id, isCurrentlySaved);
    } catch {
      setSavedOverrides((prev) => ({ ...prev, [id]: isCurrentlySaved }));
    }
  }

  async function handleToggleVerify(id: string) {
    const isCurrentlyVerified = endorsedOverrides[id] ?? false;
    const nextVerified = !isCurrentlyVerified;
    setEndorsedOverrides((prev) => ({ ...prev, [id]: nextVerified }));
    try {
      if (nextVerified) {
        await questionService.verifyAnswer(id);
      } else {
        await questionService.unverifyAnswer(id);
      }
    } catch {
      setEndorsedOverrides((prev) => ({ ...prev, [id]: isCurrentlyVerified }));
    }
  }

  async function handleToggleUpvote(id: string) {
    const question = questions.find((q) => q.id === id);
    const currentCount = upvoteOverrides[id] ?? question?.upvotesCount ?? 0;
    const isIncremented = upvoteOverrides[id] !== undefined && upvoteOverrides[id] > (question?.upvotesCount ?? 0);
    const nextCount = isIncremented ? (question?.upvotesCount ?? 0) : currentCount + 1;
    setUpvoteOverrides((prev) => ({ ...prev, [id]: nextCount }));
    try {
      await questionService.toggleUpvote(id);
    } catch {
      setUpvoteOverrides((prev) => ({ ...prev, [id]: currentCount }));
    }
  }

  const snapshot = {
    questionsAsked: liveSnapshot?.questionsAsked ?? 0,
    savedQuestions: liveSnapshot?.savedQuestions ?? questions.filter((q) => q.isSaved).length,
    helpfulAnswers: liveSnapshot?.helpfulAnswers ?? 0,
    reputation: liveSnapshot?.reputation ?? 0,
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
            Browse discussions, follow topics, and learn from live community answers.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            asChild
            className="h-10 rounded-xl bg-blue-600 px-4 !text-white font-medium shadow-sm transition-all duration-150 active:scale-[0.98] hover:bg-blue-700 hover:!text-white cursor-pointer"
          >
            <Link href="/questions/ask" className="inline-flex items-center !text-white" style={{ color: "#ffffff" }}>
              <Plus className="mr-1.5 h-4 w-4 !text-white" style={{ color: "#ffffff" }} />
              <span className="!text-white" style={{ color: "#ffffff" }}>Ask Question</span>
            </Link>
          </Button>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_280px]">
        <main className="min-w-0">
          <div className="space-y-4">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Search questions by keyword, error message, or tag..."
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                className="h-11 rounded-xl bg-background pl-10 pr-10 text-sm border-slate-200/80 shadow-2xs focus-visible:ring-1 focus-visible:ring-blue-600"
              />
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
                  aria-label="Clear search"
                >
                  <X className="h-4 w-4" />
                </button>
              ) : null}
            </div>

            <QuestionFilters
              activeTab={activeTab}
              activeTopic={activeTopic}
              topics={liveTags.map((tag) => tag.name)}
              onTabChange={setActiveTab}
              onTopicChange={setActiveTopic}
            />
          </div>

          <div className="mt-6 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                {activeTopic ? `Topic: ${activeTopic}` : `${activeTab} Questions`}
              </span>
              <span className="inline-flex items-center justify-center rounded-full bg-slate-100 px-2 py-0.5 text-xs font-bold text-slate-600 font-mono">
                {isLoading ? "..." : filteredQuestions.length}
              </span>
            </div>
          </div>

          {isLoading ? (
            <div className="mt-4 space-y-0">
              <QuestionSkeleton />
              <QuestionSkeleton />
              <QuestionSkeleton />
            </div>
          ) : fetchError ? (
            <div className="mt-6 py-14 text-center border border-dashed border-red-200 bg-red-50/60 rounded-2xl p-8">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-100 text-red-500">
                <Question size={26} weight="fill" />
              </div>
              <p className="mt-4 text-lg font-semibold text-slate-900">
                Could not connect to live backend
              </p>
              <p className="mt-1 text-sm text-red-600 max-w-sm mx-auto font-mono">
                {fetchError}
              </p>
              <p className="mt-2 text-xs text-slate-500 max-w-sm mx-auto">
                Make sure the Spring Boot server is running on <code className="text-slate-700">localhost:8080</code>.
              </p>
              <Button
                size="sm"
                className="mt-5 rounded-xl bg-blue-600 px-4 text-white"
                onClick={() => setRetryCount((v) => v + 1)}
              >
                Retry Connection
              </Button>
            </div>
          ) : filteredQuestions.length > 0 ? (
            <div className="mt-4 space-y-0">
              {filteredQuestions.map((question) => (
                <QuestionCard
                  key={question.id}
                  question={question}
                  onToggleSaved={handleToggleSaved}
                  onUpvote={() => handleToggleUpvote(question.id)}
                  isInstructor={isInstructor}
                  isAdmin={isAdmin}
                  onVerify={handleToggleVerify}
                  isVerified={Boolean(endorsedOverrides[question.id])}
                />
              ))}
            </div>
          ) : (
            <div className="mt-6 py-16 text-center border border-dashed border-slate-200 bg-white rounded-2xl p-8">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                <Question size={26} weight="fill" />
              </div>
              <p className="mt-4 text-lg font-semibold text-slate-900">
                {searchQuery || activeTopic ? "No matching questions" : "Feed is empty"}
              </p>
              <p className="mt-1 text-sm text-slate-500 max-w-sm mx-auto">
                {emptyMessages[activeTab] || "No questions found matching your criteria."}
              </p>
              <div className="mt-6 flex justify-center gap-3">
                {searchQuery || activeTopic ? (
                  <Button
                    variant="outline"
                    size="sm"
                    className="rounded-xl border-slate-200"
                    onClick={() => {
                      setSearchQuery("");
                      setActiveTopic(null);
                    }}
                  >
                    Clear Filters
                  </Button>
                ) : null}
                <Button
                  asChild
                  size="sm"
                  className="rounded-xl bg-blue-600 px-4 !text-white font-medium shadow-sm hover:bg-blue-700 hover:!text-white"
                >
                  <Link href="/questions/ask" className="inline-flex items-center !text-white" style={{ color: "#ffffff" }}>
                    <Plus className="mr-1 h-3.5 w-3.5 !text-white" style={{ color: "#ffffff" }} />
                    <span className="!text-white" style={{ color: "#ffffff" }}>Ask Question</span>
                  </Link>
                </Button>
              </div>
            </div>
          )}
        </main>

        <aside className="hidden lg:block min-w-0">
          <QuestionsRightPanel
            topics={liveTags}
            contributors={liveContributors}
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
