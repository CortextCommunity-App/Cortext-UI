import type { MockUser } from "@/lib/mock-users";
import type {
  ReputationEvent,
  UserAchievementState,
  UserEarnedBadge,
} from "@/store/use-reputation-store";
import { getMockBadgeById } from "@/data/mock-badges";
import type { UserRole } from "@/types/auth";

export type LeaderboardRoleFilter = "all" | "student" | "instructor";
export type LeaderboardMetric =
  | "reputation"
  | "acceptedAnswers"
  | "answersGiven"
  | "questionsAsked"
  | "badges";
export type LeaderboardTimeframe = "all" | "monthly" | "weekly";

export type LeaderboardEntry = {
  user: MockUser;
  rank: number;
  roleLabel: string;
  title: string;
  reputation: number;
  acceptedAnswers: number;
  answersGiven: number;
  questionsAsked: number;
  badgesEarned: number;
  groupsCreated: number;
  messagesSent: number;
  earnedBadges: Array<UserEarnedBadge & { badgeName: string | null }>;
  featuredTopics: string[];
  trendPoints: number;
};

type LeaderboardBuildOptions = {
  users: MockUser[];
  userStates?: Record<string, UserAchievementState>;
  events?: ReputationEvent[];
  roleFilter?: LeaderboardRoleFilter;
  metric?: LeaderboardMetric;
  timeframe?: LeaderboardTimeframe;
  searchQuery?: string;
};

const timeframeWindows = {
  all: null,
  monthly: 1000 * 60 * 60 * 24 * 30,
  weekly: 1000 * 60 * 60 * 24 * 7,
} as const;

const timeframeSimulationScale = {
  monthly: 0.34,
  weekly: 0.16,
} as const;

function formatRole(role: UserRole) {
  return role.charAt(0).toUpperCase() + role.slice(1);
}

function getRecentEvents(
  events: ReputationEvent[],
  userId: string,
  timeframe: LeaderboardTimeframe,
) {
  if (timeframe === "all") {
    return events.filter((event) => event.userId === userId);
  }

  const windowMs = timeframeWindows[timeframe];
  const cutoff = Date.now() - windowMs;

  return events.filter(
    (event) => event.userId === userId && event.createdAtTimestamp >= cutoff,
  );
}

function simulateMetric(baseValue: number, timeframe: LeaderboardTimeframe) {
  if (timeframe === "all") {
    return baseValue;
  }

  return Math.max(0, Math.round(baseValue * timeframeSimulationScale[timeframe]));
}

function buildTimeframeStats(
  user: MockUser,
  userState: UserAchievementState | undefined,
  recentEvents: ReputationEvent[],
  timeframe: LeaderboardTimeframe,
) {
  if (timeframe === "all") {
    return {
      reputation: user.stats.reputation + (userState?.reputation ?? 0),
      acceptedAnswers: user.stats.acceptedAnswers + (userState?.acceptedAnswers ?? 0),
      answersGiven: user.stats.answersGiven + (userState?.answersGiven ?? 0),
      questionsAsked: user.stats.questionsAsked + (userState?.questionsAsked ?? 0),
      badgesEarned: user.stats.badgesEarned + (userState?.badges.length ?? 0),
      groupsCreated: userState?.groupsCreated ?? 0,
      messagesSent: userState?.messagesSent ?? 0,
      trendPoints: recentEvents.reduce((total, event) => total + event.points, 0),
    };
  }

  const eventCounts = recentEvents.reduce(
    (totals, event) => {
      if (event.type === "question_created") {
        totals.questionsAsked += 1;
      }

      if (event.type === "answer_posted") {
        totals.answersGiven += 1;
      }

      if (event.type === "answer_accepted") {
        totals.acceptedAnswers += 1;
      }

      if (event.type === "group_created") {
        totals.groupsCreated += 1;
      }

      if (event.type === "message_sent") {
        totals.messagesSent += 1;
      }

      if (event.type === "badge_earned") {
        totals.badgesEarned += 1;
      }

      totals.reputation += event.points;
      return totals;
    },
    {
      reputation: 0,
      questionsAsked: 0,
      answersGiven: 0,
      acceptedAnswers: 0,
      badgesEarned: 0,
      groupsCreated: 0,
      messagesSent: 0,
    },
  );

  return {
    reputation: simulateMetric(user.stats.reputation, timeframe) + eventCounts.reputation,
    acceptedAnswers:
      simulateMetric(user.stats.acceptedAnswers, timeframe) + eventCounts.acceptedAnswers,
    answersGiven:
      simulateMetric(user.stats.answersGiven, timeframe) + eventCounts.answersGiven,
    questionsAsked:
      simulateMetric(user.stats.questionsAsked, timeframe) + eventCounts.questionsAsked,
    badgesEarned:
      simulateMetric(user.stats.badgesEarned, timeframe) + eventCounts.badgesEarned,
    groupsCreated: eventCounts.groupsCreated,
    messagesSent: eventCounts.messagesSent,
    trendPoints: eventCounts.reputation,
  };
}

