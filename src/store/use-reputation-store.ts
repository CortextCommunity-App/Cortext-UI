"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { getMockBadgeById, type MockBadge } from "@/data/mock-badges";
import { getMockUserById, mockUsers } from "@/lib/mock-users";

export const REPUTATION_STORE_KEY = "cortex_reputation_store";

export type ReputationEventType =
  | "question_created"
  | "answer_posted"
  | "answer_accepted"
  | "group_created"
  | "message_sent"
  | "badge_earned";

export type ReputationEvent = {
  id: string;
  userId: string;
  type: ReputationEventType;
  points: number;
  description: string;
  createdAt: string;
  createdAtTimestamp: number;
  targetUrl?: string;
  actionKey?: string;
};

export type UserEarnedBadge = {
  badgeId: string;
  earnedAt: string;
};

export type UserAchievementState = {
  userId: string;
  reputation: number;
  badges: UserEarnedBadge[];
  questionsAsked: number;
  answersGiven: number;
  acceptedAnswers: number;
  groupsCreated: number;
  messagesSent: number;
};

type ReputationActionSummary = {
  awarded: boolean;
  pointsAwarded: number;
  badgesEarned: MockBadge[];
  event?: ReputationEvent;
};

type ReputationStore = {
  userStates: Record<string, UserAchievementState>;
  events: ReputationEvent[];
  processedActionIds: string[];
  hasHydrated: boolean;
  setHasHydrated: (value: boolean) => void;
  awardPoints: (
    userId: string,
    points: number,
    reason: string,
    targetUrl?: string,
    options?: {
      type?: ReputationEventType;
      actionKey?: string;
    },
  ) => ReputationActionSummary;
  awardBadge: (userId: string, badgeId: string, targetUrl?: string) => ReputationActionSummary;
  recordQuestionCreated: (userId: string, questionId: string) => ReputationActionSummary;
  recordAnswerPosted: (
    userId: string,
    questionId: string,
    answerId: string,
  ) => ReputationActionSummary;
  recordAnswerAccepted: (
    answerAuthorId: string,
    questionId: string,
    answerId: string,
  ) => ReputationActionSummary;
  recordGroupCreated: (userId: string, conversationId: string) => ReputationActionSummary;
  recordMessageSent: (
    userId: string,
    conversationId: string,
    messageId: string,
  ) => ReputationActionSummary;
  getUserReputation: (userId: string) => number;
  getUserBadges: (userId: string) => Array<UserEarnedBadge & { badge: MockBadge | null }>;
  getUserStats: (userId: string) => {
    reputation: number;
    questionsAsked: number;
    answersGiven: number;
    acceptedAnswers: number;
    groupsCreated: number;
    messagesSent: number;
    badgesEarned: number;
  };
  getUserRecentReputationEvents: (userId: string) => ReputationEvent[];
  clearReputationDemoData: () => void;
};

function buildSeedState() {
  const userStates: Record<string, UserAchievementState> = {
    "instructor-1": {
      userId: "instructor-1",
      reputation: 0,
      badges: [
        { badgeId: "verified-instructor", earnedAt: "2026-05-18T08:00:00.000Z" },
        { badgeId: "mentor-voice", earnedAt: "2026-06-03T08:00:00.000Z" },
      ],
      questionsAsked: 0,
      answersGiven: 0,
      acceptedAnswers: 0,
      groupsCreated: 0,
      messagesSent: 0,
    },
    "admin-1": {
      userId: "admin-1",
      reputation: 0,
      badges: [{ badgeId: "community-guardian", earnedAt: "2026-05-20T08:00:00.000Z" }],
      questionsAsked: 0,
      answersGiven: 0,
      acceptedAnswers: 0,
      groupsCreated: 0,
      messagesSent: 0,
    },
  };

  return {
    userStates,
    events: [],
    processedActionIds: [],
  };
}

function sortEvents(left: ReputationEvent, right: ReputationEvent) {
  return right.createdAtTimestamp - left.createdAtTimestamp;
}

function getBaseUserStats(userId: string) {
  const user = getMockUserById(userId);

  if (!user) {
    return {
      reputation: 0,
      questionsAsked: 0,
      answersGiven: 0,
      acceptedAnswers: 0,
      badgesEarned: 0,
    };
  }

  return {
    reputation: user.stats.reputation,
    questionsAsked: user.stats.questionsAsked,
    answersGiven: user.stats.answersGiven,
    acceptedAnswers: user.stats.acceptedAnswers,
    badgesEarned: user.stats.badgesEarned,
  };
}

function ensureUserState(
  userStates: Record<string, UserAchievementState>,
  userId: string,
) {
  return (
    userStates[userId] ?? {
      userId,
      reputation: 0,
      badges: [],
      questionsAsked: 0,
      answersGiven: 0,
      acceptedAnswers: 0,
      groupsCreated: 0,
      messagesSent: 0,
    }
  );
}

