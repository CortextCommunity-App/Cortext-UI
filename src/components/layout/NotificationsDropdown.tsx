"use client";

import Link from "next/link";
import { useEffect, useMemo } from "react";
import {
  Bell,
  BellRinging,
  BookmarkSimple,
  ChatCircleDots,
  CheckCircle,
  ChatsCircle,
  Megaphone,
  ShieldCheck,
  Sparkle,
  UserCirclePlus,
  X,
} from "@phosphor-icons/react/dist/ssr";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ScrollArea } from "@/components/ui/scroll-area";
import { UserAvatar } from "@/components/users/UserAvatar";
import type { MockNotification, MockNotificationType } from "@/data/mock-notifications";
import { getMockUserById } from "@/lib/mock-users";
import { cn } from "@/lib/utils";
import { useNotificationStore } from "@/store/use-notification-store";

type NotificationsDropdownProps = {
  userId: string;
};

function getNotificationTypeMeta(type: MockNotificationType) {
  switch (type) {
    case "answer":
      return {
        icon: <ChatCircleDots size={18} weight="fill" className="text-[#0B3F8C]" />,
        surfaceClassName: "bg-[#EAF2FF]",
        label: "Answer",
      };
    case "accepted_answer":
      return {
        icon: <CheckCircle size={18} weight="fill" className="text-[#0B3F8C]" />,
        surfaceClassName: "bg-[#E6F7EF]",
        label: "Accepted answer",
      };
    case "message":
      return {
        icon: <ChatsCircle size={18} weight="fill" className="text-[#0B3F8C]" />,
        surfaceClassName: "bg-[#EEF5FF]",
        label: "Direct message",
      };
    case "group_invite":
      return {
        icon: <UserCirclePlus size={18} weight="fill" className="text-[#0B3F8C]" />,
        surfaceClassName: "bg-[#EEF5FF]",
        label: "Group invite",
      };
    case "group_message":
      return {
        icon: <ChatsCircle size={18} weight="fill" className="text-[#0B3F8C]" />,
        surfaceClassName: "bg-[#EEF5FF]",
        label: "Group message",
      };
    case "mention":
      return {
        icon: <BookmarkSimple size={18} weight="fill" className="text-[#F58220]" />,
        surfaceClassName: "bg-[#FFF4E8]",
        label: "Mention",
      };
    case "badge":
      return {
        icon: <Sparkle size={18} weight="fill" className="text-[#F58220]" />,
        surfaceClassName: "bg-[#FFF4E8]",
        label: "Badge",
      };
    case "admin":
      return {
        icon: <Megaphone size={18} weight="fill" className="text-[#082B63]" />,
        surfaceClassName: "bg-[#EEF5FF]",
        label: "Community update",
      };
    case "system":
      return {
        icon: <ShieldCheck size={18} weight="fill" className="text-[#082B63]" />,
        surfaceClassName: "bg-[#F1F5F9]",
        label: "System",
      };
  }
}

function formatRelativeTime(timestamp: number) {
  const diffInMinutes = Math.max(1, Math.round((Date.now() - timestamp) / 60000));

  if (diffInMinutes < 60) {
    return `${diffInMinutes}m ago`;
  }

  const diffInHours = Math.round(diffInMinutes / 60);

  if (diffInHours < 24) {
    return `${diffInHours}h ago`;
  }

  const diffInDays = Math.round(diffInHours / 24);
  return `${diffInDays}d ago`;
}

function NotificationRow({
  notification,
  onMarkAsRead,
  onRemove,
}: {
  notification: MockNotification;
  onMarkAsRead: (notificationId: string) => void;
  onRemove: (notificationId: string) => void;
}) {
  const actor = notification.actorId ? getMockUserById(notification.actorId) : null;
  const typeMeta = getNotificationTypeMeta(notification.type);
  return (
    <div
      className={cn(
        "group relative rounded-[22px] border px-3 py-3 transition",
        notification.read
          ? "border-[#E7EEF8] bg-white hover:border-[#DCE7F5] hover:bg-[#FAFCFF]"
          : "border-[#D3E3FA] bg-[#F8FBFF] shadow-[0_8px_18px_rgba(8,43,99,0.05)] hover:border-[#C7DCF9]",
      )}
    >
      {!notification.read ? (
        <span className="absolute right-3 top-3 h-2.5 w-2.5 rounded-full bg-[#F58220]" />
      ) : null}

      <div className="flex items-start gap-3 pr-6">
        {actor ? (
          <Link
            href={`/users/${actor.username}`}
            onClick={(event) => event.stopPropagation()}
            className="shrink-0 transition hover:opacity-90"
            aria-label={`Open ${actor.fullName} profile`}
          >
            <UserAvatar
              name={actor.fullName}
              imageUrl={actor.profileImageUrl}
              size="md"
              className="h-10 w-10"
              fallbackClassName="text-xs font-bold"
            />
          </Link>
        ) : (
          <div
            className={cn(
              "flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl",
              typeMeta.surfaceClassName,
            )}
          >
            {typeMeta.icon}
          </div>
        )}

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <p className="truncate text-sm font-semibold text-[#082B63]">{notification.title}</p>
            <span className="shrink-0 rounded-full border border-[#E7EEF8] bg-white px-2 py-0.5 text-[10px] font-medium text-[#5A6B85]">
              {typeMeta.label}
            </span>
          </div>
          <p className="mt-1 line-clamp-2 text-xs leading-6 text-[#1F2937]/66">
            {notification.description}
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <span className="text-[11px] font-medium text-[#1F2937]/48">
              {formatRelativeTime(notification.createdAtTimestamp)}
            </span>
            {!notification.read ? (
              <button
                type="button"
                onClick={() => onMarkAsRead(notification.id)}
                className="text-[11px] font-semibold text-[#0B3F8C] transition hover:text-[#082B63]"
              >
                Mark as read
              </button>
            ) : null}
            {notification.targetUrl ? (
              <Link
                href={notification.targetUrl}
                onClick={() => {
                  if (!notification.read) {
                    onMarkAsRead(notification.id);
                  }
                }}
                className="text-[11px] font-semibold text-[#0B3F8C] transition hover:text-[#082B63]"
              >
                Open
              </Link>
            ) : null}
          </div>
        </div>

        <button
          type="button"
          onClick={() => onRemove(notification.id)}
          className="absolute bottom-3 right-3 rounded-full p-1 text-[#1F2937]/34 transition hover:bg-[#E9EEF5] hover:text-[#082B63]"
          aria-label={`Dismiss ${notification.title}`}
        >
          <X size={13} />
        </button>
      </div>
    </div>
  );
}

