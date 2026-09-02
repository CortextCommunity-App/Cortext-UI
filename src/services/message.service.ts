import { ApiError, apiClient } from "@/lib/api-client";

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
  isDeleted?: boolean;
  createdAt: string;
  isRead?: boolean;
  status?: "sent" | "delivered" | "read";
  reactions?: Record<string, number>;
  reactionUserIds?: Record<string, string[]>;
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
  participantIds?: string[];
  memberIds?: string[];
  isGroup?: boolean;
  name?: string;
  title?: string;
  topic?: string;
  description?: string;
  avatarUrl?: string;
}

function normalizeParticipant(p: Record<string, unknown>): Participant {
  const userObj = (p?.user as Record<string, unknown>) || {};
  const firstName = (p?.firstName || userObj?.firstName) as string | undefined;
  const lastName = (p?.lastName || userObj?.lastName) as string | undefined;
  const combinedName =
    firstName && lastName ? `${firstName} ${lastName}` : firstName || lastName;

  const rawName =
    p?.name ||
    p?.fullName ||
    combinedName ||
    p?.username ||
    userObj?.name ||
    userObj?.fullName ||
    userObj?.username ||
    "User";

  return {
    id: String(p?.id || p?.userId || userObj?.id || ""),
    name: String(rawName).trim(),
    avatarUrl: (p?.avatarUrl ||
      p?.profileImageUrl ||
      p?.avatar ||
      userObj?.avatarUrl ||
      userObj?.profileImageUrl) as string | undefined,
    role: String(p?.role || userObj?.role || "student"),
    isOnline: Boolean(p?.isOnline || p?.online),
  };
}

function extractLastMessageContent(c: Record<string, unknown>): string | undefined {
  const rawLatest = c?.latestMessage || c?.lastMessage || c?.recentMessage || c?.last_message;
  if (typeof rawLatest === "string" && rawLatest.trim()) {
    return rawLatest.trim();
  }
  if (typeof rawLatest === "object" && rawLatest !== null) {
    const obj = rawLatest as Record<string, unknown>;
    const nested = obj.content || obj.message || obj.text || obj.body || obj.lastMessage;
    if (typeof nested === "string" && nested.trim()) return nested.trim();
  }
  const fallback =
    c?.lastMessageContent ||
    c?.lastMessageSnippet ||
    c?.lastMessageText ||
    c?.lastMessageBody ||
    c?.content ||
    c?.message ||
    c?.text;
  if (typeof fallback === "string" && fallback.trim()) {
    return fallback.trim();
  }
  return undefined;
}

function normalizeConversation(c: Record<string, unknown>): Conversation {
  const rawParts = Array.isArray(c?.participants)
    ? (c.participants as Record<string, unknown>[])
    : Array.isArray(c?.members)
      ? (c.members as Record<string, unknown>[])
      : [];
  const conversationType = String(c?.conversationType || c?.type || "").toUpperCase();

  return {
    id: String(c?.id || c?.conversationId || c?._id || ""),
    title: (c?.title as string) || (c?.name as string) || undefined,
    isGroup: Boolean(c?.isGroup ?? c?.group ?? (conversationType ? conversationType === "GROUP" : rawParts.length > 2)),
    participants: rawParts.map(normalizeParticipant),
    lastMessage: extractLastMessageContent(c),
    lastMessageTimestamp: (c?.lastMessageTimestamp ||
      c?.lastMessageAt ||
      c?.updatedAt ||
      c?.createdAt) as string | undefined,
    unreadCount: typeof c?.unreadCount === "number" ? c.unreadCount : undefined,
  };
}

