"use client";

import Link from "next/link";
import { useEffect, useMemo } from "react";
import { ArrowLeft, Question } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { MockQuestion } from "@/lib/mock-questions";
import type { MockUser } from "@/lib/mock-users";
import { mockQuestions } from "@/lib/mock-questions";
import { findQuestionById, useQuestionStore } from "@/store/use-question-store";
import { QuestionEditForm } from "@/components/questions/QuestionEditForm";

type QuestionEditRouteProps = {
  questionId: string;
  initialQuestion: MockQuestion | null;
  currentUser: Pick<MockUser, "fullName" | "role" | "profileImageUrl">;
};

export function QuestionEditRoute({
  questionId,
  initialQuestion,
  currentUser,
}: QuestionEditRouteProps) {
  const persistedQuestions = useQuestionStore((state) => state.questions);
  const hasHydrated = useQuestionStore((state) => state.hasHydrated);

  useEffect(() => {
    useQuestionStore.persist.rehydrate();
  }, []);

  const isReady = hasHydrated || Boolean(initialQuestion);
  const question = useMemo(() => {
    if (!isReady) {
      return null;
    }

    return findQuestionById(questionId, persistedQuestions, mockQuestions) ?? initialQuestion;
  }, [initialQuestion, isReady, persistedQuestions, questionId]);

  if (!isReady) {
    return (
      <Card className="rounded-2xl border border-[#E9EEF5] bg-white py-0 shadow-sm ring-0">
        <CardContent className="px-5 py-8">
          <div className="flex items-center gap-3 text-sm text-[#1F2937]/68">
            <Question size={18} className="text-[#1E73BE]" />
            Loading edit form...
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!question || (!question.isMine && question.authorName !== currentUser.fullName)) {
    return (
      <div className="w-full max-w-none space-y-5">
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

        <Card className="rounded-2xl border border-[#E9EEF5] bg-white py-0 shadow-sm ring-0">
          <CardContent className="px-5 py-8">
            <h1 className="text-2xl font-semibold text-[#082B63]">Edit not available</h1>
            <p className="mt-2 max-w-2xl text-sm leading-7 text-[#1F2937]/68">
              The question cannot be edited from this account.
            </p>
            <div className="mt-5">
              <Button asChild className="h-10 rounded-xl bg-[#0B3F8C] px-4 text-white hover:bg-[#082B63]">
                <Link href="/questions" className="text-white">
                  Back to Questions
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return <QuestionEditForm question={question} />;
}
