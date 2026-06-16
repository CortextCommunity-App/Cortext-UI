"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import {
  cloneMockNotifications,
  type MockNotification,
  type MockNotificationType,
} from "@/data/mock-notifications";

export const NOTIFICATION_STORE_KEY = "cortex_notifications_store";

type NotificationStore = {
  notifications: MockNotification[];
  hasHydrated: boolean;
  setHasHydrated: (value: boolean) => void;
  addNotification: (input: {
    userId: string;
    type: MockNotificationType;
    title: string;
    description: string;
    actorId?: string;
    targetUrl?: string;
    metadata?: MockNotification["metadata"];
  }) => MockNotification;
  markAsRead: (notificationId: string, userId: string) => void;
  markAllAsRead: (userId: string) => void;
  removeNotification: (notificationId: string, userId: string) => void;
  clearNotificationsForUser: (userId: string) => void;
  getNotificationsForUser: (userId: string) => MockNotification[];
  getUnreadCount: (userId: string) => number;
  resetNotifications: () => void;
};

function getSeedState() {
  return {
    notifications: cloneMockNotifications(),
  };
}

function sortNotifications(left: MockNotification, right: MockNotification) {
  return right.createdAtTimestamp - left.createdAtTimestamp;
}

export const useNotificationStore = create<NotificationStore>()(
  persist(
    (set, get) => ({
      ...getSeedState(),
      hasHydrated: false,
      setHasHydrated: (value) => set({ hasHydrated: value }),
      addNotification: (input) => {
        const now = new Date();
        const nextNotification: MockNotification = {
          id: `notification-${now.getTime().toString(36)}`,
          userId: input.userId,
          type: input.type,
          title: input.title.trim(),
          description: input.description.trim(),
          actorId: input.actorId,
          targetUrl: input.targetUrl,
          read: false,
          createdAt: now.toISOString(),
          createdAtTimestamp: now.getTime(),
          metadata: input.metadata ? { ...input.metadata } : undefined,
        };

        set((state) => ({
          notifications: [nextNotification, ...state.notifications].sort(sortNotifications),
        }));

        return nextNotification;
      },
      markAsRead: (notificationId, userId) => {
        set((state) => ({
          notifications: state.notifications.map((notification) =>
            notification.id === notificationId && notification.userId === userId
              ? { ...notification, read: true }
              : notification,
          ),
        }));
      },
      markAllAsRead: (userId) => {
        set((state) => ({
          notifications: state.notifications.map((notification) =>
            notification.userId === userId ? { ...notification, read: true } : notification,
          ),
        }));
      },
      removeNotification: (notificationId, userId) => {
        set((state) => ({
          notifications: state.notifications.filter(
            (notification) =>
              !(notification.id === notificationId && notification.userId === userId),
          ),
        }));
      },
      clearNotificationsForUser: (userId) => {
        set((state) => ({
          notifications: state.notifications.filter(
            (notification) => notification.userId !== userId,
          ),
        }));
      },
      getNotificationsForUser: (userId) =>
        get()
          .notifications
          .filter((notification) => notification.userId === userId)
          .sort(sortNotifications),
      getUnreadCount: (userId) =>
        get().notifications.reduce(
          (count, notification) =>
            count + (notification.userId === userId && !notification.read ? 1 : 0),
          0,
        ),
      resetNotifications: () => set(getSeedState()),
    }),
    {
      name: NOTIFICATION_STORE_KEY,
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    },
  ),
);
