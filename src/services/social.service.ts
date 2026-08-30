import { apiClient } from "@/lib/api-client";

export interface BookmarkItem {
  id: string;
  questionId: string;
  questionTitle: string;
  questionStatus: string;
  categoryName?: string;
  authorUsername?: string;
  questionCreatedAt?: string;
  bookmarkedAt?: string;
}

export interface CommentAuthor {
  id: string;
  firstName?: string;
  lastName?: string;
  username: string;
  profileImageUrl?: string;
}

export interface CommentItem {
  id: string;
  author: CommentAuthor;
  content: string;
  createdAt: string;
  updatedAt?: string;
}

export interface CreateCommentRequest {
  content: string;
}

export const socialService = {
  /** POST /api/v1/questions/{questionId}/bookmarks */
  async bookmarkQuestion(questionId: string): Promise<BookmarkItem> {
    return apiClient.post<BookmarkItem>(`/questions/${questionId}/bookmarks`);
  },

  /** DELETE /api/v1/questions/{questionId}/bookmarks */
  async removeBookmark(questionId: string): Promise<void> {
    return apiClient.delete(`/questions/${questionId}/bookmarks`);
  },

  /** GET /api/v1/bookmarks/me */
  async getMyBookmarks(params?: { page?: number; size?: number }): Promise<BookmarkItem[]> {
    const data = await apiClient.get<BookmarkItem[] | { content: BookmarkItem[] }>("/bookmarks/me", {
      params,
    });
    return Array.isArray(data)
      ? data
      : Array.isArray((data as { content?: BookmarkItem[] }).content)
        ? (data as { content: BookmarkItem[] }).content
        : [];
  },

  /** GET /api/v1/questions/{questionId}/comments */
  async getQuestionComments(questionId: string, params?: { page?: number; size?: number }): Promise<CommentItem[]> {
    const data = await apiClient.get<CommentItem[] | { content: CommentItem[] }>(
      `/questions/${questionId}/comments`,
      { params }
    );
    return Array.isArray(data)
      ? data
      : Array.isArray((data as { content?: CommentItem[] }).content)
        ? (data as { content: CommentItem[] }).content
        : [];
  },

  /** POST /api/v1/questions/{questionId}/comments */
  async createQuestionComment(questionId: string, body: CreateCommentRequest): Promise<CommentItem> {
    return apiClient.post<CommentItem>(`/questions/${questionId}/comments`, body);
  },

  /** GET /api/v1/answers/{answerId}/comments */
  async getAnswerComments(answerId: string, params?: { page?: number; size?: number }): Promise<CommentItem[]> {
    const data = await apiClient.get<CommentItem[] | { content: CommentItem[] }>(
      `/answers/${answerId}/comments`,
      { params }
    );
    return Array.isArray(data)
      ? data
      : Array.isArray((data as { content?: CommentItem[] }).content)
        ? (data as { content: CommentItem[] }).content
        : [];
  },

  /** POST /api/v1/answers/{answerId}/comments */
  async createAnswerComment(answerId: string, body: CreateCommentRequest): Promise<CommentItem> {
    return apiClient.post<CommentItem>(`/answers/${answerId}/comments`, body);
  },

  /** DELETE /api/v1/comments/{commentId} */
  async deleteComment(commentId: string): Promise<void> {
    return apiClient.delete(`/comments/${commentId}`);
  },
};

export default socialService;