function hasProcessedAction(processedActionIds: string[], actionKey?: string) {
  return Boolean(actionKey && processedActionIds.includes(actionKey));
}

function buildEvent(
  userId: string,
  type: ReputationEventType,
  points: number,
  description: string,
  targetUrl?: string,
  actionKey?: string,
): ReputationEvent {
  const createdAt = new Date().toISOString();

  return {
    id: `rep-event-${userId}-${Date.now().toString(36)}-${Math.random()
      .toString(36)
      .slice(2, 7)}`,
    userId,
    type,
    points,
    description,
    createdAt,
    createdAtTimestamp: new Date(createdAt).getTime(),
    targetUrl,
    actionKey,
  };
}

function unlockBadgeIfNeeded(
  state: UserAchievementState,
  badgeId: string,
) {
  if (state.badges.some((badge) => badge.badgeId === badgeId)) {
    return { nextState: state, earnedBadge: null as UserEarnedBadge | null };
  }

  const earnedBadge: UserEarnedBadge = {
    badgeId,
    earnedAt: new Date().toISOString(),
  };

  return {
    nextState: {
      ...state,
      badges: [...state.badges, earnedBadge],
    },
    earnedBadge,
  };
}

function evaluateBadgeUnlocks(state: UserAchievementState) {
  const earnedBadges: MockBadge[] = [];
  let nextState = state;

  const maybeUnlock = (condition: boolean, badgeId: string) => {
    if (!condition) {
      return;
    }

    const unlocked = unlockBadgeIfNeeded(nextState, badgeId);
    nextState = unlocked.nextState;

    if (unlocked.earnedBadge) {
      const badge = getMockBadgeById(badgeId);

      if (badge) {
        earnedBadges.push(badge);
      }
    }
  };

  maybeUnlock(nextState.questionsAsked >= 1, "first-question");
  maybeUnlock(nextState.questionsAsked >= 3, "curious-learner");
  maybeUnlock(nextState.questionsAsked >= 5, "topic-explorer");
  maybeUnlock(nextState.answersGiven >= 1, "first-answer");
  maybeUnlock(nextState.answersGiven >= 3, "helpful-answer");
  maybeUnlock(nextState.answersGiven >= 6, "discussion-helper");
  maybeUnlock(nextState.acceptedAnswers >= 1, "solution-finder");
  maybeUnlock(nextState.acceptedAnswers >= 3, "trusted-helper");
  maybeUnlock(nextState.acceptedAnswers >= 6, "accepted-expert");
  maybeUnlock(nextState.groupsCreated >= 1, "group-starter");
  maybeUnlock(nextState.messagesSent >= 5 || nextState.groupsCreated >= 1, "community-connector");
  maybeUnlock(nextState.messagesSent >= 10 || nextState.groupsCreated >= 2, "study-buddy");

  return { nextState, earnedBadges };
}

function applyBadgeRewards(
  state: UserAchievementState,
  badges: MockBadge[],
) {
  const totalBadgePoints = badges.reduce(
    (total, badge) => total + (badge.pointsReward ?? 0),
    0,
  );

  return {
    nextState: {
      ...state,
      reputation: state.reputation + totalBadgePoints,
    },
    totalBadgePoints,
  };
}

