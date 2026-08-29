"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { MockAnswer, MockQuestion } from "@/lib/mock-questions";

export const QUESTION_STORE_KEY = "cortex_questions_store";

type QuestionInput = {
  course: string;
  topic: string;
  title: string;
  content: string;
  tags: string[];
  authorName: string;
  authorRole: "Student" | "Instructor" | "Admin";
  authorAvatarUrl?: string;
};

type QuestionUpdateInput = {
  course: string;
  topic: string;
  title: string;
  content: string;
  tags: string[];
};

type AnswerInput = {
  authorName: string;
  authorRole: "Student" | "Instructor" | "Admin";
  authorAvatarUrl?: string;
  content: string;
};

type AnswerUpdateInput = {
  content: string;
};

type QuestionStore = {
  questions: MockQuestion[];
  deletedQuestionIds: string[];
  hasHydrated: boolean;
  setHasHydrated: (value: boolean) => void;
  syncQuestion: (question: MockQuestion) => MockQuestion;
  addQuestion: (input: QuestionInput) => MockQuestion;
  updateQuestion: (
    questionId: string,
    input: QuestionUpdateInput,
    baseQuestion?: MockQuestion | null,
  ) => MockQuestion | null;
  addAnswer: (
    questionId: string,
    input: AnswerInput,
    baseQuestion?: MockQuestion | null,
  ) => MockAnswer | null;
  updateAnswer: (
    questionId: string,
    answerId: string,
    input: AnswerUpdateInput,
    baseQuestion?: MockQuestion | null,
  ) => MockAnswer | null;
  deleteAnswer: (
    questionId: string,
    answerId: string,
    baseQuestion?: MockQuestion | null,
  ) => boolean;
  deleteQuestion: (questionId: string) => boolean;
  acceptAnswer: (
    questionId: string,
    answerId: string,
    baseQuestion?: MockQuestion | null,
  ) => MockAnswer | null;
  unacceptAnswer: (
    questionId: string,
    answerId: string,
    baseQuestion?: MockQuestion | null,
  ) => MockAnswer | null;
  clearQuestions: () => void;
  getQuestionById: (id: string) => MockQuestion | null;
  getAnswersByQuestionId: (id: string) => MockAnswer[];
};

function buildQuestionExcerpt(content: string, maxLength = 160) {
  const plainText = content
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/[#>*_\-\[\]()]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (plainText.length <= maxLength) {
    return plainText || "New question";
  }

  return `${plainText.slice(0, maxLength).trimEnd()}...`;
}

function buildQuestionId(title: string) {
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);

  return `local-${slug || "question"}-${Date.now().toString(36)}`;
}

function normalizeAnswers(answers: MockAnswer[] | undefined) {
  return Array.isArray(answers)
    ? answers.map((answer) => ({
        ...answer,
        isMine: Boolean(answer.isMine),
        isOwner: answer.isOwner ?? answer.isMine,
        isAccepted: Boolean(answer.isAccepted),
        createdAtTimestamp: answer.createdAtTimestamp,
        updatedAtTimestamp: answer.updatedAtTimestamp,
      }))
    : [];
}

function normalizeQuestion(question: MockQuestion): MockQuestion {
  const answers = normalizeAnswers(question.answers);

  return {
    ...question,
    tags: Array.isArray(question.tags) ? question.tags : [],
    answers,
    isOwner: question.isOwner ?? question.isMine,
    answerCount: question.answerCount ?? question.answersCount ?? answers.length,
    viewCount: question.viewCount ?? question.viewsCount,
    voteCount: question.voteCount ?? question.upvotesCount,
    answersCount: question.answersCount ?? answers.length,
    viewsCount: question.viewsCount ?? question.viewCount ?? 0,
    upvotesCount: question.upvotesCount ?? question.voteCount ?? 0,
  };
}

function createQuestionSnapshot(
  question: MockQuestion,
  overrides?: Partial<MockQuestion>,
): MockQuestion {
  const now = Date.now();

  return normalizeQuestion({
    ...question,
    ...overrides,
    updatedAt: overrides?.updatedAt ?? "Just now",
    updatedAtTimestamp: now,
  });
}

function recalculateQuestionStatus(question: MockQuestion): MockQuestion["status"] {
  if (question.answers.some((answer) => answer.isAccepted)) {
    return "Accepted Answer";
  }

  if (question.answers.length > 0) {
    return "Answered";
  }

  return "Unanswered";
}

function resolveExistingQuestion(
  questionId: string,
  stateQuestions: MockQuestion[],
  baseQuestion?: MockQuestion | null,
) {
  return stateQuestions.find((question) => question.id === questionId) ?? baseQuestion ?? null;
}

function sortQuestionsByActivity(left: MockQuestion, right: MockQuestion) {
  const leftTime = left.updatedAtTimestamp ?? left.createdAtTimestamp ?? 0;
  const rightTime = right.updatedAtTimestamp ?? right.createdAtTimestamp ?? 0;

  return rightTime - leftTime;
}

