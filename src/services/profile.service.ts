import { apiClient } from "@/lib/api-client";
import type { LeaderboardEntry } from "@/lib/leaderboard";
import type { MockUser } from "@/lib/mock-users";

export interface UserProfile {
  id: string;
  email: string;
  username: string;
  fullName: string;
  headline?: string;
  bio?: string;
  avatarUrl?: string;
  department?: string;
  role: "STUDENT" | "INSTRUCTOR" | "ADMIN";
  reputationPoints?: number;
  skills?: string[];
  githubUrl?: string;
  linkedinUrl?: string;
  university?: string;
  location?: string;
  portfolioUrl?: string;
  questionsCount?: number;
  answersCount?: number;
  badgesCount?: number;
}

export interface UpdateProfileRequest {
  fullName?: string;
  username?: string;
  headline?: string;
  bio?: string;
  avatarUrl?: string;
  department?: string;
  skills?: string[];
  githubUrl?: string;
  linkedinUrl?: string;
  university?: string;
  location?: string;
  portfolioUrl?: string;
}

export interface LeaderboardQueryParams {
  timeframe?: string;
  role?: string;
  department?: string;
  page?: number;
  size?: number;
}

export interface RawLeaderboardItem {
  id?: string | number;
  userId?: string | number;
  rank?: number;
  name?: string;
  fullName?: string;
  firstName?: string;
  lastName?: string;
  username?: string;
  email?: string;
  role?: string;
  department?: string;
  reputation?: number;
  reputationScore?: number;
  points?: number;
  questionsCount?: number;
  answersCount?: number;
  helpfulCount?: number;
  verifiedCount?: number;
  acceptedCount?: number;
  badgesCount?: number;
  avatarUrl?: string;
  profileImageUrl?: string;
  techStack?: string[] | string;
}

type PageLike<T> = {
  content?: T[];
  payload?: T[];
  data?: T[];
};

function normalizeRole(roleRaw?: string): "STUDENT" | "INSTRUCTOR" | "ADMIN" {
  const cleaned = String(roleRaw || "student").replace(/^ROLE_/i, "").toUpperCase();
  if (cleaned === "INSTRUCTOR") return "INSTRUCTOR";
  if (cleaned === "ADMIN") return "ADMIN";
  return "STUDENT";
}

export function normalizeUserProfile(raw: Record<string, unknown>): UserProfile {
  const data = (raw.payload || raw.data || raw) as Record<string, unknown>;
  const firstName = (data.firstName || data.first_name) as string | undefined;
  const lastName = (data.lastName || data.last_name) as string | undefined;
  const combinedName = firstName && lastName ? `${firstName} ${lastName}` : firstName || lastName;

  const rawName =
    data.fullName ||
    data.full_name ||
    data.name ||
    combinedName ||
    data.username ||
    "Community Member";

  const rawRole = (data.role || (Array.isArray(data.roles) ? data.roles[0] : "") || "student") as string;
  const techStack = (data.techStack || data.skills || data.topics) as string[] | string | undefined;
  const skillsArray = Array.isArray(techStack)
    ? techStack
    : typeof techStack === "string"
      ? techStack.split(",").map((s) => s.trim()).filter(Boolean)
      : [];

  const rawRep = data.reputation ?? data.reputationScore ?? data.reputationPoints ?? data.points;

  return {
    id: String(data.id || data.userId || data.user_id || ""),
    email: String(data.email || ""),
    username: String(data.username || "user"),
    fullName: String(rawName).trim(),
    headline: (data.headline || data.title || data.department) as string | undefined,
    bio: (data.bio || data.about) as string | undefined,
    avatarUrl: (data.avatarUrl || data.avatar || data.profileImageUrl || data.profile_image_url) as string | undefined,
    department: (data.department || data.major) as string | undefined,
    role: normalizeRole(rawRole),
    reputationPoints: typeof rawRep === "number" ? rawRep : Number(rawRep) || 0,
    skills: skillsArray,
    githubUrl: (data.githubUrl || data.github) as string | undefined,
    linkedinUrl: (data.linkedinUrl || data.linkedin) as string | undefined,
    university: (data.university || data.education) as string | undefined,
    location: (data.location || data.city) as string | undefined,
    portfolioUrl: (data.portfolioUrl || data.portfolio || data.websiteUrl || data.website) as string | undefined,
    questionsCount: Number(data.questionsCount ?? data.questionsAsked ?? 0),
    answersCount: Number(data.answersCount ?? data.answersGiven ?? 0),
    badgesCount: Number(data.badgesCount ?? data.badgesEarned ?? 0),
  };
}

