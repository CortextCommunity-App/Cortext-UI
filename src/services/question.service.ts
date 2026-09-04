import { apiClient } from "@/lib/api-client";
import type { MockQuestion, MockAnswer, QuestionStatus } from "@/lib/mock-questions";

// ─── Query params ────────────────────────────────────────────────────────────

export interface QuestionQueryParams {
  page?: number;
  size?: number;
  tag?: string;
  topic?: string;
  search?: string;
  filter?: string;
  categoryId?: string;
  sortBy?: string;
  status?: string;
}

function buildBackendParams(
  params?: QuestionQueryParams,
): Record<string, string | number> {
  const out: Record<string, string | number> = {};
  if (params?.page !== undefined) out.page = params.page;
  if (params?.size !== undefined) out.size = params.size;
  if (params?.categoryId) out.categoryId = params.categoryId;
  if (params?.sortBy) out.sortBy = params.sortBy;
  if (params?.status) out.status = params.status;

  const topicOrTag = params?.topic?.trim() || params?.tag?.trim();
  if (topicOrTag) {
    out.topic = topicOrTag;
  }

  if (params?.search?.trim()) out.search = params.search.trim();

  const filter = (params?.filter ?? "").toLowerCase().trim();
  if (filter && filter !== "latest") {
    out.filter = filter;
  }
  return out;
}

// ─── Raw backend DTOs ────────────────────────────────────────────────────────

export interface RawBackendAuthor {
  id?: string | number;
  firstName?: string;
  lastName?: string;
  username?: string;
  name?: string;
  role?: string;
  avatarUrl?: string;
  profileImageUrl?: string;
  profilePicture?: string;
}

export interface RawBackendTag {
  id?: string | number;
  tagName?: string;
  name?: string;
}

export interface RawBackendCategory {
  id?: string | number;
  categoryName?: string;
  name?: string;
}

export interface RawBackendAnswer {
  id: string | number;
  questionId?: string | number;
  author?: RawBackendAuthor;
  authorName?: string;
  authorRole?: string;
  authorAvatarUrl?: string;
  createdAt?: string;
  updatedAt?: string;
  content?: string;
  body?: string;
  upvoteCount?: number;
  upvotesCount?: number;
  isVerified?: boolean;
  verified?: boolean;
  isAccepted?: boolean;
  accepted?: boolean;
  isMine?: boolean;
}

export interface RawBackendQuestion {
  id: string | number;
  title?: string;
  content?: string;
  body?: string;
  status?: string;
  course?: string;
  topic?: string;
  category?: RawBackendCategory;
  categoryName?: string;
  author?: RawBackendAuthor;
  authorName?: string;
  authorRole?: string;
  authorAvatarUrl?: string;
  tags?: Array<string | RawBackendTag>;
  createdAt?: string;
  updatedAt?: string;
  hasVerifiedAnswer?: boolean;
  answersCount?: number;
  answerCount?: number;
  viewCount?: number;
  viewsCount?: number;
  upvoteCount?: number;
  upvotesCount?: number;
  votesCount?: number;
  isBookmarkedByCurrentUser?: boolean;
  isSaved?: boolean;
  isFollowingTopic?: boolean;
  isMine?: boolean;
  isAssigned?: boolean;
  imageUrl?: string;
  image_url?: string;
  answers?: RawBackendAnswer[];
}

export interface SnapshotDTO {
  questionsAsked: number;
  savedQuestions: number;
  helpfulAnswers: number;
  reputation: number;
}

export interface PopularTagDTO {
  id: string | number;
  name: string;
  count: number;
  tagName?: string;
}

export interface TopContributorDTO {
  id: string | number;
  name?: string;
  firstName?: string;
  lastName?: string;
  username: string;
  role?: string;
  avatarUrl?: string;
  profilePicture?: string;
  reputation: number;
  points?: number;
}

// ─── Normalizers ─────────────────────────────────────────────────────────────