export function getMergedQuestions(
  persistedQuestions: MockQuestion[],
  seedQuestions: MockQuestion[],
  deletedQuestionIds: string[] = [],
) {
  const deletedSet = new Set(deletedQuestionIds);
  const persistedSorted = [...persistedQuestions]
    .filter((q) => !deletedSet.has(q.id))
    .sort(sortQuestionsByActivity);
  const seedFiltered = seedQuestions.filter((q) => !deletedSet.has(q.id));
  const merged = [...persistedSorted, ...seedFiltered];
  const seen = new Set<string>();

  return merged.filter((question) => {
    if (seen.has(question.id)) {
      return false;
    }

    seen.add(question.id);
    return true;
  });
}

export function findQuestionById(
  id: string,
  persistedQuestions: MockQuestion[],
  seedQuestions: MockQuestion[],
  deletedQuestionIds: string[] = [],
) {
  return getMergedQuestions(persistedQuestions, seedQuestions, deletedQuestionIds).find(
    (question) => question.id === id,
  ) ?? null;
}

export const useQuestionStore = create<QuestionStore>()(
  persist(
    (set, get) => ({
      questions: [],
      deletedQuestionIds: [],
      hasHydrated: false,
      setHasHydrated: (value) => set({ hasHydrated: value }),
      syncQuestion: (question) => {
        const syncedQuestion = createQuestionSnapshot(question);

        set((state) => ({
          questions: [
            syncedQuestion,
            ...state.questions.filter((item) => item.id !== syncedQuestion.id),
          ].sort(sortQuestionsByActivity),
        }));

        return syncedQuestion;
      },
      addQuestion: (input) => {
        const now = Date.now();
        const question = createQuestionSnapshot({
          id: buildQuestionId(input.title),
          course: input.course,
          topic: input.topic,
          title: input.title.trim(),
          excerpt: buildQuestionExcerpt(input.content),
          content: input.content.trim(),
          authorName: input.authorName,
          authorRole: input.authorRole,
          authorAvatarUrl: input.authorAvatarUrl,
          createdAt: "Just now",
          createdAtTimestamp: now,
          updatedAt: "Just now",
          updatedAtTimestamp: now,
          tags: input.tags,
          status: "Unanswered",
          answersCount: 0,
          viewsCount: 0,
          upvotesCount: 0,
          answerCount: 0,
          viewCount: 0,
          voteCount: 0,
          isSaved: false,
          isFollowingTopic: true,
          isMine: true,
          isOwner: true,
          isAssigned: false,
          answers: [],
        });

        set((state) => ({
          questions: [question, ...state.questions.filter((item) => item.id !== question.id)].sort(
            sortQuestionsByActivity,
          ),
        }));

        return question;
      },
      updateQuestion: (questionId, input, baseQuestion) => {
        const existingQuestion = resolveExistingQuestion(
          questionId,
          get().questions,
          baseQuestion,
        );

        if (!existingQuestion) {
          return null;
        }

        const updatedQuestion = createQuestionSnapshot(existingQuestion, {
          course: input.course,
          topic: input.topic,
          title: input.title.trim(),
          excerpt: buildQuestionExcerpt(input.content),
          content: input.content.trim(),
          tags: input.tags,
        });

        set((state) => ({
          questions: [
            updatedQuestion,
            ...state.questions.filter((question) => question.id !== questionId),
          ].sort(sortQuestionsByActivity),
        }));

        return updatedQuestion;
      },
      addAnswer: (questionId, input, baseQuestion) => {
        const existingQuestion = resolveExistingQuestion(
          questionId,
          get().questions,
          baseQuestion,
        );

        if (!existingQuestion) {
          return null;
        }

        const now = Date.now();
        const createdAnswer: MockAnswer = {
          id: `answer-${now.toString(36)}`,
          authorName: input.authorName,
          authorRole: input.authorRole,
          authorAvatarUrl: input.authorAvatarUrl,
          createdAt: "Just now",
          createdAtTimestamp: now,
          updatedAt: "Just now",
          updatedAtTimestamp: now,
          content: input.content.trim(),
          upvotesCount: 0,
          isMine: true,
          isOwner: true,
          isAccepted: false,
        };

        const nextQuestion = createQuestionSnapshot(existingQuestion, {
          answers: [createdAnswer, ...existingQuestion.answers],
          answersCount: existingQuestion.answers.length + 1,
          answerCount: existingQuestion.answers.length + 1,
          status: recalculateQuestionStatus({
            ...existingQuestion,
            answers: [createdAnswer, ...existingQuestion.answers],
          }),
          updatedAt: "Just now",
          updatedAtTimestamp: now,
        });

        set((state) => ({
          questions: [
            nextQuestion,
            ...state.questions.filter((question) => question.id !== questionId),
          ].sort(sortQuestionsByActivity),
        }));

        return createdAnswer;
      },
      updateAnswer: (questionId, answerId, input, baseQuestion) => {
        const existingQuestion = resolveExistingQuestion(
          questionId,
          get().questions,
          baseQuestion,
        );

        if (!existingQuestion) {
          return null;
        }

        let updatedAnswer: MockAnswer | null = null;
        const now = Date.now();

        const nextQuestion = createQuestionSnapshot(existingQuestion, {
          answers: existingQuestion.answers.map((answer) => {
            if (answer.id !== answerId) {
              return answer;
            }

            updatedAnswer = {
              ...answer,
              content: input.content.trim(),
              updatedAt: "Just now",
              updatedAtTimestamp: now,
            };

            return updatedAnswer;
          }),
          updatedAt: "Just now",
          updatedAtTimestamp: now,
        });

        set((state) => ({
          questions: [
            nextQuestion,
            ...state.questions.filter((question) => question.id !== questionId),
          ].sort(sortQuestionsByActivity),
        }));

        return updatedAnswer;
      },
      deleteAnswer: (questionId, answerId, baseQuestion) => {
        const existingQuestion = resolveExistingQuestion(
          questionId,
          get().questions,
          baseQuestion,
        );

        if (!existingQuestion) {
          return false;
        }

        const now = Date.now();
        const nextAnswers = existingQuestion.answers.filter((answer) => answer.id !== answerId);
        const nextQuestion = createQuestionSnapshot(existingQuestion, {
          answers: nextAnswers,
          answersCount: nextAnswers.length,
          answerCount: nextAnswers.length,
          status: recalculateQuestionStatus({
            ...existingQuestion,
            answers: nextAnswers,
          }),
          updatedAt: "Just now",
          updatedAtTimestamp: now,
        });

        set((state) => ({
          questions: [
            nextQuestion,
            ...state.questions.filter((question) => question.id !== questionId),
          ].sort(sortQuestionsByActivity),
        }));

        return true;
      },
      deleteQuestion: (questionId) => {
        set((state) => ({
          questions: state.questions.filter((question) => question.id !== questionId),
          deletedQuestionIds: state.deletedQuestionIds?.includes(questionId)
            ? state.deletedQuestionIds
            : [...(state.deletedQuestionIds || []), questionId],
        }));

        return true;
      },
      acceptAnswer: (questionId, answerId, baseQuestion) => {
        const existingQuestion = resolveExistingQuestion(
          questionId,
          get().questions,
          baseQuestion,
        );

        if (!existingQuestion) {
          return null;
        }

        let acceptedAnswer: MockAnswer | null = null;
        const now = Date.now();
        const nextAnswers = existingQuestion.answers.map((answer) => {
          const nextAnswer = {
            ...answer,
            isAccepted: answer.id === answerId,
          };

          if (nextAnswer.isAccepted) {
            acceptedAnswer = nextAnswer;
          }

          return nextAnswer;
        });

        const nextQuestion = createQuestionSnapshot(existingQuestion, {
          answers: nextAnswers,
          answersCount: nextAnswers.length,
          answerCount: nextAnswers.length,
          status: "Accepted Answer",
          updatedAt: "Just now",
          updatedAtTimestamp: now,
        });

        set((state) => ({
          questions: [
            nextQuestion,
            ...state.questions.filter((question) => question.id !== questionId),
          ].sort(sortQuestionsByActivity),
        }));

        return acceptedAnswer;
      },
      unacceptAnswer: (questionId, answerId, baseQuestion) => {
        const existingQuestion = resolveExistingQuestion(
          questionId,
          get().questions,
          baseQuestion,
        );

        if (!existingQuestion) {
          return null;
        }

        let updatedAnswer: MockAnswer | null = null;
        const now = Date.now();
        const nextAnswers = existingQuestion.answers.map((answer) => {
          if (answer.id !== answerId) {
            return answer;
          }

          updatedAnswer = {
            ...answer,
            isAccepted: false,
          };

          return updatedAnswer;
        });

        const nextQuestion = createQuestionSnapshot(existingQuestion, {
          answers: nextAnswers,
          answersCount: nextAnswers.length,
          answerCount: nextAnswers.length,
          status: recalculateQuestionStatus({
            ...existingQuestion,
            answers: nextAnswers,
          }),
          updatedAt: "Just now",
          updatedAtTimestamp: now,
        });

        set((state) => ({
          questions: [
            nextQuestion,
            ...state.questions.filter((question) => question.id !== questionId),
          ].sort(sortQuestionsByActivity),
        }));

        return updatedAnswer;
      },
      clearQuestions: () => set({ questions: [] }),
      getQuestionById: (id) => get().questions.find((question) => question.id === id) ?? null,
      getAnswersByQuestionId: (id) => get().getQuestionById(id)?.answers ?? [],
    }),
    {
      name: QUESTION_STORE_KEY,
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    },
  ),
);