export const useReputationStore = create<ReputationStore>()(
  persist(
    (set, get) => ({
      ...buildSeedState(),
      hasHydrated: false,
      setHasHydrated: (value) => set({ hasHydrated: value }),
      awardPoints: (userId, points, reason, targetUrl, options) => {
        const actionKey = options?.actionKey;

        if (hasProcessedAction(get().processedActionIds, actionKey)) {
          return {
            awarded: false,
            pointsAwarded: 0,
            badgesEarned: [],
          };
        }

        const event = buildEvent(
          userId,
          options?.type ?? "badge_earned",
          points,
          reason,
          targetUrl,
          actionKey,
        );

        set((state) => {
          const userState = ensureUserState(state.userStates, userId);

          return {
            userStates: {
              ...state.userStates,
              [userId]: {
                ...userState,
                reputation: userState.reputation + points,
              },
            },
            events: [event, ...state.events].sort(sortEvents),
            processedActionIds: actionKey
              ? [...state.processedActionIds, actionKey]
              : state.processedActionIds,
          };
        });

        return {
          awarded: true,
          pointsAwarded: points,
          badgesEarned: [],
          event,
        };
      },
      awardBadge: (userId, badgeId, targetUrl) => {
        const badge = getMockBadgeById(badgeId);

        if (!badge) {
          return {
            awarded: false,
            pointsAwarded: 0,
            badgesEarned: [],
          };
        }

        const userState = ensureUserState(get().userStates, userId);

        if (userState.badges.some((earned) => earned.badgeId === badgeId)) {
          return {
            awarded: false,
            pointsAwarded: 0,
            badgesEarned: [],
          };
        }

        const unlocked = unlockBadgeIfNeeded(userState, badgeId);

        if (!unlocked.earnedBadge) {
          return {
            awarded: false,
            pointsAwarded: 0,
            badgesEarned: [],
          };
        }

        const badgeReward = badge.pointsReward ?? 0;
        const badgeEvent = buildEvent(
          userId,
          "badge_earned",
          badgeReward,
          `Unlocked ${badge.name}`,
          targetUrl,
          `badge-earned:${userId}:${badgeId}`,
        );

        set((state) => ({
          userStates: {
            ...state.userStates,
            [userId]: {
              ...unlocked.nextState,
              reputation: unlocked.nextState.reputation + badgeReward,
            },
          },
          events: [badgeEvent, ...state.events].sort(sortEvents),
          processedActionIds: [...state.processedActionIds, `badge-earned:${userId}:${badgeId}`],
        }));

        return {
          awarded: true,
          pointsAwarded: badgeReward,
          badgesEarned: [badge],
          event: badgeEvent,
        };
      },
      recordQuestionCreated: (userId, questionId) => {
        const actionKey = `question-created:${questionId}`;

        if (hasProcessedAction(get().processedActionIds, actionKey)) {
          return { awarded: false, pointsAwarded: 0, badgesEarned: [] };
        }

        const userState = ensureUserState(get().userStates, userId);
        const nextState = { ...userState, reputation: userState.reputation + 5, questionsAsked: userState.questionsAsked + 1 };
        const badgeEvaluation = evaluateBadgeUnlocks(nextState);
        const withBadgeRewards = applyBadgeRewards(
          badgeEvaluation.nextState,
          badgeEvaluation.earnedBadges,
        );
        const event = buildEvent(
          userId,
          "question_created",
          5,
          "Asked a new question",
          `/questions/${questionId}`,
          actionKey,
        );

        set((state) => ({
          userStates: {
            ...state.userStates,
            [userId]: withBadgeRewards.nextState,
          },
          events: [event, ...state.events].sort(sortEvents),
          processedActionIds: [...state.processedActionIds, actionKey],
        }));

        return {
          awarded: true,
          pointsAwarded: 5 + withBadgeRewards.totalBadgePoints,
          badgesEarned: badgeEvaluation.earnedBadges,
          event,
        };
      },
      recordAnswerPosted: (userId, questionId, answerId) => {
        const actionKey = `answer-posted:${answerId}`;

        if (hasProcessedAction(get().processedActionIds, actionKey)) {
          return { awarded: false, pointsAwarded: 0, badgesEarned: [] };
        }

        const userState = ensureUserState(get().userStates, userId);
        const nextState = { ...userState, reputation: userState.reputation + 10, answersGiven: userState.answersGiven + 1 };
        const badgeEvaluation = evaluateBadgeUnlocks(nextState);
        const withBadgeRewards = applyBadgeRewards(
          badgeEvaluation.nextState,
          badgeEvaluation.earnedBadges,
        );
        const event = buildEvent(
          userId,
          "answer_posted",
          10,
          "Posted an answer",
          `/questions/${questionId}`,
          actionKey,
        );

        set((state) => ({
          userStates: {
            ...state.userStates,
            [userId]: withBadgeRewards.nextState,
          },
          events: [event, ...state.events].sort(sortEvents),
          processedActionIds: [...state.processedActionIds, actionKey],
        }));

        return {
          awarded: true,
          pointsAwarded: 10 + withBadgeRewards.totalBadgePoints,
          badgesEarned: badgeEvaluation.earnedBadges,
          event,
        };
      },
      recordAnswerAccepted: (answerAuthorId, questionId, answerId) => {
        const actionKey = `answer-accepted:${answerId}`;

        if (hasProcessedAction(get().processedActionIds, actionKey)) {
          return { awarded: false, pointsAwarded: 0, badgesEarned: [] };
        }

        const userState = ensureUserState(get().userStates, answerAuthorId);
        const nextState = {
          ...userState,
          reputation: userState.reputation + 25,
          acceptedAnswers: userState.acceptedAnswers + 1,
        };
        const badgeEvaluation = evaluateBadgeUnlocks(nextState);
        const withBadgeRewards = applyBadgeRewards(
          badgeEvaluation.nextState,
          badgeEvaluation.earnedBadges,
        );
        const event = buildEvent(
          answerAuthorId,
          "answer_accepted",
          25,
          "Earned an accepted answer",
          `/questions/${questionId}`,
          actionKey,
        );

        set((state) => ({
          userStates: {
            ...state.userStates,
            [answerAuthorId]: withBadgeRewards.nextState,
          },
          events: [event, ...state.events].sort(sortEvents),
          processedActionIds: [...state.processedActionIds, actionKey],
        }));

        return {
          awarded: true,
          pointsAwarded: 25 + withBadgeRewards.totalBadgePoints,
          badgesEarned: badgeEvaluation.earnedBadges,
          event,
        };
      },
      recordGroupCreated: (userId, conversationId) => {
        const actionKey = `group-created:${conversationId}`;

        if (hasProcessedAction(get().processedActionIds, actionKey)) {
          return { awarded: false, pointsAwarded: 0, badgesEarned: [] };
        }

        const userState = ensureUserState(get().userStates, userId);
        const nextState = {
          ...userState,
          reputation: userState.reputation + 8,
          groupsCreated: userState.groupsCreated + 1,
        };
        const badgeEvaluation = evaluateBadgeUnlocks(nextState);
        const withBadgeRewards = applyBadgeRewards(
          badgeEvaluation.nextState,
          badgeEvaluation.earnedBadges,
        );
        const event = buildEvent(
          userId,
          "group_created",
          8,
          "Created a study group",
          "/messages",
          actionKey,
        );

        set((state) => ({
          userStates: {
            ...state.userStates,
            [userId]: withBadgeRewards.nextState,
          },
          events: [event, ...state.events].sort(sortEvents),
          processedActionIds: [...state.processedActionIds, actionKey],
        }));

        return {
          awarded: true,
          pointsAwarded: 8 + withBadgeRewards.totalBadgePoints,
          badgesEarned: badgeEvaluation.earnedBadges,
          event,
        };
      },
      recordMessageSent: (userId, conversationId, messageId) => {
        const actionKey = `message-sent:${messageId}`;

        if (hasProcessedAction(get().processedActionIds, actionKey)) {
          return { awarded: false, pointsAwarded: 0, badgesEarned: [] };
        }

        const userState = ensureUserState(get().userStates, userId);
        const firstMessageBonus = userState.messagesSent === 0 ? 2 : 0;
        const nextState = {
          ...userState,
          reputation: userState.reputation + firstMessageBonus,
          messagesSent: userState.messagesSent + 1,
        };
        const badgeEvaluation = evaluateBadgeUnlocks(nextState);
        const withBadgeRewards = applyBadgeRewards(
          badgeEvaluation.nextState,
          badgeEvaluation.earnedBadges,
        );
        const event = buildEvent(
          userId,
          "message_sent",
          firstMessageBonus,
          firstMessageBonus > 0 ? "Sent a first chat message" : "Stayed active in chat",
          "/messages",
          actionKey,
        );

        set((state) => ({
          userStates: {
            ...state.userStates,
            [userId]: withBadgeRewards.nextState,
          },
          events:
            firstMessageBonus > 0 ? [event, ...state.events].sort(sortEvents) : state.events,
          processedActionIds: [...state.processedActionIds, actionKey],
        }));

        return {
          awarded: firstMessageBonus > 0 || badgeEvaluation.earnedBadges.length > 0,
          pointsAwarded: firstMessageBonus + withBadgeRewards.totalBadgePoints,
          badgesEarned: badgeEvaluation.earnedBadges,
          event: firstMessageBonus > 0 ? event : undefined,
        };
      },
      getUserReputation: (userId) => {
        const baseStats = getBaseUserStats(userId);
        const userState = ensureUserState(get().userStates, userId);

        return baseStats.reputation + userState.reputation;
      },
      getUserBadges: (userId) =>
        ensureUserState(get().userStates, userId).badges.map((earnedBadge) => ({
          ...earnedBadge,
          badge: getMockBadgeById(earnedBadge.badgeId),
        })),
      getUserStats: (userId) => {
        const baseStats = getBaseUserStats(userId);
        const userState = ensureUserState(get().userStates, userId);

        return {
          reputation: baseStats.reputation + userState.reputation,
          questionsAsked: baseStats.questionsAsked + userState.questionsAsked,
          answersGiven: baseStats.answersGiven + userState.answersGiven,
          acceptedAnswers: baseStats.acceptedAnswers + userState.acceptedAnswers,
          groupsCreated: userState.groupsCreated,
          messagesSent: userState.messagesSent,
          badgesEarned: baseStats.badgesEarned + userState.badges.length,
        };
      },
      getUserRecentReputationEvents: (userId) =>
        get()
          .events
          .filter((event) => event.userId === userId)
          .sort(sortEvents)
          .slice(0, 8),
      clearReputationDemoData: () => set(buildSeedState()),
    }),
    {
      name: REPUTATION_STORE_KEY,
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    },
  ),
);

export function getBaseBadgeSeedCount(userId: string) {
  const baseUser = mockUsers.find((user) => user.id === userId);
  return baseUser?.stats.badgesEarned ?? 0;
}