export function NotificationsDropdown({ userId }: NotificationsDropdownProps) {
  const hasHydrated = useNotificationStore((state) => state.hasHydrated);
  const notifications = useNotificationStore((state) => state.notifications);
  const markAsRead = useNotificationStore((state) => state.markAsRead);
  const markAllAsRead = useNotificationStore((state) => state.markAllAsRead);
  const removeNotification = useNotificationStore((state) => state.removeNotification);

  useEffect(() => {
    useNotificationStore.persist.rehydrate();
  }, []);

  const userNotifications = useMemo(
    () =>
      notifications
        .filter((notification) => notification.userId === userId)
        .sort((left, right) => right.createdAtTimestamp - left.createdAtTimestamp),
    [notifications, userId],
  );
  const unreadCount = useMemo(
    () => userNotifications.filter((notification) => !notification.read).length,
    [userNotifications],
  );
  const visibleNotifications = userNotifications.slice(0, 8);

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="icon"
          aria-label="Notifications"
          className="relative h-11 w-11 rounded-full border-[#E9EEF5] bg-white text-[#0B3F8C] shadow-none hover:bg-[rgb(233_238_245_/_0.5)] hover:text-[#0B3F8C]"
        >
          <Bell size={20} weight="regular" />
          {hasHydrated && unreadCount > 0 ? (
            <span className="absolute -right-1 -top-1 inline-flex min-w-5 items-center justify-center rounded-full bg-[#F58220] px-1.5 py-0.5 text-[10px] font-bold leading-none text-white shadow-sm">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          ) : !hasHydrated ? (
            <span className="absolute right-3 top-3 h-2.5 w-2.5 rounded-full bg-[#F58220]" />
          ) : null}
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        sideOffset={8}
        className="w-[calc(100vw-1rem)] max-w-[22rem] rounded-[24px] border-[#E2EBF7] bg-white p-0 shadow-[0_22px_52px_rgba(8,43,99,0.14)] sm:max-w-[26rem] sm:w-[26rem]"
      >
        <div className="border-b border-[#E9EEF5] px-4 py-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-[#D7E6FB] bg-[#EAF2FF] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#0B3F8C]">
                <BellRinging size={12} weight="fill" />
                Notifications
              </div>
              <p className="mt-3 text-base font-semibold text-[#082B63]">
                Activity updates
              </p>
              <p className="mt-1 text-xs leading-6 text-[#1F2937]/58">
                Questions, answers, messages, badges, and community updates.
              </p>
            </div>

            {hasHydrated && unreadCount > 0 ? (
              <Button
                type="button"
                variant="ghost"
                onClick={() => markAllAsRead(userId)}
                className="h-9 rounded-2xl px-3 text-xs font-semibold text-[#0B3F8C] hover:bg-[#EAF2FF]"
              >
                Mark all read
              </Button>
            ) : null}
          </div>
        </div>

        {hasHydrated && unreadCount > 0 ? (
          <div className="border-b border-[#F0F4FA] px-4 py-2 text-xs font-medium text-[#1F2937]/52">
            {unreadCount} unread update{unreadCount === 1 ? "" : "s"}
          </div>
        ) : null}

        <ScrollArea className="max-h-[26rem]">
          <div className="space-y-3 p-4">
            {visibleNotifications.length > 0 ? (
              visibleNotifications.map((notification) => (
                <NotificationRow
                  key={notification.id}
                  notification={notification}
                  onMarkAsRead={(notificationId) => markAsRead(notificationId, userId)}
                  onRemove={(notificationId) => removeNotification(notificationId, userId)}
                />
              ))
            ) : (
              <div className="rounded-[22px] border border-dashed border-[#D7E4F5] bg-[#FBFDFF] px-5 py-10 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EAF2FF] text-[#0B3F8C]">
                  <Bell size={22} weight="fill" />
                </div>
                <p className="mt-4 text-sm font-semibold text-[#082B63]">
                  No notifications yet
                </p>
                <p className="mt-2 text-xs leading-6 text-[#1F2937]/56">
                  Your question updates and message alerts will appear here.
                </p>
              </div>
            )}
          </div>
        </ScrollArea>

        <DropdownMenuSeparator className="bg-[#EEF2F7]" />

        <div className="flex items-center justify-between px-4 py-3">
          <Link
            href="/questions"
            className="text-xs font-semibold text-[#0B3F8C] transition hover:text-[#082B63]"
          >
            Review questions
          </Link>
          <Link
            href="/messages"
            className="text-xs font-semibold text-[#0B3F8C] transition hover:text-[#082B63]"
          >
            Open messages
          </Link>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