function getMetricValue(entry: Omit<LeaderboardEntry, "rank">, metric: LeaderboardMetric) {
  if (metric === "acceptedAnswers") {
    return entry.acceptedAnswers;
  }

  if (metric === "answersGiven") {
    return entry.answersGiven;
  }

  if (metric === "questionsAsked") {
    return entry.questionsAsked;
  }

  if (metric === "badges") {
    return entry.badgesEarned;
  }

  return entry.reputation;
}

function compareEntries(
  left: Omit<LeaderboardEntry, "rank">,
  right: Omit<LeaderboardEntry, "rank">,
  metric: LeaderboardMetric,
) {
  const metricDiff = getMetricValue(right, metric) - getMetricValue(left, metric);

  if (metricDiff !== 0) {
    return metricDiff;
  }

  const fallbackMetrics: Array<keyof Pick<
    LeaderboardEntry,
    "reputation" | "acceptedAnswers" | "answersGiven" | "badgesEarned" | "questionsAsked"
  >> = ["reputation", "acceptedAnswers", "answersGiven", "badgesEarned", "questionsAsked"];

  for (const fallbackMetric of fallbackMetrics) {
    const diff = right[fallbackMetric] - left[fallbackMetric];

    if (diff !== 0) {
      return diff;
    }
  }

  return left.user.fullName.localeCompare(right.user.fullName);
}

function getFeaturedTopics(user: MockUser) {
  return Array.from(new Set([...user.skills.slice(0, 2), ...user.topics.slice(0, 2)])).slice(
    0,
    3,
  );
}

export function buildLeaderboardEntries({
  users,
  userStates = {},
  events = [],
  roleFilter = "all",
  metric = "reputation",
  timeframe = "all",
  searchQuery = "",
}: LeaderboardBuildOptions) {
  const normalizedSearch = searchQuery.trim().toLowerCase();

  const filteredByRole = users.filter((user) => {
    if (roleFilter === "all") {
      return user.role === "student" || user.role === "instructor";
    }

    return user.role === roleFilter;
  });

  const entries = filteredByRole
    .map((user) => {
      const userState = userStates[user.id];
      const recentEvents = getRecentEvents(events, user.id, timeframe);
      const timeframeStats = buildTimeframeStats(user, userState, recentEvents, timeframe);
      const earnedBadges = (userState?.badges ?? []).map((earnedBadge) => ({
        ...earnedBadge,
        badgeName: getMockBadgeById(earnedBadge.badgeId)?.name ?? null,
      }));

      return {
        user,
        roleLabel: formatRole(user.role),
        title: user.title,
        reputation: timeframeStats.reputation,
        acceptedAnswers: timeframeStats.acceptedAnswers,
        answersGiven: timeframeStats.answersGiven,
        questionsAsked: timeframeStats.questionsAsked,
        badgesEarned: timeframeStats.badgesEarned,
        groupsCreated: timeframeStats.groupsCreated,
        messagesSent: timeframeStats.messagesSent,
        earnedBadges,
        featuredTopics: getFeaturedTopics(user),
        trendPoints: timeframeStats.trendPoints,
      };
    })
    .filter((entry) => {
      if (!normalizedSearch) {
        return true;
      }

      return [
        entry.user.fullName,
        entry.user.username,
        entry.title,
        ...entry.user.skills,
        ...entry.user.topics,
      ]
        .join(" ")
        .toLowerCase()
        .includes(normalizedSearch);
    })
    .sort((left, right) => compareEntries(left, right, metric))
    .map((entry, index) => ({
      ...entry,
      rank: index + 1,
    }));

  return entries;
}

export function getMetricLabel(metric: LeaderboardMetric) {
  if (metric === "acceptedAnswers") {
    return "Accepted Answers";
  }

  if (metric === "answersGiven") {
    return "Answers Given";
  }

  if (metric === "questionsAsked") {
    return "Questions Asked";
  }

  if (metric === "badges") {
    return "Badges Earned";
  }

  return "Reputation";
}

export function getTimeframeDescription(timeframe: LeaderboardTimeframe) {
  if (timeframe === "monthly") {
    return "Monthly view blends mock baseline activity with any recent reputation events.";
  }

  if (timeframe === "weekly") {
    return "Weekly view blends mock baseline activity with any recent reputation events.";
  }

  return "All-time rankings combine mock user totals with your persisted Cortex activity.";
}
