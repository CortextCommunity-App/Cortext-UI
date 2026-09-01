import { apiClient } from "@/lib/api-client";
import type { PageResponse } from "@/types/api.types";

export type NotificationItem = {
  id: string; type: string; title: string; message: string; isRead: boolean; createdAt: string;
  referenceId?: string | null; referenceUrl?: string | null; senderId?: string | null;
  senderName?: string | null; senderUsername?: string | null; senderAvatarUrl?: string | null;
};

export const notificationService = {
  list: () => apiClient.get<PageResponse<NotificationItem>>("/notifications", { params: { page: 0, size: 15 } }),
  unreadCount: () => apiClient.get<number | { unreadCount?: number; count?: number }>("/notifications/unread-count"),
  markRead: (id: string) => apiClient.patch<void>(`/notifications/${id}/read`),
  markAllRead: () => apiClient.patch<void>("/notifications/read-all"),
};