function normalizeMessage(m: Record<string, unknown>): Message {
  const senderObj =
    (m?.sender as Record<string, unknown>) ||
    (m?.author as Record<string, unknown>) ||
    (m?.user as Record<string, unknown>) ||
    (m?.createdBy as Record<string, unknown>) ||
    {};

  const senderId = String(
    m?.senderId ||
      m?.authorId ||
      m?.userId ||
      m?.sender_id ||
      m?.author_id ||
      m?.user_id ||
      senderObj?.id ||
      senderObj?.userId ||
      senderObj?._id ||
      ""
  );

  const senderFirstName = senderObj?.firstName as string | undefined;
  const senderLastName = senderObj?.lastName as string | undefined;
  const senderCombined =
    senderFirstName && senderLastName
      ? `${senderFirstName} ${senderLastName}`
      : senderFirstName || senderLastName;

  const rawName =
    m?.senderName ||
    m?.authorName ||
    m?.senderFullName ||
    m?.authorFullName ||
    m?.userName ||
    senderCombined ||
    senderObj?.name ||
    senderObj?.fullName ||
    senderObj?.username ||
    m?.senderUsername ||
    m?.authorUsername ||
    m?.username ||
    "";

  const senderAvatar = (
    m?.senderAvatar ||
    m?.senderAvatarUrl ||
    m?.authorAvatar ||
    m?.authorAvatarUrl ||
    m?.avatarUrl ||
    m?.avatar ||
    senderObj?.avatarUrl ||
    senderObj?.profileImageUrl ||
    senderObj?.avatar
  ) as string | undefined;

  const reactionsRaw = m?.reactions;
  let reactions: Record<string, number> = {};
  const reactionUserIds: Record<string, string[]> = {};
  if (reactionsRaw && typeof reactionsRaw === "object") {
    if (Array.isArray(reactionsRaw)) {
      reactionsRaw.forEach((r: Record<string, unknown>) => {
        const emoji = (r?.emoji || r?.reactionType || r?.type) as string | undefined;
        const count =
          typeof r?.count === "number"
            ? r.count
            : Array.isArray(r?.userIds)
              ? r.userIds.length
              : 1;
        if (emoji) reactions[emoji] = count;
        if (emoji && Array.isArray(r?.userIds)) {
          reactionUserIds[emoji] = r.userIds.map(String);
        }
      });
    } else {
      reactions = reactionsRaw as Record<string, number>;
    }
  }

  const isRead = Boolean(
    m?.isRead ??
      m?.is_read ??
      m?.read ??
      (m?.status === "read" || m?.status === "READ") ??
      false
  );

  const rawStatus = (m?.status || m?.deliveryStatus) as string | undefined;
  const status: "sent" | "delivered" | "read" =
    rawStatus?.toLowerCase() === "read" || isRead
      ? "read"
      : rawStatus?.toLowerCase() === "delivered"
        ? "delivered"
        : "sent";

  return {
    id: String(m?.id || m?.messageId || m?._id || `msg-${Date.now()}`),
    conversationId: String(m?.conversationId || m?.conversation_id || ""),
    senderId,
    senderName: String(rawName).trim() || "User",
    senderAvatar,
    content: String(m?.content || m?.message || m?.text || m?.body || ""),
    isDeleted: Boolean(m?.isDeleted ?? m?.is_deleted ?? String(m?.content || "") === "This message was deleted"),
    createdAt: String(
      m?.createdAt ||
        m?.created_at ||
        m?.sentAt ||
        m?.sent_at ||
        m?.timestamp ||
        new Date().toISOString()
    ),
    isRead,
    status,
    reactions,
    reactionUserIds,
  };
}

