"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BookmarkSimple } from "@phosphor-icons/react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { QuestionCard } from "@/components/questions/QuestionCard";
import type { MockQuestion } from "@/lib/mock-questions";
import {
  questionService,
  normalizeBackendQuestion,
  type RawBackendQuestion,
} from "@/services/question.service";
import { useAuthStore } from "@/store/useAuthStore";

function BookmarkSkeleton() {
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
      </div>
    </div>
  );
}

export function BookmarksClient() {
  const user = useAuthStore((state) => state.user);
  const currentUser = {
    id: user?.id ?? "guest",
    fullName: user ? `${user.firstName ?? ""} ${user.lastName ?? ""}`.trim() || user.username : "Guest",
    role: (user?.role?.toLowerCase() ?? "student") as "student" | "instructor" | "admin",
    stats: { questionsAsked: 0, answersGiven: 0, acceptedAnswers: 0, reputation: 0, badgesEarned: 0, challengesCompleted: 0, eventsJoined: 0, certificatesEarned: 0 },
  };

  const isInstructor = currentUser.role === "instructor";
  const isAdmin = currentUser.role === "admin";

  const [bookmarks, setBookmarks] = useState<MockQuestion[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const [savedOverrides, setSavedOverrides] = useState<Record<string, boolean>>({});

  useEffect(() => {
    let isCurrent = true;
    async function load() {
      setIsLoading(true);
      setFetchError(null);
      try {
        const raw = await questionService.getBookmarks();
        if (isCurrent) {
          setBookmarks(
            (raw as RawBackendQuestion[]).map((item) => ({
              ...normalizeBackendQuestion(item),
              isSaved: true,
            })),
          );
        }
      } catch (err) {
        if (isCurrent) {
          setFetchError(err instanceof Error ? err.message : "Failed to load bookmarks.");
        }
      } finally {
        if (isCurrent) setIsLoading(false);
      }
    }
    load();
    return () => { isCurrent = false; };
  }, [retryCount]);

  async function handleToggleSaved(id: string) {
    // Optimistically remove from list — bookmark is being toggled off
    setSavedOverrides((prev) => ({ ...prev, [id]: false }));
    try {
      await questionService.toggleBookmark(id);
    } catch {
      // Revert on failure
      setSavedOverrides((prev) => ({ ...prev, [id]: true }));
    }
  }

  const visibleBookmarks = bookmarks.filter(
    (q) => savedOverrides[q.id] !== false,
  );

  return (
    <div className="relative w-full max-w-none space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Bookmarks
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Questions you&apos;ve saved to revisit later.
          </p>
        </div>
        <Button
          asChild
          className="h-10 rounded-xl bg-blue-600 px-4 text-white font-medium shadow-sm transition-all duration-150 active:scale-[0.98] hover:bg-blue-700 cursor-pointer"
        >
          <Link href="/questions">
            <BookmarkSimple className="mr-1.5 h-4 w-4" />
            <span>Browse Questions</span>
          </Link>
        </Button>
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="space-y-3">
          <BookmarkSkeleton />
          <BookmarkSkeleton />
          <BookmarkSkeleton />
        </div>
      ) : fetchError ? (
        <div className="py-14 text-center border border-dashed border-red-200 bg-red-50/60 rounded-2xl p-8">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-100 text-red-500">
            <BookmarkSimple size={26} weight="fill" />
          </div>
          <p className="mt-4 text-lg font-semibold text-slate-900">
            Could not load bookmarks
          </p>
          <p className="mt-1 text-sm text-red-600 max-w-sm mx-auto font-mono">
            {fetchError}
          </p>
          <p className="mt-2 text-xs text-slate-500 max-w-sm mx-auto">
            Make sure the Spring Boot server is running at{" "}
            <code className="text-slate-700">localhost:8080</code>.
          </p>
          <Button
            size="sm"
            className="mt-5 rounded-xl bg-blue-600 px-4 text-white"
            onClick={() => setRetryCount((v) => v + 1)}
          >
            Retry
          </Button>
        </div>
      ) : visibleBookmarks.length === 0 ? (
        <div className="py-16 text-center border border-dashed border-slate-200 bg-white rounded-2xl p-8">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
            <BookmarkSimple size={26} weight="fill" />
          </div>
          <p className="mt-4 text-lg font-semibold text-slate-900">
            No bookmarks yet
          </p>
          <p className="mt-1 text-sm text-slate-500 max-w-sm mx-auto">
            Save questions from the feed to find them here quickly.
          </p>
          <Button
            asChild
            size="sm"
            className="mt-6 rounded-xl bg-blue-600 px-4 text-white font-medium shadow-sm hover:bg-blue-700"
          >
            <Link href="/questions">
              <Plus className="mr-1 h-3.5 w-3.5" />
              <span>Explore Questions</span>
            </Link>
          </Button>
        </div>
      ) : (
        <div className="space-y-0">
          {visibleBookmarks.map((question) => (
            <QuestionCard
              key={question.id}
              question={{ ...question, isSaved: savedOverrides[question.id] ?? question.isSaved }}
              onToggleSaved={handleToggleSaved}
              onUpvote={() => {}}
              isInstructor={isInstructor}
              isAdmin={isAdmin}
              onVerify={() => {}}
            />
          ))}
        </div>
      )}
    </div>
  );
}