export function normalizeLeaderboardItem(item: RawLeaderboardItem, index: number): LeaderboardEntry {
  const roleRaw = (item.role || "student").toLowerCase();
  const role = roleRaw === "admin" || roleRaw === "instructor" ? roleRaw : "student";

  const firstName = item.firstName || ((item as Record<string, unknown>).first_name as string);
  const lastName = item.lastName || ((item as Record<string, unknown>).last_name as string);
  const combinedName = firstName && lastName ? `${firstName} ${lastName}` : firstName || lastName;

  const fullName =
    item.fullName ||
    item.name ||
    combinedName ||
    item.username ||
    "Community Member";

  const reputation =
    item.reputationScore ??
    item.reputation ??
    item.points ??
    0;

  const avatar = item.profileImageUrl || item.avatarUrl || "";

  const techStack = item.techStack;
  const topicsArray = Array.isArray(techStack)
    ? techStack
    : typeof techStack === "string"
      ? techStack.split(",").map((s) => s.trim()).filter(Boolean)
      : ["Java", "Spring Boot", "Full Stack"];

  const verified = item.verifiedCount ?? item.acceptedCount ?? item.helpfulCount ?? 0;
  const accepted = item.acceptedCount ?? item.helpfulCount ?? 0;
  const questions = item.questionsCount ?? 0;
  const answers = item.answersCount ?? 0;

  const username = item.username || (item.email ? item.email.split("@")[0] : fullName.toLowerCase().replace(/\s+/g, "_"));

  const user: MockUser = {
    id: String(item.userId || item.id || `lb-${index + 1}`),
    fullName: fullName.trim(),
    username,
    email: item.email || `${username}@cortex.com`,
    password: "",
    role,
    title: role === "instructor" ? "Instructor" : "Student Member",
    bio: "Active Cortex Community Member",
    avatarUrl: avatar,
    profileImageUrl: avatar,
    university: "",
    major: "",
    year: "",
    department: item.department || "",
    location: "",
    learningFocus: "",
    careerGoal: "",
    skills: topicsArray,
    topics: topicsArray,
    joinedAt: "",
    reputation,
    questionsAsked: questions,
    answersGiven: answers,
    acceptedAnswers: accepted,
    socialLinks: {
      github: "",
      linkedin: "",
      telegram: "",
      facebook: "",
      portfolio: "",
    },
    stats: {
      questionsAsked: questions,
      answersGiven: answers,
      acceptedAnswers: accepted,
      reputation,
      badgesEarned: item.badgesCount ?? Math.floor(reputation / 50),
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
    reputation,
    acceptedAnswers: accepted,
    answersGiven: answers,
    questionsAsked: questions,
    badgesEarned: item.badgesCount ?? Math.floor(reputation / 50),
    groupsCreated: 0,
    messagesSent: 0,
    earnedBadges: [],
    featuredTopics: topicsArray,
    trendPoints: 0,
  };
}

function normalizeUserSearchItem(u: Record<string, unknown>, index: number): RawLeaderboardItem {
  const firstName = (u.firstName || u.first_name) as string | undefined;
  const lastName = (u.lastName || u.last_name) as string | undefined;
  const combinedName = firstName && lastName ? `${firstName} ${lastName}` : firstName || lastName;

  const rawName =
    u.fullName ||
    u.full_name ||
    u.name ||
    combinedName ||
    u.username ||
    `User ${index + 1}`;

  const uid = String(u.id || u.userId || u.user_id || u._id || `user-${index + 1}`);

  return {
    id: uid,
    userId: uid,
    name: String(rawName).trim(),
    fullName: String(rawName).trim(),
    username: String(u.username || u.email?.toString().split("@")[0] || "user"),
    email: String(u.email || ""),
    role: String(u.role || (Array.isArray(u.roles) ? u.roles[0] : "") || "student").toUpperCase(),
    avatarUrl: (u.avatarUrl || u.avatar || u.profileImageUrl || u.profile_image_url) as string | undefined,
    profileImageUrl: (u.profileImageUrl || u.profile_image_url || u.avatarUrl || u.avatar) as string | undefined,
  };
}

export const profileService = {
  // GET /api/v1/profiles/me
  async getMyProfile(): Promise<UserProfile> {
    const res = await apiClient.get<Record<string, unknown>>("/profiles/me");
    return normalizeUserProfile(res);
  },

  // GET /api/v1/profiles/{id}
  async getProfileById(userId: string): Promise<UserProfile> {
    const res = await apiClient.get<Record<string, unknown>>(`/profiles/${userId}`);
    return normalizeUserProfile(res);
  },

  // PUT /api/v1/profiles/me
  async updateMyProfile(payload: UpdateProfileRequest | Record<string, unknown>): Promise<UserProfile> {
    const p = payload as UpdateProfileRequest;
    const body = {
      fullName: p.fullName || (payload as Record<string, unknown>).name,
      username: p.username,
      avatarUrl: p.avatarUrl || (payload as Record<string, unknown>).avatarUrl,
      profileImageUrl: p.avatarUrl || (payload as Record<string, unknown>).avatarUrl,
      bio: p.bio,
      university: p.university || p.department,
      location: p.location,
      portfolioUrl: p.portfolioUrl || (payload as Record<string, unknown>).portfolio,
      techStack: p.skills,
    };

    const res = await apiClient.put<Record<string, unknown>>("/profiles/me", body);
    return normalizeUserProfile(res);
  },

  // Update profile alias for compatibility
  async updateProfile(payload: UpdateProfileRequest): Promise<UserProfile> {
    return this.updateMyProfile(payload);
  },

  // POST /api/v1/profiles/avatar
  async uploadAvatar(file: File): Promise<string> {
    const formData = new FormData();
    formData.append("file", file);

    const res = await apiClient.post<Record<string, unknown> | string>("/profiles/avatar", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });

    if (typeof res === "string" && res) return res;
    if (res && typeof res === "object") {
      const obj = res as Record<string, unknown>;
      if (typeof obj.payload === "string") return obj.payload;
      if (obj.payload && typeof obj.payload === "object") {
        const p = obj.payload as Record<string, unknown>;
        const url = p.avatarUrl || p.fileUrl || p.url;
        if (typeof url === "string" && url) return url;
      }
      const direct = obj.avatarUrl || obj.fileUrl || obj.url;
      if (typeof direct === "string" && direct) return direct;
    }
    return "";
  },

  // GET /api/v1/profiles/search?q={query}
  async searchProfiles(query: string): Promise<RawLeaderboardItem[]> {
    const q = query.trim();
    try {
      const res = await apiClient.get<Record<string, unknown>[] | PageLike<Record<string, unknown>>>("/profiles/search", {
        params: { q },
      });

      let rawList: Record<string, unknown>[] = [];
      if (Array.isArray(res)) {
        rawList = res;
      } else if (res && typeof res === "object") {
        const obj = res as { content?: Record<string, unknown>[]; payload?: Record<string, unknown>[]; data?: Record<string, unknown>[] };
        if (Array.isArray(obj.payload)) rawList = obj.payload;
        else if (Array.isArray(obj.data)) rawList = obj.data;
        else if (Array.isArray(obj.content)) rawList = obj.content;
      }

      if (rawList.length > 0) {
        return rawList.map(normalizeUserSearchItem);
      }
    } catch {
      // Fallback to empty list
    }
    return [];
  },

  // Fetch leaderboard rankings from GET /api/v1/leaderboard
  async getLeaderboard(params?: LeaderboardQueryParams) {
    return apiClient.get<RawLeaderboardItem[] | PageLike<RawLeaderboardItem>>("/leaderboard", {
      params: params as Record<string, string | number | boolean | undefined | null>,
    });
  },

  // Fetch instructor metrics from GET /api/v1/instructors/stats
  async getInstructorStats() {
    return apiClient.get<Record<string, unknown>>("/instructors/stats");
  },
};

export default profileService;
