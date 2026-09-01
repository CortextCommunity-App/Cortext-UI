import { apiClient } from "@/lib/api-client";

export interface LeaderboardUser {
  rank: number;
  id: string;
  username: string;
  fullName: string;
  avatarUrl?: string;
  role: "STUDENT" | "INSTRUCTOR" | "ADMIN";
  department?: string;
  reputationPoints: number;
  questionsCount?: number;
  acceptedAnswersCount?: number;
  badge?: string;
  answersCount?: number;
  verifiedCount?: number;
  techStack?: string[];
}

export type LeaderboardTimeframe = "all_time" | "monthly" | "weekly";

export interface LeaderboardQuery {
  timeframe?: LeaderboardTimeframe;
  role?: "STUDENT" | "INSTRUCTOR" | "ADMIN";
  department?: string;
  page?: number;
  size?: number;
}

export interface LeaderboardPage {
  content: LeaderboardUser[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}

type ApiRow = Partial<LeaderboardUser> & { userId?: string; profileImageUrl?: string; reputation?: number; reputationScore?: number; acceptedCount?: number };

function normalize(row: ApiRow, index: number): LeaderboardUser {
  const role = String(row.role ?? "STUDENT").replace(/^ROLE_/, "").toUpperCase();
  return {
    rank: Number(row.rank ?? index + 1),
    id: String(row.id ?? row.userId ?? ""),
    username: row.username ?? "user",
    fullName: row.fullName ?? row.username ?? "Community Member",
    avatarUrl: row.avatarUrl ?? row.profileImageUrl,
    role: role === "ADMIN" || role === "INSTRUCTOR" ? role : "STUDENT",
    department: row.department,
    reputationPoints: Number(row.reputationPoints ?? row.reputationScore ?? row.reputation ?? 0),
    questionsCount: Number(row.questionsCount ?? 0),
    answersCount: Number(row.answersCount ?? 0),
    acceptedAnswersCount: Number(row.acceptedAnswersCount ?? row.acceptedCount ?? 0),
    verifiedCount: Number(row.verifiedCount ?? 0),
    techStack: row.techStack ?? [],
  };
}

export const leaderboardService = {
  async getLeaderboard(query: LeaderboardQuery = {}): Promise<LeaderboardPage> {
    const result = await apiClient.get<Partial<LeaderboardPage> | ApiRow[]>("/leaderboard", {
      params: { timeframe: query.timeframe ?? "all_time", role: query.role, department: query.department, page: query.page ?? 0, size: query.size ?? 50 },
    });
    const content = Array.isArray(result) ? result : result.content ?? [];
    return {
      content: content.map(normalize),
      totalElements: Array.isArray(result) ? content.length : Number(result.totalElements ?? content.length),
      totalPages: Array.isArray(result) ? 1 : Number(result.totalPages ?? 1),
      number: Array.isArray(result) ? 0 : Number(result.number ?? 0),
      size: Array.isArray(result) ? content.length : Number(result.size ?? content.length),
    };
  },
};
