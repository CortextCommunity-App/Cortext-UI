import { apiClient } from "@/lib/api-client";

export interface Participant {
  id: string;
  name: string;
  avatarUrl?: string;
  role?: string;
  isOnline?: boolean;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  senderName: string;
  senderAvatar?: string;
  content: string;
  createdAt: string;
  reactions?: Record<string, number>;
}

export interface Conversation {
  id: string;
  title?: string;
  isGroup: boolean;
  participants: Participant[];
  lastMessage?: string;
  lastMessageTimestamp?: string;
  unreadCount?: number;
}

export interface CreateConversationPayload {
  participantIds: string[];
  isGroup?: boolean;
  title?: string;
}

export const messageService = {
  // GET /api/v1/conversations
  async getConversations(): Promise<Conversation[]> {
    const res = await apiClient.get<
      Conversation[] | { payload?: Conversation[]; data?: Conversation[]; content?: Conversation[] }
    >("/conversations");

    if (Array.isArray(res)) return res;
    const obj = res as { payload?: Conversation[]; data?: Conversation[]; content?: Conversation[] };
    if (Array.isArray(obj?.payload)) return obj.payload;
    if (Array.isArray(obj?.data)) return obj.data;
    if (Array.isArray(obj?.content)) return obj.content;
    return [];
  },

  // GET /api/v1/conversations (alias for backwards compatibility)
  async getMyConversations(): Promise<Conversation[]> {
    return this.getConversations();
  },

  // POST /api/v1/conversations
  async createConversation(payload: CreateConversationPayload): Promise<Conversation> {
    return apiClient.post<Conversation>("/conversations", payload);
  },

  // GET /api/v1/conversations/{id}/messages
  async getMessages(
    conversationId: string,
    params?: { page?: number; size?: number }
  ): Promise<Message[]> {
    const res = await apiClient.get<
      Message[] | { payload?: Message[]; data?: Message[]; content?: Message[] }
    >(`/conversations/${conversationId}/messages`, {
      params: { page: params?.page ?? 0, size: params?.size ?? 50 },
    });

    if (Array.isArray(res)) return res;
    const obj = res as { payload?: Message[]; data?: Message[]; content?: Message[] };
    if (Array.isArray(obj?.payload)) return obj.payload;
    if (Array.isArray(obj?.data)) return obj.data;
    if (Array.isArray(obj?.content)) return obj.content;
    return [];
  },

  // GET /api/v1/conversations/{id}/messages (alias)
  async getConversationMessages(
    conversationId: string,
    params?: { page?: number; size?: number }
  ): Promise<Message[]> {
    return this.getMessages(conversationId, params);
  },

  // POST /api/v1/conversations/{id}/messages
  async sendMessage(conversationId: string, content: string): Promise<Message> {
    return apiClient.post<Message>(`/conversations/${conversationId}/messages`, { content });
  },

  // POST /api/v1/messages/{messageId}/react
  async reactToMessage(messageId: string, reactionType: string): Promise<Message> {
    return apiClient.post<Message>(`/messages/${messageId}/react`, {
      reactionType,
      emoji: reactionType,
    });
  },

  // POST /api/v1/conversations/{id}/leave
  async leaveConversation(conversationId: string): Promise<void> {
    return apiClient.post(`/conversations/${conversationId}/leave`);
  },

  // DELETE /api/v1/conversations/{id}
  async deleteConversation(conversationId: string): Promise<void> {
    return apiClient.delete(`/conversations/${conversationId}`);
  },
};

export default messageService;
