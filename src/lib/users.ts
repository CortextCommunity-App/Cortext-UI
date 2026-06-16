import { getMockBadgeById, type MockBadge } from "@/data/mock-badges";
import { getMockAchievementsByUserId } from "@/lib/mock-achievements";
import type { MockAnswer, MockQuestion } from "@/lib/mock-questions";
import { mockQuestions } from "@/lib/mock-questions";
import { mockUsers, type MockUser } from "@/lib/mock-users";
import type { UserAchievementState, UserEarnedBadge } from "@/store/use-reputation-store";

type PublicUserStats = {
  reputation: number;
  questionsAsked: number;
  answersGiven: number;
  acceptedAnswers: number;
  groupsCreated: number;
  messagesSent: number;
  badgesEarned: number;
  challengesCompleted: number;
  eventsJoined: number;
  certificatesEarned: number;
};

export type UserAnswerPreview = {
  answer: MockAnswer;
  question: MockQuestion;
};

export function getMockUserByUsername(username?: string | null) {
  if (!username) {
    return null;
  }

  return (
    mockUsers.find(
      (user) => user.username.toLowerCase() === username.trim().toLowerCase(),
    ) ?? null
  );
}

function sortQuestionsByActivity(left: MockQuestion, right: MockQuestion) {
  const leftTime = left.updatedAtTimestamp ?? left.createdAtTimestamp ?? 0;
  const rightTime = right.updatedAtTimestamp ?? right.createdAtTimestamp ?? 0;

  return rightTime - leftTime;
}

export function mergeQuestionsWithSeed(persistedQuestions: MockQuestion[] = []) {
  const persistedSorted = [...persistedQuestions].sort(sortQuestionsByActivity);
  const merged = [...persistedSorted, ...mockQuestions];
  const seen = new Set<string>();

  return merged.filter((question) => {
    if (seen.has(question.id)) {
      return false;
    }

    seen.add(question.id);
    return true;
  });
}

export function getPublicUserStats(
  user: MockUser,
  overrides?: Partial<UserAchievementState>,
): PublicUserStats {
  return {
    reputation: user.stats.reputation + (overrides?.reputation ?? 0),
    questionsAsked: user.stats.questionsAsked + (overrides?.questionsAsked ?? 0),
    answersGiven: user.stats.answersGiven + (overrides?.answersGiven ?? 0),
    acceptedAnswers: user.stats.acceptedAnswers + (overrides?.acceptedAnswers ?? 0),
    groupsCreated: overrides?.groupsCreated ?? 0,
    messagesSent: overrides?.messagesSent ?? 0,
    badgesEarned: user.stats.badgesEarned + (overrides?.badges?.length ?? 0),
    challengesCompleted: user.stats.challengesCompleted,
    eventsJoined: user.stats.eventsJoined,
    certificatesEarned: user.stats.certificatesEarned,
  };
}

function getDerivedBadgeIds(
  user: MockUser,
  stats: Pick<
    PublicUserStats,
    | "questionsAsked"
    | "answersGiven"
    | "acceptedAnswers"
    | "groupsCreated"
    | "messagesSent"
  >,
) {
  const badgeIds = new Set<string>();

  if (stats.questionsAsked >= 1) badgeIds.add("first-question");
  if (stats.questionsAsked >= 3) badgeIds.add("curious-learner");
  if (stats.questionsAsked >= 5) badgeIds.add("topic-explorer");

  if (stats.answersGiven >= 1) badgeIds.add("first-answer");
  if (stats.answersGiven >= 3) badgeIds.add("helpful-answer");
  if (stats.answersGiven >= 6) badgeIds.add("discussion-helper");

  if (stats.acceptedAnswers >= 1) badgeIds.add("solution-finder");
  if (stats.acceptedAnswers >= 3) badgeIds.add("trusted-helper");
  if (stats.acceptedAnswers >= 6) badgeIds.add("accepted-expert");

  if (stats.groupsCreated >= 1) badgeIds.add("group-starter");
  if (stats.messagesSent >= 5 || stats.groupsCreated >= 1) {
    badgeIds.add("community-connector");
  }
  if (stats.messagesSent >= 10 || stats.groupsCreated >= 2) {
    badgeIds.add("study-buddy");
  }

  if (user.role === "instructor") {
    badgeIds.add("verified-instructor");
    if (stats.answersGiven >= 10 || stats.acceptedAnswers >= 3) {
      badgeIds.add("mentor-voice");
    }
  }

  if (user.role === "admin") {
    badgeIds.add("community-guardian");
  }

  return badgeIds;
}

export function getPublicUserBadges(
  user: MockUser,
  stats: Pick<
    PublicUserStats,
    | "questionsAsked"
    | "answersGiven"
    | "acceptedAnswers"
    | "groupsCreated"
    | "messagesSent"
  >,
  earnedBadges: UserEarnedBadge[] = [],
): Array<{ badge: MockBadge; earnedAt?: string }> {
  const derivedIds = getDerivedBadgeIds(user, stats);
  const achievementIds = getMockAchievementsByUserId(user.id)
    .filter((achievement) => achievement.type === "Badge")
    .map((achievement) => achievement.id);
  const earnedIds = earnedBadges.map((badge) => badge.badgeId);

  return Array.from(new Set([...achievementIds, ...earnedIds, ...Array.from(derivedIds)]))
    .map((badgeId) => {
      const badge = getMockBadgeById(badgeId);
      const earnedBadge = earnedBadges.find((item) => item.badgeId === badgeId);

      if (!badge) {
        return null;
      }

      return {
        badge,
        earnedAt: earnedBadge?.earnedAt,
      };
    })
    .filter((item) => item !== null);
}

export function getRecentQuestionsForUser(
  user: MockUser,
  questions: MockQuestion[],
  limit = 4,
) {
  return questions
    .filter((question) => question.authorName === user.fullName)
    .sort(sortQuestionsByActivity)
    .slice(0, limit);
}

export function getRecentAnswersForUser(
  user: MockUser,
  questions: MockQuestion[],
  limit = 4,
) {
  return questions
    .flatMap((question) =>
      question.answers.map((answer) => ({
        answer,
        question,
      })),
    )
    .filter((item) => item.answer.authorName === user.fullName)
    .sort(
      (left, right) =>
        (right.answer.updatedAtTimestamp ??
          right.answer.createdAtTimestamp ??
          0) -
        (left.answer.updatedAtTimestamp ?? left.answer.createdAtTimestamp ?? 0),
    )
    .slice(0, limit);
}
