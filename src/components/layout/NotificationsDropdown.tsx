"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Bell, BellRinging, ChatCircleDots, CheckCircle, Megaphone, ShieldCheck } from "@phosphor-icons/react/dist/ssr";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { UserAvatar } from "@/components/users/UserAvatar";
import { notificationService, type NotificationItem } from "@/services/notification.service";

function relativeTime(value: string) {
  const minutes = Math.max(0, Math.floor((Date.now() - new Date(value).getTime()) / 60000));
  if (minutes < 1) return "now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  return hours < 24 ? `${hours}h ago` : `${Math.floor(hours / 24)}d ago`;
}

function typeIcon(type: string) {
  if (type.includes("ANSWER")) return <CheckCircle size={15} weight="fill" />;
  if (type.includes("MESSAGE")) return <ChatCircleDots size={15} weight="fill" />;
  if (type.includes("EVENT")) return <Megaphone size={15} weight="fill" />;
  return <ShieldCheck size={15} weight="fill" />;
}

export function NotificationsDropdown({ userId: _userId }: { userId: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);

  const loadCount = useCallback(async () => {
    try {
      const result = await notificationService.unreadCount();
      setUnreadCount(typeof result === "number" ? result : result.unreadCount ?? result.count ?? 0);
    } catch { /* apiClient handles auth/network failures */ }
  }, []);

  const loadItems = useCallback(async () => {
    setLoading(true);
    try {
      const result = await notificationService.list();
      setItems(Array.isArray(result) ? result : result.content ?? []);
    } catch { setItems([]); } finally { setLoading(false); }
  }, []);

  useEffect(() => {
    void loadCount();
    const timer = window.setInterval(() => void loadCount(), 30000);
    return () => window.clearInterval(timer);
  }, [loadCount]);

  const openNotification = async (item: NotificationItem) => {
    if (!item.isRead) {
      setItems((current) => current.map((entry) => entry.id === item.id ? { ...entry, isRead: true } : entry));
      setUnreadCount((count) => Math.max(0, count - 1));
      await notificationService.markRead(item.id).catch(() => undefined);
    }
    if (item.referenceUrl) { setOpen(false); router.push(item.referenceUrl); }
  };

  return (
    <DropdownMenu open={open} onOpenChange={(next) => { setOpen(next); if (next) void loadItems(); }} modal={false}>
      <DropdownMenuTrigger asChild>
        <Button type="button" variant="outline" size="icon" aria-label="Notifications" className="relative h-11 w-11 rounded-full border-[#E9EEF5] bg-white text-[#0B3F8C] shadow-none hover:bg-[#E9EEF5]/50">
          <Bell size={20} />
          {unreadCount > 0 && <span className="absolute -right-1 -top-1 inline-flex min-w-5 justify-center rounded-full bg-[#F58220] px-1.5 py-0.5 text-[10px] font-bold text-white">{unreadCount > 9 ? "9+" : unreadCount}</span>}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={8} className="w-[calc(100vw-1rem)] max-w-[24rem] overflow-hidden rounded-2xl border border-slate-200 bg-white p-0 shadow-xl sm:w-96">
        <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
          <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-slate-700"><BellRinging size={14} weight="fill" /> NOTIFICATIONS {unreadCount > 0 && <span className="text-slate-400">({unreadCount})</span>}</div>
          {unreadCount > 0 && <button type="button" className="text-[11px] font-medium text-blue-600" onClick={async () => { await notificationService.markAllRead(); setItems((current) => current.map((item) => ({ ...item, isRead: true }))); setUnreadCount(0); }}>Mark all as read</button>}
        </div>
        <div className="max-h-80 divide-y divide-slate-100 overflow-y-auto">
          {loading ? <p className="px-4 py-8 text-center text-xs text-slate-400">Loading notifications...</p> : items.length === 0 ? <p className="px-4 py-10 text-center text-xs text-slate-400">No notifications yet.</p> : items.map((item) => (
            <button key={item.id} type="button" onClick={() => void openNotification(item)} className={`flex w-full items-start gap-3 p-3 text-left transition hover:bg-slate-50 ${item.isRead ? "" : "bg-blue-50/40"}`}>
              {item.senderId ? <UserAvatar name={item.senderName || item.senderUsername || "User"} imageUrl={item.senderAvatarUrl || undefined} size="md" className="h-8 w-8 shrink-0" /> : <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">{typeIcon(item.type)}</span>}
              <span className="min-w-0 flex-1"><span className="flex items-center gap-1.5 text-xs font-semibold text-slate-800">{!item.isRead && <i className="h-1.5 w-1.5 shrink-0 rounded-full bg-blue-500" />}{item.title}</span><span className="mt-0.5 block line-clamp-2 text-[11px] leading-relaxed text-slate-500">{item.message}</span><span className="mt-1 block font-mono text-[10px] text-slate-400">{relativeTime(item.createdAt)}</span></span>
            </button>
          ))}
        </div>
        <div className="border-t border-slate-100 bg-slate-50/60 px-4 py-2.5"><button type="button" className="text-[11px] text-slate-500 hover:text-slate-700" onClick={() => { setOpen(false); router.push("/notifications"); }}>View all</button></div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
