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
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
        icon: <ChatCircleDots size={14} weight="fill" className="text-blue-600" />,
        surfaceClassName: "bg-blue-50 text-blue-600",
        label: "Answer",
      };
    case "accepted_answer":
      return {
        icon: <CheckCircle size={14} weight="fill" className="text-emerald-600" />,
        surfaceClassName: "bg-emerald-50 text-emerald-600",
        label: "Accepted",
      };
    case "message":
      return {
        icon: <ChatsCircle size={14} weight="fill" className="text-blue-600" />,
        surfaceClassName: "bg-blue-50 text-blue-600",
        label: "Message",
      };
    case "group_invite":
      return {
        icon: <UserCirclePlus size={14} weight="fill" className="text-indigo-600" />,
        surfaceClassName: "bg-indigo-50 text-indigo-600",
        label: "Invite",
      };
    case "group_message":
      return {
        icon: <ChatsCircle size={14} weight="fill" className="text-indigo-600" />,
        surfaceClassName: "bg-indigo-50 text-indigo-600",
        label: "Group",
      };
    case "mention":
      return {
        icon: <BookmarkSimple size={14} weight="fill" className="text-orange-500" />,
        surfaceClassName: "bg-orange-50 text-orange-500",
        label: "Mention",
      };
    case "badge":
      return {
        icon: <Sparkle size={14} weight="fill" className="text-amber-500" />,
        surfaceClassName: "bg-amber-50 text-amber-500",
        label: "Badge",
      };
    case "admin":
      return {
        icon: <Megaphone size={14} weight="fill" className="text-slate-600" />,
        surfaceClassName: "bg-slate-100 text-slate-600",
        label: "Update",
      };
    case "system":
      return {
        icon: <ShieldCheck size={14} weight="fill" className="text-slate-600" />,
        surfaceClassName: "bg-slate-100 text-slate-600",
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
        "group/row relative flex items-start gap-3 p-3 transition-colors cursor-pointer",
        notification.read
          ? "hover:bg-slate-50/80"
          : "bg-blue-50/30 hover:bg-blue-50/50",
      )}
      onClick={() => {
        if (!notification.read) {
          onMarkAsRead(notification.id);
        }
      }}
    >
      {/* Icon / Avatar */}
      {actor ? (
        <Link
          href={`/users/${actor.username}`}
          onClick={(event) => event.stopPropagation()}
          className="shrink-0 transition hover:opacity-90 mt-0.5"
          aria-label={`Open ${actor.fullName} profile`}
        >
          <UserAvatar
            name={actor.fullName}
            imageUrl={actor.profileImageUrl}
            size="md"
            className="h-8 w-8"
            fallbackClassName="text-[10px] font-bold"
          />
        </Link>
      ) : (
        <div
          className={cn(
            "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg mt-0.5",
            typeMeta.surfaceClassName,
          )}
        >
          {typeMeta.icon}
        </div>
      )}

      {/* Content */}
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          {!notification.read && (
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-blue-500" />
          )}
          <p className="truncate text-xs font-semibold text-slate-800 line-clamp-1">
            {notification.title}
          </p>
        </div>
        <p className="text-[11px] text-slate-500 line-clamp-2 mt-0.5 leading-relaxed">
          {notification.description}
        </p>
        <div className="mt-1 flex items-center gap-2">
          <span className="font-mono text-[10px] text-slate-400">
            {formatRelativeTime(notification.createdAtTimestamp)}
          </span>
          {notification.targetUrl && (
            <Link
              href={notification.targetUrl}
              onClick={(event) => {
                event.stopPropagation();
                if (!notification.read) {
                  onMarkAsRead(notification.id);
                }
              }}
              className="text-[10px] font-semibold text-blue-600 transition hover:text-blue-700"
            >
              View →
            </Link>
          )}
        </div>
      </div>

      {/* Dismiss */}
      <button
        type="button"
        onClick={(event) => {
          event.stopPropagation();
          onRemove(notification.id);
        }}
        className="shrink-0 rounded-md p-1 text-slate-300 opacity-0 transition-all hover:bg-slate-100 hover:text-slate-500 group-hover/row:opacity-100"
        aria-label={`Dismiss ${notification.title}`}
      >
        <X size={12} />
      </button>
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
        className="w-[calc(100vw-1rem)] sm:w-96 max-w-[24rem] bg-white/95 backdrop-blur-md border border-slate-200/90 rounded-2xl shadow-xl overflow-hidden p-0"
      >
        {/* Compact Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-4 pt-3 pb-2.5">
          <div className="flex items-center gap-1.5 font-mono text-xs font-semibold text-slate-700 tracking-wider">
            <BellRinging size={13} weight="fill" />
            <span>NOTIFICATIONS</span>
            {hasHydrated && unreadCount > 0 && (
              <span className="text-slate-400">({unreadCount})</span>
            )}
          </div>
          {hasHydrated && unreadCount > 0 && (
            <button
              type="button"
              onClick={() => markAllAsRead(userId)}
              className="font-mono text-[11px] text-blue-600 hover:text-blue-700 font-medium transition-colors"
            >
              Mark all as read
            </button>
          )}
        </div>

        {/* Notification List */}
        <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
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
            <div className="px-4 py-10 text-center">
              <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-slate-50 text-slate-400">
                <Bell size={18} weight="fill" />
              </div>
              <p className="mt-3 text-xs font-semibold text-slate-600">
                No notifications yet
              </p>
              <p className="mt-1 text-[11px] text-slate-400 leading-relaxed">
                Updates will appear here.
              </p>
            </div>
          )}
        </div>

        {/* Compact Footer */}
        <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/60 px-4 py-2.5">
          <Link
            href="/notifications"
            className="font-mono text-[11px] text-slate-500 transition hover:text-slate-700"
          >
            View all
          </Link>
          <Link
            href="/messages"
            className="font-mono text-[11px] text-slate-500 transition hover:text-slate-700"
          >
            Messages
          </Link>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