export const messageService = {
  async uploadGroupAvatar(file: File): Promise<{ url: string }> {
    const body = new FormData();
    body.append("file", file);
    return apiClient.post<{ url: string }>("/conversations/group-avatar", body);
  },
  async uploadAttachment(conversationId: string, file: File): Promise<{ url: string }> {
    const body = new FormData();
    body.append("file", file);
    return apiClient.post<{ url: string }>(`/conversations/${conversationId}/attachments`, body);
  },
  // GET /api/v1/conversations
  async getConversations(): Promise<Conversation[]> {
    const res = await apiClient.get<
      | Record<string, unknown>[]
      | { payload?: Record<string, unknown>[]; data?: Record<string, unknown>[]; content?: Record<string, unknown>[] }
    >("/conversations");

    let rawList: Record<string, unknown>[] = [];
    if (Array.isArray(res)) {
      rawList = res;
    } else if (res && typeof res === "object") {
      const obj = res as { payload?: Record<string, unknown>[]; data?: Record<string, unknown>[]; content?: Record<string, unknown>[] };
      if (Array.isArray(obj.payload)) rawList = obj.payload;
      else if (Array.isArray(obj.data)) rawList = obj.data;
      else if (Array.isArray(obj.content)) rawList = obj.content;
    }

    return rawList.map(normalizeConversation);
  },

  // GET /api/v1/conversations (alias)
  async getMyConversations(): Promise<Conversation[]> {
    return this.getConversations();
  },

  // POST /api/v1/conversations
  async createConversation(payload: CreateConversationPayload): Promise<Conversation> {
    const isGroup = Boolean(payload.isGroup);
    const participantIds = (payload.participantIds || []).map(String);
    const memberIds = (payload.memberIds || participantIds).map(String);
    const requestPayload = isGroup
      ? {
          name: payload.name || payload.title,
          topic: payload.topic ?? "",
          description: payload.description ?? "",
          avatarUrl: payload.avatarUrl,
          memberIds,
        }
      : {
          name: payload.name || payload.title,
          participantIds,
          isGroup: false,
        };

    try {
      const res = await apiClient.post<Record<string, unknown>>(
        isGroup ? "/conversations/group" : "/conversations",
        requestPayload
      );
      const raw = (res?.payload || res?.data || res) as Record<string, unknown>;
      return normalizeConversation(raw);
    } catch (error) {
      if (error instanceof ApiError) {
        console.error("Create conversation request failed", {
          status: error.status,
          data: error.data,
          message: error.message,
        });
      }
      throw error;
    }
  },

  // GET /api/v1/conversations/{id}/messages
  async getMessages(
    conversationId: string,
    params?: { page?: number; size?: number }
  ): Promise<Message[]> {
    const res = await apiClient.get<
      | Record<string, unknown>[]
      | { payload?: Record<string, unknown>[]; data?: Record<string, unknown>[]; content?: Record<string, unknown>[] }
    >(`/conversations/${conversationId}/messages`, {
      params: { page: params?.page ?? 0, size: params?.size ?? 50 },
    });

    let rawList: Record<string, unknown>[] = [];
    if (Array.isArray(res)) {
      rawList = res;
    } else if (res && typeof res === "object") {
      const obj = res as { payload?: Record<string, unknown>[]; data?: Record<string, unknown>[]; content?: Record<string, unknown>[] };
      if (Array.isArray(obj.payload)) rawList = obj.payload;
      else if (Array.isArray(obj.data)) rawList = obj.data;
      else if (Array.isArray(obj.content)) rawList = obj.content;
    }

    return rawList.map(normalizeMessage);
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
    const res = await apiClient.post<Record<string, unknown>>(
      `/conversations/${conversationId}/messages`,
      { content }
    );
    const raw = (res?.payload || res?.data || res) as Record<string, unknown>;
    return normalizeMessage(raw);
  },

  // POST /api/v1/messages/{messageId}/reactions
  async reactToMessage(messageId: string, reactionType: string): Promise<Message> {
    const res = await apiClient.post<Record<string, unknown>>(`/messages/${messageId}/reactions`, {
      reactionType,
      emoji: reactionType,
    });
    const raw = (res?.payload || res?.data || res) as Record<string, unknown>;
    return normalizeMessage(raw);
  },

  // POST /api/v1/conversations/{id}/read
  async markConversationAsRead(conversationId: string): Promise<void> {
    try {
      await apiClient.post(`/conversations/${conversationId}/read`);
    } catch {
      // Ignore if offline
    }
  },

  // POST /api/v1/conversations/{id}/leave
  async leaveConversation(conversationId: string): Promise<void> {
    return apiClient.post(`/conversations/${conversationId}/leave`);
  },

  // DELETE /api/v1/conversations/{id}
  async deleteConversation(conversationId: string): Promise<void> {
    return apiClient.delete(`/conversations/${conversationId}`);
  },

  async deleteMessage(conversationId: string, messageId: string): Promise<Message> {
    try {
      return await apiClient.delete<Message>(`/conversations/${conversationId}/messages/${messageId}`);
    } catch {
      return {
        id: messageId,
        conversationId,
        senderId: "",
        senderName: "",
        content: "This message was deleted",
        isDeleted: true,
        createdAt: new Date().toISOString(),
      };
    }
  },
};

export default messageService;