export function normalizeBackendQuestion(item: RawBackendQuestion): MockQuestion {
  const authorName =
    item.author?.firstName && item.author?.lastName
      ? `${item.author.firstName} ${item.author.lastName}`.trim()
      : item.author?.username || item.author?.name || item.authorName || "Community Member";

  const rawRole = item.author?.role || item.authorRole || "student";
  const authorRole = (
    rawRole.charAt(0).toUpperCase() + rawRole.slice(1).toLowerCase()
  ) as "Student" | "Instructor" | "Admin";

  const authorAvatarUrl =
    item.author?.avatarUrl || item.author?.profileImageUrl || item.author?.profilePicture || item.authorAvatarUrl || undefined;

  const rawTags = item.tags ?? [];
  const tags: string[] = Array.isArray(rawTags)
    ? rawTags.map((t) => (typeof t === "string" ? t : (t.tagName ?? t.name ?? ""))).filter(Boolean)
    : [];

  const answersCount =
    typeof item.answersCount === "number"
      ? item.answersCount
      : typeof item.answerCount === "number"
        ? item.answerCount
        : (item.answers?.length ?? 0);

  const rawStatus = (item.status ?? "OPEN").toUpperCase();
  let status: QuestionStatus = "Open";
  if (item.hasVerifiedAnswer || rawStatus === "VERIFIED" || rawStatus === "INSTRUCTOR_VERIFIED") {
    status = "Instructor Verified";
  } else if (rawStatus === "RESOLVED" || rawStatus === "ACCEPTED" || rawStatus === "ANSWERED") {
    status = "Answered";
  } else if (answersCount === 0) {
    status = "Unanswered";
  }

  const course =
    item.category?.categoryName ?? item.category?.name ?? item.categoryName ?? item.course ??
    (tags.length > 0 ? tags[0] : "General");

  const topic = item.topic ?? (tags.length > 0 ? tags[0] : course);
  const content = item.content ?? item.body ?? "";
  const excerpt = content
    ? content.slice(0, 160).replace(/[#*`_>[\]]/g, "") + (content.length > 160 ? "..." : "")
    : "";
  const viewsCount = typeof item.viewCount === "number" ? item.viewCount : (item.viewsCount ?? 0);
  const upvotesCount =
    typeof item.upvoteCount === "number"
      ? item.upvoteCount
      : typeof item.upvotesCount === "number"
        ? item.upvotesCount
        : (item.votesCount ?? 0);

  const answers: MockAnswer[] = (item.answers ?? []).map((ans) => {
    const ansAuthorName =
      ans.author?.firstName && ans.author?.lastName
        ? `${ans.author.firstName} ${ans.author.lastName}`.trim()
        : ans.author?.username ?? ans.author?.name ?? ans.authorName ?? "Contributor";
    const ansRole = ans.author?.role ?? ans.authorRole ?? "student";
    const isVerified = Boolean(
      ans.isVerified ??
        ans.verified ??
        (ansRole.toLowerCase() === "instructor" || ans.author?.role?.toLowerCase() === "instructor")
    );

    return {
      id: String(ans.id),
      authorId: ans.author?.id ? String(ans.author.id) : undefined,
      authorName: ansAuthorName,
      authorRole: (
        ansRole.charAt(0).toUpperCase() + ansRole.slice(1).toLowerCase()
      ) as "Student" | "Instructor" | "Admin",
      authorAvatarUrl: ans.author?.avatarUrl ?? ans.authorAvatarUrl ?? undefined,
      createdAt: ans.createdAt
        ? new Date(ans.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
        : "Just now",
      createdAtTimestamp: ans.createdAt ? new Date(ans.createdAt).getTime() : Date.now(),
      content: ans.content ?? ans.body ?? "",
      upvotesCount: ans.upvoteCount ?? ans.upvotesCount ?? 0,
      isAccepted: Boolean(ans.accepted ?? ans.isAccepted ?? false),
      isVerified,
      isMine: Boolean(ans.isMine ?? false),
    };
  });

  return {
    id: String(item.id),
    authorId: item.author?.id ? String(item.author.id) : undefined,
    authorUsername: item.author?.username,
    course,
    topic,
    title: item.title ?? "Untitled Question",
    excerpt,
    content,
    authorName,
    authorRole,
    authorAvatarUrl,
    createdAt: item.createdAt
      ? new Date(item.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
      : "Recently",
    createdAtTimestamp: item.createdAt ? new Date(item.createdAt).getTime() : Date.now(),
    updatedAt: item.updatedAt
      ? new Date(item.updatedAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
      : undefined,
    updatedAtTimestamp: item.updatedAt ? new Date(item.updatedAt).getTime() : undefined,
    tags,
    status,
    answersCount,
    viewsCount,
    upvotesCount,
    isSaved: Boolean(item.isBookmarkedByCurrentUser ?? item.isSaved ?? false),
    isFollowingTopic: Boolean(item.isFollowingTopic ?? false),
    isMine: Boolean(item.isMine ?? false),
    isAssigned: Boolean(item.isAssigned ?? false),
    imageUrl: item.imageUrl || item.image_url || undefined,
    answers,
  };
}

export function normalizePopularTag(raw: PopularTagDTO): { id: string; name: string; count: number } {
  return { id: String(raw.id), name: raw.name || raw.tagName || "Unknown", count: raw.count ?? 0 };
}

export function normalizeContributor(raw: TopContributorDTO): {
  id: string; name: string; username: string; role: string; avatarUrl?: string; reputation: number;
} {
  const name =
    raw.name ||
    (raw.firstName && raw.lastName
      ? `${raw.firstName} ${raw.lastName}`.trim()
      : raw.firstName || raw.lastName || raw.username || "Community Member");
  return {
    id: String(raw.id),
    name,
    username: raw.username,
    role: raw.role ? raw.role.charAt(0).toUpperCase() + raw.role.slice(1).toLowerCase() : "Student",
    avatarUrl: raw.avatarUrl || raw.profilePicture || undefined,
    reputation: raw.reputation ?? raw.points ?? 0,
  };
}

// ─── Service ──────────────────────────────────────────────────────────────────

export const questionService = {
  // Questions
  async getQuestions(params?: QuestionQueryParams) {
    const cleanParams = buildBackendParams(params);
    return apiClient.get<RawBackendQuestion[] | { content: RawBackendQuestion[] }>(
      "/questions", { params: cleanParams },
    );
  },

  async getQuestionById(questionId: string | number) {
    return apiClient.get<RawBackendQuestion>(`/questions/${questionId}`);
  },

  async createQuestion(
    payload:
      | FormData
      | {
          title: string;
          content?: string;
          course?: string;
          topic?: string;
          tags?: string[];
          tagNames?: string[];
          tagIds?: string[];
          categoryId?: string | number | null;
          categoryName?: string;
          imageUrl?: string;
        }
  ) {
    if (payload instanceof FormData) {
      return apiClient.post<RawBackendQuestion>("/questions", payload);
    }

    const finalPayload = {
      ...payload,
      tagNames: payload.tagNames || payload.tags || [],
      tags: payload.tags || payload.tagNames || [],
    };
    return apiClient.post<RawBackendQuestion>("/questions", finalPayload);
  },

  async updateQuestion(
    questionId: string | number,
    payload: {
      title?: string;
      content?: string;
      categoryId?: string;
      categoryName?: string;
      topic?: string;
      tags?: string[];
    }
  ) {
    return apiClient.put<RawBackendQuestion>(`/questions/${questionId}`, payload);
  },

  async toggleUpvote(questionId: string | number) {
    return apiClient.post(`/questions/${questionId}/upvote`);
  },

  async toggleBookmark(questionId: string | number, isCurrentlyBookmarked?: boolean) {
    if (isCurrentlyBookmarked) {
      return apiClient.delete(`/questions/${questionId}/bookmarks`);
    }
    return apiClient.post(`/questions/${questionId}/bookmarks`);
  },

  async deleteQuestion(questionId: string | number) {
    return apiClient.delete(`/questions/${questionId}`);
  },

  // Answers
  async getAnswersByQuestion(questionId: string | number, params?: { page?: number; size?: number }) {
    const data = await apiClient.get<RawBackendAnswer[] | { content: RawBackendAnswer[] }>(
      `/questions/${questionId}/answers`,
      { params }
    );
    return Array.isArray(data)
      ? data
      : Array.isArray((data as { content?: RawBackendAnswer[] }).content)
        ? (data as { content: RawBackendAnswer[] }).content
        : [];
  },

  async addAnswer(questionId: string | number, payload: { content: string }) {
    return apiClient.post<RawBackendAnswer>(`/questions/${questionId}/answers`, payload);
  },

  async updateAnswer(answerId: string | number, payload: { content: string }) {
    return apiClient.put<RawBackendAnswer>(`/answers/${answerId}`, payload);
  },

  async upvoteAnswer(answerId: string | number) {
    return apiClient.post(`/answers/${answerId}/upvote`);
  },

  async acceptAnswer(answerId: string | number) {
    return apiClient.patch(`/answers/${answerId}/accept`);
  },

  async unacceptAnswer(answerId: string | number) {
    return apiClient.patch(`/answers/${answerId}/unaccept`);
  },

  async verifyAnswer(answerId: string | number) {
    return apiClient.post(`/answers/${answerId}/verify`);
  },

  async unverifyAnswer(answerId: string | number) {
    return apiClient.patch(`/answers/${answerId}/unverify`);
  },

  async deleteAnswer(answerId: string | number) {
    return apiClient.delete(`/answers/${answerId}`);
  },

  // Sidebar metadata & snapshots
  async getUserSnapshot(): Promise<SnapshotDTO> {
    try {
      const data = await apiClient.get<{
        questionsCount?: number;
        answersCount?: number;
        reputation?: number;
        savedQuestions?: number;
        questionsAsked?: number;
        helpfulAnswers?: number;
      }>("/profiles/me");

      return {
        questionsAsked: data?.questionsAsked ?? data?.questionsCount ?? 0,
        savedQuestions: data?.savedQuestions ?? 0,
        helpfulAnswers: data?.helpfulAnswers ?? data?.answersCount ?? 0,
        reputation: data?.reputation ?? 0,
      };
    } catch {
      return {
        questionsAsked: 0,
        savedQuestions: 0,
        helpfulAnswers: 0,
        reputation: 0,
      };
    }
  },

  async getPopularTags(): Promise<PopularTagDTO[]> {
    try {
      const data = await apiClient.get<Array<{ id: string; tagName?: string; name?: string }> | { content: Array<{ id: string; tagName?: string; name?: string }> }>("/tags");
      const items = Array.isArray(data)
        ? data
        : Array.isArray((data as { content?: Array<{ id: string; tagName?: string; name?: string }> }).content)
          ? (data as { content: Array<{ id: string; tagName?: string; name?: string }> }).content
          : [];

      return items.map((tag) => ({
        id: tag.id,
        name: tag.tagName || tag.name || "Tag",
        count: 1,
      }));
    } catch {
      return [];
    }
  },

  async getTopContributors(): Promise<TopContributorDTO[]> {
    try {
      const data = await apiClient.get<Record<string, unknown>>("/leaderboard");
      const anyData = data as Record<string, unknown>;
      let items: Array<{
        userId?: string;
        id?: string;
        username?: string;
        firstName?: string;
        lastName?: string;
        fullName?: string;
        profileImageUrl?: string;
        avatarUrl?: string;
        reputationScore?: number;
        reputation?: number;
      }> = [];

      if (Array.isArray(data)) {
        items = data;
      } else if (anyData && Array.isArray(anyData.content)) {
        items = anyData.content as typeof items;
      } else if (anyData && anyData.payload && Array.isArray((anyData.payload as Record<string, unknown>).content)) {
        items = (anyData.payload as { content: typeof items }).content;
      } else if (anyData && Array.isArray(anyData.payload)) {
        items = anyData.payload as typeof items;
      }

      return items.map((item) => {
        const fullName = item.fullName || (item.firstName ? `${item.firstName} ${item.lastName || ""}`.trim() : item.username || "Contributor");
        return {
          id: item.userId || item.id || "",
          firstName: item.firstName,
          lastName: item.lastName,
          username: item.username || fullName,
          avatarUrl: item.profileImageUrl || item.avatarUrl,
          reputation: item.reputationScore ?? item.reputation ?? 0,
        };
      });
    } catch {
      return [];
    }
  },

  async getBookmarks(): Promise<RawBackendQuestion[]> {
    const data = await apiClient.get<RawBackendQuestion[] | { content: RawBackendQuestion[] }>(
      "/bookmarks/me",
    );
    return Array.isArray(data)
      ? data
      : Array.isArray((data as { content?: RawBackendQuestion[] }).content)
        ? (data as { content: RawBackendQuestion[] }).content
        : [];
  },
};

export default questionService;
