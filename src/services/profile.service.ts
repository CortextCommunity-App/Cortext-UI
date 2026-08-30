import { apiClient } from "@/lib/api-client";
import type { LeaderboardEntry } from "@/lib/leaderboard";
import type { MockUser } from "@/lib/mock-users";

export interface LeaderboardQueryParams {
  timeframe?: string;
  role?: string;
  page?: number;
  size?: number;
}

export interface RawLeaderboardItem {
  id?: string | number;
  userId?: string | number;
  rank?: number;
  name?: string;
  fullName?: string;
  username?: string;
  email?: string;
  role?: string;
  reputation?: number;
  points?: number;
  questionsCount?: number;
  answersCount?: number;
  helpfulCount?: number;
  badgesCount?: number;
  avatarUrl?: string;
  profileImageUrl?: string;
}

export function normalizeLeaderboardItem(item: RawLeaderboardItem, index: number): LeaderboardEntry {
  const roleRaw = (item.role || "student").toLowerCase();
  const role = roleRaw === "admin" || roleRaw === "instructor" ? roleRaw : "student";
  const fullName =
    item.fullName ||
    item.name ||
    item.username ||
    "Community Member";

  const user: MockUser = {
    id: String(item.userId || item.id || `lb-${index + 1}`),
    fullName,
    username: item.username || fullName.toLowerCase().replace(/\s+/g, "_"),
    email: item.email || `${item.username || "user"}@cortex.com`,
    password: "",
    role,
    title: role === "instructor" ? "Instructor" : "Student Member",
    bio: "Active Cortex Community Member",
    avatarUrl: item.avatarUrl || item.profileImageUrl || "",
    profileImageUrl: item.profileImageUrl || item.avatarUrl || "",
    university: "",
    major: "",
    year: "",
    department: "",
    location: "",
    learningFocus: "",
    careerGoal: "",
    skills: [],
    topics: ["Java", "Spring Boot", "Full Stack"],
    joinedAt: "",
    reputation: item.reputation ?? item.points ?? 0,
    questionsAsked: item.questionsCount ?? 0,
    answersGiven: item.answersCount ?? 0,
    acceptedAnswers: item.helpfulCount ?? 0,
    socialLinks: {
      github: "",
      linkedin: "",
      telegram: "",
      facebook: "",
      portfolio: "",
    },
    stats: {
      questionsAsked: item.questionsCount ?? 0,
      answersGiven: item.answersCount ?? 0,
      acceptedAnswers: item.helpfulCount ?? 0,
      reputation: item.reputation ?? item.points ?? 0,
      badgesEarned: item.badgesCount ?? 0,
      challengesCompleted: 0,
      eventsJoined: 0,
      certificatesEarned: 0,
    },
  };

  return {
    user,
    rank: item.rank || index + 1,
    roleLabel: role.charAt(0).toUpperCase() + role.slice(1),
    title: user.title,
    reputation: item.reputation ?? item.points ?? 0,
    acceptedAnswers: item.helpfulCount ?? 0,
    answersGiven: item.answersCount ?? 0,
    questionsAsked: item.questionsCount ?? 0,
    badgesEarned: item.badgesCount ?? 0,
    groupsCreated: 0,
    messagesSent: 0,
    earnedBadges: [],
    featuredTopics: user.topics,
    trendPoints: 0,
  };
}

export const profileService = {
  // Fetch leaderboard rankings from GET /api/v1/leaderboard using native Fetch
  async getLeaderboard(params?: LeaderboardQueryParams) {
    return apiClient.get<RawLeaderboardItem[] | { content: RawLeaderboardItem[] }>("/leaderboard", {
      params: params as Record<string, string | number | boolean | undefined | null>,
    });
  },

  // Fetch current user full profile from GET /api/v1/profiles/me
  async getMyProfile() {
    return apiClient.get<Record<string, unknown>>("/profiles/me");
  },

  // Fetch instructor metrics from GET /api/v1/instructors/stats
  async getInstructorStats() {
    return apiClient.get<Record<string, unknown>>("/instructors/stats");
  },

  // Update profile via PUT /api/v1/profiles/me
  async updateProfile(payload: {
    fullName?: string;
    username?: string;
    bio?: string;
    university?: string;
    location?: string;
    portfolioUrl?: string;
    skills?: string[];
  }) {
    return apiClient.put("/profiles/me", payload);
  },
};

export default profileService;
