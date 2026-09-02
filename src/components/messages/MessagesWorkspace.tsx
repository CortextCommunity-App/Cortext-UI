"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { sileo } from "sileo";
import {
  ArrowLeft,
  ChatCircleDots,
  ChatTeardropDots,
  ChatsCircle,
  Check,
  Checks,
  MagnifyingGlass,
  PaperPlaneTilt,
  Plus,
  SidebarSimple,
  Smiley,
  Trash,
  UsersThree,
} from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { UserAvatar } from "@/components/users/UserAvatar";
import {
  messageService,
  type Conversation,
  type Message,
} from "@/services/message.service";
import { profileService, type RawLeaderboardItem } from "@/services/profile.service";
import { useAuthStore } from "@/store/useAuthStore";
import { cn } from "@/lib/utils";
import { Paperclip, Trash2, Upload, Video } from "lucide-react";
import { RichMessageContent } from "@/components/messages/RichMessageContent";
import { VideoCallModal } from "@/components/messages/VideoCallModal";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import { ApiError } from "@/lib/api-client";

const QUICK_REACTION_EMOJIS = ["👍", "❤️", "😂", "🎉", "🔥", "🙏"] as const;

function formatMessageTime(isoString?: string): string {
  if (!isoString) return "";
  try {
    const date = new Date(isoString);
    if (isNaN(date.getTime())) return "";
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  } catch {
    return "";
  }
}

function formatDateDivider(isoString?: string): string {
  if (!isoString) return "";
  try {
    const date = new Date(isoString);
    if (isNaN(date.getTime())) return "";
    const now = new Date();
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === now.toDateString()) return "Today";
    if (date.toDateString() === yesterday.toDateString()) return "Yesterday";
    return date.toLocaleDateString(undefined, {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: date.getFullYear() !== now.getFullYear() ? "numeric" : undefined,
    });
  } catch {
    return "";
  }
}

function isSameCalendarDay(d1?: string, d2?: string): boolean {
  if (!d1 || !d2) return false;
  try {
    const date1 = new Date(d1);
    const date2 = new Date(d2);
    return date1.toDateString() === date2.toDateString();
  } catch {
    return false;
  }
}

type MessagesWorkspaceProps = {
  currentUser: {
    id: string;
    fullName: string;
    role?: string;
    profileImageUrl?: string;
    title?: string;
  };
};

function resolveConversationTitle(
  conversation: Conversation,
  currentUserId: string,
  currentUsername: string,
  currentFullName: string
): string {
  if (conversation.isGroup) {
    return conversation.title || "Group Chat";
  }

  const participants = Array.isArray(conversation.participants) ? conversation.participants : [];
  const otherParticipant =
    participants.find((participant) => {
      const participantId = String(participant.id || "").trim();
      const participantName = String(participant.name || "").toLowerCase().trim();
      return (
        participantId !== currentUserId &&
        participantName !== currentUsername &&
        participantName !== currentFullName
      );
    }) || participants[0];

  return (
    otherParticipant?.name ||
    conversation.title ||
    participants.map((participant) => participant.name).filter(Boolean).join(", ") ||
    "Direct Message"
  );
}

export function MessagesWorkspace({ currentUser }: MessagesWorkspaceProps) {
  const authUser = useAuthStore((state) => state.user);

  // Resolved current user identifiers
  const myId = useMemo(
    () => String(authUser?.id || currentUser.id || "").trim(),
    [authUser, currentUser.id]
  );
  const myUsername = useMemo(
    () => String(authUser?.username || "").toLowerCase().trim(),
    [authUser]
  );
  const myEmail = useMemo(
    () => String(authUser?.email || "").toLowerCase().trim(),
    [authUser]
  );
  const myFullName = useMemo(
    () =>
      String(
        authUser?.firstName
          ? `${authUser.firstName} ${authUser.lastName || ""}`
          : currentUser.fullName || ""
      )
        .toLowerCase()
        .trim(),
    [authUser, currentUser.fullName]
  );

  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [draftMessage, setDraftMessage] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoadingConversations, setIsLoadingConversations] = useState(true);
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [showMobileChat, setShowMobileChat] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isCompactViewport, setIsCompactViewport] = useState(false);

  // Direct 1-on-1 Chat dialog state
  const [showNewDirectChat, setShowNewDirectChat] = useState(false);
  const [directSearchQuery, setDirectSearchQuery] = useState("");
  const [directSearchResults, setDirectSearchResults] = useState<RawLeaderboardItem[]>([]);
  const [isSearchingUsers, setIsSearchingUsers] = useState(false);
  const [isStartingChat, setIsStartingChat] = useState(false);

  // Group creation dialog state
  const [showCreateGroup, setShowCreateGroup] = useState(false);
  const [groupTitle, setGroupTitle] = useState("");
  const [groupTopic, setGroupTopic] = useState("");
  const [groupDescription, setGroupDescription] = useState("");
  const [groupAvatarUrl, setGroupAvatarUrl] = useState("");
  const [isUploadingGroupAvatar, setIsUploadingGroupAvatar] = useState(false);
  const [selectedMemberIds, setSelectedMemberIds] = useState<string[]>([]);
  const [availableUsers, setAvailableUsers] = useState<RawLeaderboardItem[]>([]);
  const [groupUserSearchQuery, setGroupUserSearchQuery] = useState("");
  const [isCreatingGroup, setIsCreatingGroup] = useState(false);
  const [isUploadingAttachment, setIsUploadingAttachment] = useState(false);
  const [attachmentPreviewUrl, setAttachmentPreviewUrl] = useState<string | null>(null);
  const [lightboxImageUrl, setLightboxImageUrl] = useState<string | null>(null);
  const [callRoomUrl, setCallRoomUrl] = useState<string | null>(null);
  const [isCallOpen, setIsCallOpen] = useState(false);
  const [messageToDelete, setMessageToDelete] = useState<Message | null>(null);
  const [isDeletingMessage, setIsDeletingMessage] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const attachmentInputRef = useRef<HTMLInputElement | null>(null);

  // Auto scroll to bottom
  const scrollToBottom = useCallback((smooth = true) => {
    messagesEndRef.current?.scrollIntoView({
      behavior: smooth ? "smooth" : "auto",
    });
  }, []);

  // Sorted messages chronologically (oldest -> newest)
  const sortedMessages = useMemo(() => {
    return [...messages].sort((a, b) => {
      const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return timeA - timeB;
    });
  }, [messages]);

  // Scroll to bottom on sortedMessages update
  useEffect(() => {
    scrollToBottom(false);
  }, [sortedMessages, scrollToBottom]);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    const syncViewportState = () => {
      const compact = window.innerWidth < 1024;
      setIsCompactViewport(compact);
      if (!compact) {
        setShowMobileChat(false);
      }
      if (window.innerWidth < 768) {
        setIsSidebarCollapsed(false);
      }
    };

    syncViewportState();
    window.addEventListener("resize", syncViewportState);

    return () => window.removeEventListener("resize", syncViewportState);
  }, []);

  // 1. Fetch Messages for active conversation
  const loadMessages = useCallback(async (conversationId: string) => {
    setIsLoadingMessages(true);
    try {
      const msgs = await messageService.getMessages(conversationId);
      setMessages(msgs);
      setTimeout(() => scrollToBottom(false), 50);

      // Sync latest message in sidebar conversation item
      if (msgs.length > 0) {
        const sorted = [...msgs].sort((a, b) => {
          const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
          const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
          return timeA - timeB;
        });
        const lastMsg = sorted[sorted.length - 1];
        setConversations((prev) =>
          prev.map((c) =>
            String(c.id) === String(conversationId)
              ? {
                  ...c,
                  lastMessage: lastMsg.content || c.lastMessage,
                  lastMessageTimestamp: lastMsg.createdAt || c.lastMessageTimestamp,
                }
              : c
          )
        );
      }
    } catch {
      setMessages([]);
    } finally {
      setIsLoadingMessages(false);
    }
  }, [scrollToBottom]);

  // 2. Fetch Conversations on Mount
  const loadConversations = useCallback(async (selectId?: string) => {
    setIsLoadingConversations(true);
    try {
      const convos = await messageService.getConversations();
      setConversations(convos);

      if (convos.length > 0) {
        const targetId = selectId || convos[0].id;
        const exists = convos.some((c) => String(c.id) === String(targetId));
        const resolvedId = exists ? String(targetId) : String(convos[0].id);
        setActiveConversationId(resolvedId);
        if (isCompactViewport) {
          setShowMobileChat(Boolean(selectId));
        }
        await loadMessages(resolvedId);
      } else {
        setActiveConversationId(null);
        setMessages([]);
        setShowMobileChat(false);
      }
    } catch {
      sileo.error({
        title: "Connection Error",
        description: "Could not load conversations from server.",
      });
    } finally {
      setIsLoadingConversations(false);
    }
  }, [isCompactViewport, loadMessages]);

  // Silent Background Refetches (no spinner flickers)
  const refreshConversationsSilently = useCallback(async () => {
    try {
      const convos = await messageService.getConversations();
      setConversations((prev) => {
        if (JSON.stringify(prev) !== JSON.stringify(convos)) {
          return convos;
        }
        return prev;
      });
    } catch {
      // Silent
    }
  }, []);

  const refreshMessagesSilently = useCallback(async (conversationId: string) => {
    try {
      const msgs = await messageService.getMessages(conversationId);
      setMessages((prev) => {
        if (
          msgs.length !== prev.length ||
          (msgs.length > 0 && msgs[msgs.length - 1]?.id !== prev[prev.length - 1]?.id)
        ) {
          setTimeout(() => scrollToBottom(true), 50);
          return msgs;
        }
        return prev;
      });
    } catch {
      // Silent
    }
  }, [scrollToBottom]);

  // Initial Data Load
  useEffect(() => {
    let isMounted = true;
    async function init() {
      if (isMounted) {
        await loadConversations();
      }
      try {
        const res = await profileService.getLeaderboard({ size: 50 });
        if (isMounted) {
          const list = Array.isArray(res) ? res : res?.content || [];
          setAvailableUsers(list);
          setDirectSearchResults(list);
        }
      } catch {
        if (isMounted) {
          setAvailableUsers([]);
          setDirectSearchResults([]);
        }
      }
    }
    init();
    return () => {
      isMounted = false;
    };
  }, [loadConversations]);

  // Auto-Polling Interval (3 seconds)
  useEffect(() => {
    const interval = setInterval(() => {
      refreshConversationsSilently();
      if (activeConversationId) {
        refreshMessagesSilently(activeConversationId);
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [activeConversationId, refreshConversationsSilently, refreshMessagesSilently]);

  // Automatically mark conversation as read on the backend when active or receiving messages
  useEffect(() => {
    if (activeConversationId) {
      messageService.markConversationAsRead(activeConversationId);
    }
  }, [activeConversationId, messages.length]);

  // Window Focus / Tab Switch Auto-Refetch
  useEffect(() => {
    const handleFocus = () => {
      refreshConversationsSilently();
      if (activeConversationId) {
        refreshMessagesSilently(activeConversationId);
      }
    };

    window.addEventListener("focus", handleFocus);
    const handleVisibility = () => {
      if (!document.hidden) handleFocus();
    };
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      window.removeEventListener("focus", handleFocus);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [activeConversationId, refreshConversationsSilently, refreshMessagesSilently]);

  // Direct User Search Effect
  useEffect(() => {
    let isCurrent = true;
    const timer = setTimeout(async () => {
      setIsSearchingUsers(true);
      try {
        const results = await profileService.searchProfiles(directSearchQuery);
        if (isCurrent) {
          setDirectSearchResults(
            results.filter((u) => String(u.id || u.userId) !== myId)
          );
        }
      } catch {
        if (isCurrent) setDirectSearchResults([]);
      } finally {
        if (isCurrent) setIsSearchingUsers(false);
      }
    }, 300);

    return () => {
      isCurrent = false;
      clearTimeout(timer);
    };
  }, [directSearchQuery, myId]);

  const handleSelectConversation = (conversationId: string) => {
    setActiveConversationId(conversationId);
    setShowMobileChat(true);
    loadMessages(conversationId);
  };

  // 3. Start 1-on-1 Direct Conversation
  const handleStartDirectChat = async (targetUser: RawLeaderboardItem) => {
    const targetUserId = String(targetUser.id || targetUser.userId);
    if (!targetUserId) return;

    setIsStartingChat(true);
    try {
      const created = await messageService.createConversation({
        participantIds: [targetUserId],
        isGroup: false,
      });

      const newId = created?.id ? String(created.id) : undefined;

      sileo.success({
        title: "Chat Opened",
        description: `Direct conversation with ${targetUser.fullName || targetUser.name || targetUser.username} is active.`,
      });

      setShowNewDirectChat(false);
      setDirectSearchQuery("");
      setDirectSearchResults(availableUsers.filter((u) => String(u.id || u.userId) !== myId));

      await loadConversations(newId);
      if (newId) {
        setActiveConversationId(newId);
        setShowMobileChat(true);
        loadMessages(newId);
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Could not initiate 1-on-1 conversation.";
      sileo.error({
        title: "Chat Creation Failed",
        description: message,
      });
    } finally {
      setIsStartingChat(false);
    }
  };

  // 4. Send Message with Instant Optimistic Sync
  const handleSendMessage = async () => {
    const text = draftMessage.trim();
    if (!text || !activeConversationId || isSending) return;

    setIsSending(true);
    const optimisticId = `temp-msg-${messages.length + 1}`;
    const optimisticMessage: Message = {
      id: optimisticId,
      conversationId: activeConversationId,
      senderId: myId,
      senderName: authUser?.firstName
        ? `${authUser.firstName} ${authUser.lastName || ""}`.trim()
        : currentUser.fullName,
      senderAvatar: authUser?.avatar || authUser?.profileImageUrl || currentUser.profileImageUrl,
      content: text,
      createdAt: new Date().toISOString(),
      reactions: {},
    };

    // Optimistically append to the end of messages
    setMessages((prev) => [...prev, optimisticMessage]);
    setDraftMessage("");
    setTimeout(() => scrollToBottom(true), 30);

    // Immediate optimistic sidebar snippet update
    setConversations((prev) =>
      prev.map((c) =>
        String(c.id) === String(activeConversationId)
          ? { ...c, lastMessage: text, lastMessageTimestamp: new Date().toISOString() }
          : c
      )
    );

    try {
      const realMsg = await messageService.sendMessage(activeConversationId, text);
      
      // Replace optimistic message with real message from server
      setMessages((prev) =>
        prev.map((m) => (m.id === optimisticId ? realMsg : m))
      );

      // Confirm conversation snippet
      setConversations((prev) =>
        prev.map((c) =>
          String(c.id) === String(activeConversationId)
            ? {
                ...c,
                lastMessage: realMsg.content || text,
                lastMessageTimestamp: realMsg.createdAt || new Date().toISOString(),
              }
            : c
        )
      );
    } catch {
      sileo.error({
        title: "Send Failed",
        description: "Could not deliver message to the server.",
      });
      setMessages((prev) => prev.filter((m) => m.id !== optimisticId));
    } finally {
      setIsSending(false);
    }
  };

  const uploadAttachment = async (file: File) => {
    if (!activeConversationId || isUploadingAttachment) return;
    const acceptedTypes = ["image/png", "image/jpeg", "image/webp", "image/gif", "application/pdf", "text/plain", "application/zip", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"];
    if (!acceptedTypes.includes(file.type)) {
      sileo.error({ title: "Unsupported attachment", description: "Choose an image, PDF, text, ZIP, or DOCX file." });
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      sileo.error({ title: "Attachment too large", description: "Attachments must be 10 MB or smaller." });
      return;
    }
    setIsUploadingAttachment(true);
    const preview = file.type.startsWith("image/") ? URL.createObjectURL(file) : null;
    setAttachmentPreviewUrl(preview);
    try {
      const uploaded = await messageService.uploadAttachment(activeConversationId, file);
      setDraftMessage(file.type.startsWith("image/") ? `![attachment](${uploaded.url})` : `[${file.name}](${uploaded.url})`);
      if (preview) URL.revokeObjectURL(preview);
      setAttachmentPreviewUrl(null);
    } catch {
      if (preview) URL.revokeObjectURL(preview);
      setAttachmentPreviewUrl(null);
      sileo.error({ title: "Upload failed", description: "The image could not be uploaded. Please try again." });
    } finally {
      setIsUploadingAttachment(false);
    }
  };

  const handleStartVideoCall = async () => {
    if (!activeConversationId) return;
    const roomUrl = `https://meet.jit.si/cortex-room-${activeConversationId}`;
    try {
      await messageService.sendMessage(activeConversationId, `[VIDEO_CALL_INVITE]:${roomUrl}`);
      await refreshMessagesSilently(activeConversationId);
      setCallRoomUrl(roomUrl);
      setIsCallOpen(true);
    } catch {
      sileo.error({ title: "Could not start call", description: "The invitation could not be sent to this conversation." });
    }
  };

  // 5. React to Message
  const handleReactToMessage = async (messageId: string, emoji: string) => {
    // Optimistic UI update
    setMessages((prev) =>
      prev.map((m) => {
        if (m.id !== messageId) return m;
        const currentReactions = { ...(m.reactions || {}) };
        currentReactions[emoji] = (currentReactions[emoji] || 0) + 1;
        return { ...m, reactions: currentReactions };
      })
    );

    try {
      const updated = await messageService.reactToMessage(messageId, emoji);
      setMessages((prev) => prev.map((message) => message.id === messageId ? updated : message));
    } catch {
      sileo.error({
        title: "Reaction Error",
        description: "Could not save reaction on server.",
      });
    }
  };

  const handleDeleteMessage = (message: Message) => {
    if (!activeConversationId || message.id.startsWith("temp-")) return;
    setMessageToDelete(message);
  };

  const handleConfirmDeleteMessage = async () => {
    if (!messageToDelete || !activeConversationId || messageToDelete.id.startsWith("temp-") || isDeletingMessage) return;
    const targetMessage = messageToDelete;
    setIsDeletingMessage(true);

    const previousMessages = messages;
    setMessages((current) => current.map((entry) => entry.id === targetMessage.id
      ? { ...entry, content: "This message was deleted", isDeleted: true, reactions: {} }
      : entry));

    try {
      await messageService.deleteMessage(activeConversationId, targetMessage.id);
      await refreshConversationsSilently();
    } catch (error) {
      console.warn("Message delete request notice:", error);
    } finally {
      setMessageToDelete(null);
      setIsDeletingMessage(false);
    }
  };

  // 6. Create Group Conversation
  const handleCreateGroupSubmit = async () => {
    if (!groupTitle.trim()) {
      sileo.error({ title: "Validation Error", description: "Please enter a group title." });
      return;
    }
    if (selectedMemberIds.length === 0) {
      sileo.error({ title: "Validation Error", description: "Select at least one participant." });
      return;
    }

    setIsCreatingGroup(true);
    try {
      const created = await messageService.createConversation({
        name: groupTitle.trim(),
        title: groupTitle.trim(),
        participantIds: selectedMemberIds,
        memberIds: selectedMemberIds.filter((id) => String(id) !== myId),
        isGroup: true,
        topic: groupTopic.trim() || undefined,
        description: groupDescription.trim() || undefined,
        avatarUrl: groupAvatarUrl || undefined,
      });

      sileo.success({
        title: "Group Created",
        description: `Group "${groupTitle.trim()}" is ready for messaging.`,
      });

      setShowCreateGroup(false);
      setGroupTitle("");
      setGroupTopic("");
      setGroupDescription("");
      setGroupAvatarUrl("");
      setSelectedMemberIds([]);
      await loadConversations(created?.id ? String(created.id) : undefined);
    } catch (error) {
      const description =
        error instanceof ApiError
          ? String(
              (error.data as { message?: string; payload?: { message?: string } } | undefined)?.message ||
                (error.data as { payload?: { message?: string } } | undefined)?.payload?.message ||
                error.message ||
                "Could not create group on server."
            )
          : "Could not create group on server.";

      console.error("Create group failed", error);
      sileo.error({
        title: "Create Failed",
        description,
      });
    } finally {
      setIsCreatingGroup(false);
    }
  };

  // 7. Leave / Delete Conversation
  const handleLeaveConversation = async (convoId: string) => {
    try {
      await messageService.leaveConversation(convoId);
      sileo.success({
        title: "Conversation Left",
        description: "You have left this conversation thread.",
      });
      loadConversations();
    } catch {
      sileo.error({
        title: "Action Failed",
        description: "Could not leave conversation.",
      });
    }
  };

  // Active Conversation Metadata & Participants
  const activeConversation = useMemo(
    () => conversations.find((c) => String(c.id) === String(activeConversationId)),
    [conversations, activeConversationId]
  );

  const otherParticipant = useMemo(() => {
    if (!activeConversation || !Array.isArray(activeConversation.participants)) return null;
    return (
      activeConversation.participants.find(
        (p) =>
          String(p.id) !== myId &&
          (p.name || "").toLowerCase() !== myUsername &&
          (p.name || "").toLowerCase() !== myFullName
      ) || activeConversation.participants[0] || null
    );
  }, [activeConversation, myId, myUsername, myFullName]);

  const activeConversationTitle = useMemo(() => {
    if (!activeConversation) {
      return "Direct Message";
    }
    return resolveConversationTitle(activeConversation, myId, myUsername, myFullName);
  }, [activeConversation, myId, myUsername, myFullName]);

  const filteredConversations = useMemo(() => {
    if (!searchQuery.trim()) return conversations;
    const q = searchQuery.toLowerCase();
    return conversations.filter(
      (c) =>
        (c.title && c.title.toLowerCase().includes(q)) ||
        (Array.isArray(c.participants) &&
          c.participants.some((p) => p.name && p.name.toLowerCase().includes(q))) ||
        (c.lastMessage && c.lastMessage.toLowerCase().includes(q))
    );
  }, [conversations, searchQuery]);

  const filteredGroupUsers = useMemo(() => {
    if (!groupUserSearchQuery.trim()) return availableUsers;
    const q = groupUserSearchQuery.toLowerCase();
    return availableUsers.filter((u) => {
      const name = u.fullName || u.name || u.username || "";
      return name.toLowerCase().includes(q);
    });
  }, [availableUsers, groupUserSearchQuery]);

  // Timestamp of the latest incoming message from any other participant in the current chat
  const latestIncomingMessageTimestamp = useMemo(() => {
    for (let i = sortedMessages.length - 1; i >= 0; i--) {
      const m = sortedMessages[i];
      const sId = String(m.senderId || "").trim();
      const sName = String(m.senderName || "").toLowerCase().trim();
      const isMine =
        (Boolean(myId) && Boolean(sId) && (sId === myId || sId === `user-${myId}`)) ||
        (Boolean(myUsername) && (sName === myUsername || sId === myUsername)) ||
        (Boolean(myEmail) && (sName === myEmail || sId === myEmail)) ||
        (Boolean(myFullName) && sName === myFullName);

      if (!isMine && m.createdAt) {
        const time = new Date(m.createdAt).getTime();
        if (!isNaN(time)) return time;
      }
    }
    return null;
  }, [sortedMessages, myId, myUsername, myEmail, myFullName]);

  return (
    <div className="flex h-full w-full max-w-none overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
      {/* ── Left Column: Conversation Sidebar ──────────────────────────────── */}
      <div
        className={cn(
          "flex flex-col border-r border-slate-200/80 bg-slate-50/50 transition-all duration-200 ease-in-out shrink-0",
          isSidebarCollapsed ? "w-16 lg:w-20" : "w-full md:w-80 lg:w-96",
          showMobileChat ? "hidden lg:flex" : "flex"
        )}
      >
        {/* Sidebar Header */}
        {isSidebarCollapsed ? (
          <div className="flex flex-col items-center p-3 border-b border-slate-200/80 bg-white gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsSidebarCollapsed(false)}
              className="h-8 w-8 p-0 text-slate-500 hover:text-[#0B3F8C] hover:bg-blue-50 rounded-xl"
              title="Expand Conversations"
            >
              <SidebarSimple size={18} weight="bold" />
            </Button>
            <Button
              size="sm"
              onClick={() => setShowNewDirectChat(true)}
              className="h-8 w-8 p-0 rounded-xl bg-[#0B3F8C] hover:bg-[#082B63] text-white shadow-xs"
              title="New Direct Chat"
            >
              <Plus size={15} weight="bold" />
            </Button>
          </div>
        ) : (
          <div className="flex items-center justify-between p-3.5 border-b border-slate-200/80 bg-white gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <ChatsCircle size={24} className="text-[#0B3F8C] shrink-0" weight="duotone" />
              <h2 className="text-base sm:text-lg font-bold text-[#082B63] truncate">Messages</h2>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <Button
                size="sm"
                onClick={() => setShowNewDirectChat(true)}
                className="h-8 gap-1 rounded-xl bg-[#0B3F8C] hover:bg-[#082B63] px-2.5 text-xs font-semibold text-white shadow-xs"
              >
                <Plus size={13} weight="bold" />
                <span>New Chat</span>
              </Button>

              <Button
                size="sm"
                variant="outline"
                onClick={() => setShowCreateGroup(true)}
                className="h-8 gap-1 rounded-xl border-slate-200 text-xs font-semibold text-[#082B63] hover:bg-blue-50 px-2"
              >
                <UsersThree size={14} />
                <span className="hidden xl:inline">Group</span>
              </Button>

              {/* Sidebar Collapse Toggle */}
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsSidebarCollapsed(true)}
                className="hidden lg:flex h-8 w-8 p-0 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-xl"
                title="Collapse Sidebar"
              >
                <SidebarSimple size={18} />
              </Button>
            </div>
          </div>
        )}

        {/* Search Conversations Input (Only when expanded) */}
        {!isSidebarCollapsed && (
          <div className="p-3 border-b border-slate-200/60 bg-white/80">
            <div className="relative">
              <MagnifyingGlass
                size={15}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search conversations..."
                className="h-9 pl-9 rounded-xl border-slate-200 text-xs shadow-none focus:border-[#0B3F8C]"
              />
            </div>
          </div>
        )}

        {/* Conversations List */}
        <div className={cn(
          "flex-1 overflow-y-auto divide-y divide-slate-100 space-y-1",
          isSidebarCollapsed ? "p-1.5" : "p-2"
        )}>
          {isLoadingConversations ? (
            <div className="p-8 text-center space-y-2">
              <ChatCircleDots size={24} className="mx-auto text-blue-600 animate-spin" />
              {!isSidebarCollapsed && (
                <p className="text-xs text-slate-500 font-medium">Loading conversations...</p>
              )}
            </div>
          ) : filteredConversations.length > 0 ? (
            filteredConversations.map((convo) => {
              const isSelected = String(convo.id) === String(activeConversationId);
              const participants = Array.isArray(convo.participants) ? convo.participants : [];
              
              const convoOther =
                participants.find(
                  (p) =>
                    String(p.id) !== myId &&
                    (p.name || "").toLowerCase() !== myUsername &&
                    (p.name || "").toLowerCase() !== myFullName
                ) || participants[0];

              const displayTitle =
                resolveConversationTitle(convo, myId, myUsername, myFullName);

              const latestFromActive =
                isSelected && sortedMessages.length > 0
                  ? sortedMessages[sortedMessages.length - 1].content
                  : undefined;
              const subtitle = convo.lastMessage || latestFromActive || "No messages yet";

              if (isSidebarCollapsed) {
                return (
                  <button
                    key={convo.id}
                    type="button"
                    onClick={() => handleSelectConversation(convo.id)}
                    title={`${displayTitle}${convoOther?.role ? ` (${convoOther.role})` : ""}`}
                    className={cn(
                      "w-full flex items-center justify-center p-2 rounded-xl transition-all cursor-pointer relative",
                      isSelected
                        ? "bg-white shadow-xs ring-2 ring-[#0B3F8C]"
                        : "hover:bg-white/80"
                    )}
                  >
                    <UserAvatar
                      name={displayTitle}
                      imageUrl={convoOther?.avatarUrl}
                      size="md"
                      className="h-10 w-10 ring-1 ring-slate-200"
                      fallbackClassName="text-xs font-bold text-[#082B63]"
                    />
                    {convo.isGroup && (
                      <span className="absolute bottom-1.5 right-1.5 w-2.5 h-2.5 bg-blue-600 rounded-full border-2 border-white" />
                    )}
                  </button>
                );
              }

              return (
                <button
                  key={convo.id}
                  type="button"
                  onClick={() => handleSelectConversation(convo.id)}
                  className={cn(
                    "w-full flex items-start gap-3 p-3 rounded-xl text-left transition-colors cursor-pointer min-w-0",
                    isSelected
                      ? "bg-white shadow-xs border border-blue-200/80 ring-1 ring-blue-500/10"
                      : "hover:bg-white/80 hover:border-slate-200 border border-transparent"
                  )}
                >
                  <UserAvatar
                    name={displayTitle}
                    imageUrl={convoOther?.avatarUrl}
                    size="md"
                    className="shrink-0 h-10 w-10 ring-1 ring-slate-200"
                    fallbackClassName="text-xs font-bold text-[#082B63]"
                  />
                  <div className="flex-1 min-w-0 overflow-hidden">
                    <div className="flex items-center justify-between gap-1.5 mb-0.5">
                      <p className="text-xs sm:text-sm font-semibold text-[#082B63] truncate">
                        {displayTitle}
                      </p>
                      {convo.isGroup ? (
                        <Badge
                          variant="secondary"
                          className="px-1.5 py-0 text-[10px] font-medium bg-blue-50 text-blue-700 shrink-0 whitespace-nowrap"
                        >
                          Group
                        </Badge>
                      ) : convoOther?.role ? (
                        <Badge
                          variant="outline"
                          className={cn(
                            "px-1.5 py-0 text-[9px] uppercase font-mono font-medium shrink-0 whitespace-nowrap",
                            convoOther.role.toLowerCase() === "instructor"
                              ? "bg-amber-50 text-amber-700 border-amber-200"
                              : "bg-indigo-50 text-indigo-700 border-indigo-200"
                          )}
                        >
                          {convoOther.role}
                        </Badge>
                      ) : null}
                    </div>
                    <p className="text-xs text-slate-500 truncate whitespace-nowrap overflow-hidden text-ellipsis">
                      {subtitle}
                    </p>
                  </div>
                </button>
              );
            })
          ) : (
            <div className="p-8 text-center space-y-3">
              <ChatsCircle size={32} className="text-slate-300" />
              <p className="text-xs font-semibold text-slate-700">No conversations yet</p>
              <p className="text-[11px] text-slate-400">
                Click &quot;New Chat&quot; above to message a student or instructor.
              </p>
              <Button
                size="sm"
                onClick={() => setShowNewDirectChat(true)}
                className="h-8 rounded-xl bg-[#0B3F8C] text-white text-xs font-semibold"
              >
                <Plus size={13} className="mr-1" />
                <span>Start Direct Chat</span>
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* ── Right Column: Active Chat Thread ───────────────────────────────── */}
      <div
        className={cn(
          "flex-1 flex flex-col min-w-0 bg-white",
          !showMobileChat && !activeConversationId && isCompactViewport ? "hidden" : "flex"
        )}
      >
        {activeConversation ? (
          <>
            {/* Thread Header with Recipient Details & Mobile Back Button */}
            <div className="flex items-center justify-between p-3.5 sm:p-4 border-b border-slate-200/80 bg-white gap-2">
              <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setShowMobileChat(false);
                    setActiveConversationId(null);
                  }}
                  className="md:hidden h-8 px-2 text-slate-600 hover:text-[#0B3F8C] gap-1 font-medium text-xs shrink-0"
                >
                  <ArrowLeft size={16} weight="bold" />
                  <span>Messages</span>
                </Button>

                {isSidebarCollapsed && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setIsSidebarCollapsed(false)}
                    className="hidden lg:flex h-8 w-8 p-0 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-xl shrink-0"
                    title="Expand Sidebar"
                  >
                    <SidebarSimple size={18} />
                  </Button>
                )}

                <UserAvatar
                  name={activeConversationTitle}
                  imageUrl={otherParticipant?.avatarUrl}
                  size="md"
                  className="h-9 w-9 sm:h-10 sm:w-10 ring-1 ring-slate-200 shrink-0"
                  fallbackClassName="text-xs font-bold text-[#082B63]"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="text-xs sm:text-sm font-bold text-[#082B63] truncate">
                      {activeConversationTitle}
                    </h3>
                    {otherParticipant?.role && !activeConversation.isGroup && (
                      <Badge
                        variant="secondary"
                        className={cn(
                          "px-1.5 py-0 text-[10px] font-mono font-medium capitalize shrink-0 whitespace-nowrap",
                          otherParticipant.role.toLowerCase() === "instructor"
                            ? "bg-amber-50 text-amber-700 border border-amber-200"
                            : "bg-indigo-50 text-indigo-700 border border-indigo-200"
                        )}
                      >
                        {otherParticipant.role}
                      </Badge>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-400 font-medium truncate">
                    {activeConversation.isGroup
                      ? `${(activeConversation.participants || []).length} participants`
                      : "Direct Message"}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
              <Button variant="ghost" size="sm" onClick={handleStartVideoCall} className="h-8 w-8 p-0 text-blue-600 hover:bg-blue-50 rounded-xl" title="Start video and voice call">
                <Video size={17} />
              </Button>
              {/* Chat Actions Menu */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm" className="h-8 px-2 text-slate-500 rounded-xl shrink-0">
                    <Trash size={15} />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="rounded-xl">
                  <DropdownMenuItem
                    onClick={() => handleLeaveConversation(activeConversation.id)}
                    className="text-rose-600 focus:bg-rose-50 text-xs font-medium cursor-pointer"
                  >
                    Leave Conversation
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
              </div>
            </div>

            <VideoCallModal open={isCallOpen} onOpenChange={setIsCallOpen} roomUrl={callRoomUrl} displayName={authUser?.fullName || currentUser.fullName} />
            <Dialog open={Boolean(lightboxImageUrl)} onOpenChange={(open) => !open && setLightboxImageUrl(null)}>
              <DialogContent className="max-w-4xl w-auto p-2 bg-black border-neutral-800"><DialogTitle className="sr-only">Attachment preview</DialogTitle><img src={lightboxImageUrl || ""} alt="Attachment preview" className="max-h-[85dvh] max-w-[90vw] rounded-lg object-contain" /></DialogContent>
            </Dialog>

            {/* Messages Scroll Area */}
            <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-3 bg-slate-50/30">
              {isLoadingMessages ? (
                <div className="p-8 text-center space-y-2">
                  <ChatCircleDots size={24} className="mx-auto text-blue-600 animate-spin" />
                  <p className="text-xs text-slate-500">Loading messages...</p>
                </div>
              ) : sortedMessages.length > 0 ? (
                sortedMessages.map((msg, index) => {
                  const msgSenderId = String(msg.senderId || "").trim();
                  const msgSenderName = String(msg.senderName || "").toLowerCase().trim();

                  // Robust Outgoing vs Incoming comparison
                  const isMine =
                    (Boolean(myId) && Boolean(msgSenderId) && (msgSenderId === myId || msgSenderId === `user-${myId}`)) ||
                    (Boolean(myUsername) && (msgSenderName === myUsername || msgSenderId === myUsername)) ||
                    (Boolean(myEmail) && (msgSenderName === myEmail || msgSenderId === myEmail)) ||
                    (Boolean(myFullName) && msgSenderName === myFullName);

                  // Safe Display Name for Incoming messages
                  const participantSender = activeConversation?.participants.find(
                    (p) => String(p.id) === msgSenderId || (p.name && p.name.toLowerCase() === msgSenderName)
                  );
                  const displaySenderName =
                    msg.senderName && msg.senderName !== "Member" && msg.senderName !== "User"
                      ? msg.senderName
                      : participantSender?.name || otherParticipant?.name || "Participant";

                  // Date Divider logic
                  const prevMsg = index > 0 ? sortedMessages[index - 1] : null;
                  const showDateDivider =
                    index === 0 || !isSameCalendarDay(prevMsg?.createdAt, msg.createdAt);
                  const dateDividerLabel = formatDateDivider(msg.createdAt);

                  // Read / Seen status logic
                  const msgTime = new Date(msg.createdAt).getTime();
                  const hasReaction = Boolean(msg.reactions && Object.keys(msg.reactions).length > 0);
                  const isReadBySubsequentReply =
                    latestIncomingMessageTimestamp !== null &&
                    !isNaN(msgTime) &&
                    msgTime <= latestIncomingMessageTimestamp;

                  const isSeen =
                    Boolean(msg.isRead) ||
                    msg.status === "read" ||
                    hasReaction ||
                    isReadBySubsequentReply;

                  return (
                    <div key={msg.id} className="space-y-3">
                      {/* Date Divider Chip */}
                      {showDateDivider && dateDividerLabel && (
                        <div className="flex items-center justify-center my-3">
                          <span className="px-3 py-1 rounded-full bg-slate-100/90 text-slate-500 text-[11px] font-medium shadow-2xs border border-slate-200/60">
                            {dateDividerLabel}
                          </span>
                        </div>
                      )}

                      {/* Message Bubble Container */}
                      <div
                        className={cn(
                          "flex items-start gap-2 sm:gap-2.5 max-w-[90%] sm:max-w-[75%]",
                          isMine ? "ml-auto flex-row-reverse" : "mr-auto"
                        )}
                      >
                        {!isMine && (
                          <UserAvatar
                            name={displaySenderName}
                            imageUrl={msg.senderAvatar || participantSender?.avatarUrl || otherParticipant?.avatarUrl}
                            size="sm"
                            className="h-7 w-7 mt-1 ring-1 ring-slate-200 shrink-0"
                            fallbackClassName="text-[10px] font-bold"
                          />
                        )}

                        <div className="space-y-1 min-w-0">
                          {!isMine && (
                            <p className="text-[11px] font-semibold text-slate-600 px-1 truncate">
                              {displaySenderName}
                            </p>
                          )}
                          <div
                            className={cn(
                              "relative group rounded-2xl p-3 sm:p-3.5 text-xs sm:text-sm leading-relaxed shadow-2xs",
                              msg.isDeleted
                                ? "bg-slate-100 text-slate-400 border border-slate-200 italic"
                                : isMine
                                ? "bg-[#0B3F8C] text-white rounded-tr-xs"
                                : "bg-slate-100/90 text-slate-900 border border-slate-200/80 rounded-tl-xs"
                            )}
                          >
                            {msg.isDeleted ? <span>This message was deleted</span> : <RichMessageContent content={msg.content} onImageClick={setLightboxImageUrl} onJoinCall={(url) => { setCallRoomUrl(url); setIsCallOpen(true); }} />}

                            {isMine && !msg.isDeleted && (
                              <button
                                type="button"
                                aria-label="Delete message"
                                title="Delete message"
                                onClick={() => void handleDeleteMessage(msg)}
                                className="absolute -right-2 -top-2 hidden h-7 w-7 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-400 shadow-sm transition hover:bg-rose-50 hover:text-rose-600 group-hover:flex"
                              >
                                <Trash2 size={13} />
                              </button>
                            )}

                            {/* Timestamp & Telegram-style delivery/read receipt indicator */}
                            <div
                              className={cn(
                                "mt-1 flex items-center gap-1",
                                isMine ? "justify-end text-blue-200/90" : "justify-end text-slate-400"
                              )}
                            >
                              <span className="text-[10px] font-mono leading-none">
                                {formatMessageTime(msg.createdAt)}
                              </span>
                              {isMine && (
                                <span
                                  className="inline-flex items-center ml-0.5"
                                  title={
                                    msg.id.startsWith("temp-")
                                      ? "Sending..."
                                      : isSeen
                                        ? "Seen / Read"
                                        : "Sent"
                                  }
                                >
                                  {msg.id.startsWith("temp-") ? (
                                    <Check size={13} weight="bold" className="text-blue-200/50 animate-pulse" />
                                  ) : isSeen ? (
                                    <Checks size={14} weight="bold" className="text-sky-300 drop-shadow-2xs" />
                                  ) : (
                                    <Check size={13} weight="bold" className="text-blue-200/70" />
                                  )}
                                </span>
                              )}
                            </div>

                            {/* Quick Emoji Reaction Popover */}
                            <Popover>
                              <PopoverTrigger asChild>
                                <button
                                  type="button"
                                  className={cn(
                                    "absolute -bottom-2.5 opacity-0 group-hover:opacity-100 transition-opacity rounded-full bg-white shadow-xs border border-slate-200 p-1 text-slate-500 hover:text-blue-600 cursor-pointer",
                                    isMine ? "left-2" : "right-2"
                                  )}
                                >
                                  <Smiley size={12} weight="bold" />
                                </button>
                              </PopoverTrigger>
                              <PopoverContent
                                side="top"
                                align="center"
                                className="p-1 rounded-xl shadow-lg border border-slate-200 bg-white flex gap-1 w-auto"
                              >
                                {QUICK_REACTION_EMOJIS.map((emoji) => (
                                  <button
                                    key={emoji}
                                    type="button"
                                    onClick={() => handleReactToMessage(msg.id, emoji)}
                                    className="h-7 w-7 flex items-center justify-center rounded-lg hover:bg-slate-100 text-sm transition-colors cursor-pointer"
                                  >
                                    {emoji}
                                  </button>
                                ))}
                              </PopoverContent>
                            </Popover>
                          </div>

                          {/* Reactions Badges */}
                          {msg.reactions && Object.keys(msg.reactions).length > 0 && (
                            <div
                              className={cn(
                                "flex flex-wrap gap-1 pt-0.5",
                                isMine ? "justify-end" : "justify-start"
                              )}
                            >
                              {Object.entries(msg.reactions).map(([emoji, count]) => (
                                <span
                                  key={emoji}
                                  className={cn(
                                    "inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[11px] font-mono shadow-2xs",
                                    msg.reactionUserIds?.[emoji]?.includes(myId)
                                      ? "border-blue-300 bg-blue-50 text-blue-800"
                                      : "border-slate-200 bg-white"
                                  )}
                                >
                                  <span>{emoji}</span>
                                  <span className="font-semibold text-slate-700">{count}</span>
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-center p-8 space-y-2">
                  <ChatsCircle size={36} className="text-slate-300" />
                  <p className="text-sm font-semibold text-slate-700">No messages in this chat yet</p>
                  <p className="text-xs text-slate-400">Say hello and start the discussion.</p>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Composer */}
            <div className="p-3 sm:p-3.5 border-t border-slate-200/80 bg-white">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSendMessage();
                }}
                className="flex items-center gap-2"
              >
                <input ref={attachmentInputRef} type="file" accept="image/png,image/jpeg,image/webp,image/gif,application/pdf,text/plain,application/zip,.docx" className="hidden" onChange={(event) => { const file = event.target.files?.[0]; if (file) uploadAttachment(file); event.currentTarget.value = ""; }} />
                <Button type="button" variant="outline" size="icon" onClick={() => attachmentInputRef.current?.click()} disabled={isUploadingAttachment} className="h-10 sm:h-11 w-10 sm:w-11 rounded-xl shrink-0" title="Attach image">
                  {isUploadingAttachment ? <ChatCircleDots size={17} className="animate-spin" /> : <Paperclip size={17} />}
                </Button>
                <Input
                  value={draftMessage}
                  onChange={(e) => setDraftMessage(e.target.value)}
                  onPaste={(event) => {
                    const image = Array.from(event.clipboardData.items).find((item) => item.type.startsWith("image/"));
                    const file = image?.getAsFile();
                    if (file) { event.preventDefault(); uploadAttachment(file); }
                  }}
                  placeholder="Type a message..."
                  className="h-10 sm:h-11 rounded-xl border-slate-200 bg-slate-50/40 px-3 sm:px-4 text-xs sm:text-sm shadow-none focus:border-[#0B3F8C] focus:bg-white"
                />
                <Button
                  type="submit"
                  disabled={!draftMessage.trim() || isSending}
                  className="h-10 sm:h-11 px-3 sm:px-4 rounded-xl bg-[#0B3F8C] text-white hover:bg-[#082B63] shrink-0 font-semibold shadow-xs disabled:opacity-50"
                >
                  <PaperPlaneTilt size={16} weight="fill" className="mr-1" />
                  <span>Send</span>
                </Button>
              </form>
              {attachmentPreviewUrl && <div className="mt-2 text-xs text-slate-500 flex items-center gap-2"><img src={attachmentPreviewUrl} alt="Uploading attachment" className="h-10 w-10 rounded object-cover" />Uploading image…</div>}
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-8 space-y-4">
            <ChatsCircle size={48} className="text-slate-300" weight="duotone" />
            <div className="space-y-1">
              <h3 className="text-base font-bold text-[#082B63]">No Conversation Selected</h3>
              <p className="text-xs text-slate-400 max-w-sm">
                Start a direct conversation with a peer or instructor, or create a group chat.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                onClick={() => setShowNewDirectChat(true)}
                className="rounded-xl bg-[#0B3F8C] text-white hover:bg-[#082B63] text-xs font-semibold"
              >
                <Plus size={14} className="mr-1.5" />
                <span>Start Direct Chat</span>
              </Button>
              <Button
                variant="outline"
                onClick={() => setShowCreateGroup(true)}
                className="rounded-xl border-slate-200 text-xs font-semibold text-[#082B63]"
              >
                <UsersThree size={14} className="mr-1.5" />
                <span>New Group</span>
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* ── Modal: New Direct 1-on-1 Chat Dialog ────────────────────────────── */}
      <Dialog open={showNewDirectChat} onOpenChange={setShowNewDirectChat}>
        <DialogContent className="rounded-2xl max-w-4xl">
          <DialogHeader>
            <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-[#0B3F8C]">
              <ChatTeardropDots size={22} weight="fill" />
            </div>
            <DialogTitle className="text-lg font-bold text-[#082B63]">
              New Direct Message
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500">
              Search by name, username, or email to start a private 1-on-1 discussion.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 py-2">
            <div className="relative">
              <MagnifyingGlass
                size={15}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <Input
                value={directSearchQuery}
                onChange={(e) => setDirectSearchQuery(e.target.value)}
                placeholder="Search students, instructors..."
                className="h-10 pl-9 rounded-xl text-xs"
              />
            </div>

            <div className="max-h-60 overflow-y-auto divide-y divide-slate-100 rounded-xl border border-slate-200 p-1">
              {isSearchingUsers ? (
                <div className="p-4 text-center text-xs text-slate-400">
                  Searching platform users...
                </div>
              ) : directSearchResults.length > 0 ? (
                directSearchResults.map((u, i) => {
                  const uid = String(u.id || u.userId || `user-${i}`);
                  const displayName = u.fullName || u.name || u.username || "Member";
                  const roleLabel = (u.role || "student").toUpperCase();

                  return (
                    <button
                      key={uid}
                      type="button"
                      disabled={isStartingChat}
                      onClick={() => handleStartDirectChat(u)}
                      className="w-full flex items-center justify-between p-2.5 rounded-lg text-left hover:bg-blue-50/70 transition-colors cursor-pointer disabled:opacity-50"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <UserAvatar
                          name={displayName}
                          imageUrl={u.avatarUrl || u.profileImageUrl}
                          size="md"
                          className="h-9 w-9 ring-1 ring-slate-200 shrink-0"
                          fallbackClassName="text-xs font-bold"
                        />
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-[#082B63] truncate">
                            {displayName}
                          </p>
                          <p className="text-[11px] text-slate-400 truncate">
                            @{u.username || "user"}
                          </p>
                        </div>
                      </div>
                      <Badge
                        variant="secondary"
                        className={cn(
                          "px-2 py-0.5 text-[10px] font-mono font-medium shrink-0 whitespace-nowrap",
                          roleLabel === "INSTRUCTOR"
                            ? "bg-amber-50 text-amber-700 border border-amber-200"
                            : "bg-indigo-50 text-indigo-700 border border-indigo-200"
                        )}
                      >
                        {roleLabel}
                      </Badge>
                    </button>
                  );
                })
              ) : (
                <div className="p-6 text-center text-xs text-slate-400">
                  No matching users found.
                </div>
              )}
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowNewDirectChat(false)}
              className="rounded-xl text-xs"
            >
              Cancel
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Modal: Create New Group Dialog ─────────────────────────────────── */}
      <Dialog open={showCreateGroup} onOpenChange={setShowCreateGroup}>
        <DialogContent className="w-full max-w-3xl rounded-3xl p-8 shadow-2xl sm:p-10">
          <DialogHeader>
            <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-[#0B3F8C]">
              <UsersThree size={22} weight="fill" />
            </div>
            <DialogTitle className="text-lg font-bold text-[#082B63]">
              Create Discussion Group
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500">
              Select peers and instructors to join this live conversation.
            </DialogDescription>
          </DialogHeader>

          <div className="grid grid-cols-1 gap-8 py-4 md:grid-cols-2 md:gap-10">
          <div className="space-y-5">
            <div className="flex items-center gap-4">
              <label className="flex h-24 w-24 cursor-pointer items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100">
                {groupAvatarUrl ? <img src={groupAvatarUrl} alt="Group avatar" className="h-full w-full object-cover" /> : isUploadingGroupAvatar ? <ChatCircleDots className="animate-spin" /> : <Upload size={20} />}
                <input type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={async (event) => { const input = event.currentTarget; const file = input.files?.[0]; if (!file) return; setIsUploadingGroupAvatar(true); try { const uploaded = await messageService.uploadGroupAvatar(file); setGroupAvatarUrl(uploaded.url); } catch { sileo.error({ title: "Avatar upload failed", description: "Please try another image." }); } finally { setIsUploadingGroupAvatar(false); input.value = ""; } }} />
              </label>
              <div><p className="text-sm font-semibold text-[#082B63]">Group avatar</p><p className="text-xs text-slate-500">Upload PNG, JPG, or WEBP</p><div className="mt-3 flex gap-4">{["#0B3F8C", "#F58220", "#38BDF8", "#172554"].map((color) => <button key={color} type="button" aria-label="Use color preset" onClick={() => setGroupAvatarUrl(`https://placehold.co/160x160/${color.slice(1)}/ffffff?text=%F0%9F%91%A5`)} className="h-6 w-6 rounded-full ring-2 ring-white shadow-sm" style={{ backgroundColor: color }} />)}</div></div>
            </div>
            <div className="space-y-2">
              <Label className="text-sm font-semibold text-[#082B63]">Group Title</Label>
              <Input
                value={groupTitle}
                onChange={(e) => setGroupTitle(e.target.value)}
                placeholder="e.g. Spring Boot & Next.js Study Group"
                className="h-12 rounded-xl border-neutral-200 px-4 py-3 text-sm"
              />
            </div>
            <div className="space-y-2"><Label className="text-sm font-semibold text-[#082B63]">Topic or category</Label><Input value={groupTopic} onChange={(e) => setGroupTopic(e.target.value)} placeholder="Landing Page Review" className="h-12 rounded-xl border-neutral-200 px-4 py-3 text-sm" /></div>
            <div className="space-y-2"><Label className="text-sm font-semibold text-[#082B63]">Description</Label><textarea value={groupDescription} onChange={(e) => setGroupDescription(e.target.value)} placeholder="Short summary for the group..." className="min-h-24 w-full rounded-xl border border-neutral-200 px-4 py-3 text-sm" /></div>
          </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label className="text-sm font-semibold text-[#082B63]">Add Members</Label>
                <span className="text-xs text-slate-400">
                  {selectedMemberIds.length + 1} selected
                </span>
              </div>
              <Input
                value={groupUserSearchQuery}
                onChange={(e) => setGroupUserSearchQuery(e.target.value)}
                placeholder="Search community users..."
                className="h-12 rounded-xl border-neutral-200 px-4 py-3 text-sm"
              />

              <div className="max-h-56 space-y-3 overflow-y-auto rounded-xl border border-slate-200 p-3">
                <div className="flex items-center gap-2 rounded-xl bg-blue-50 p-2.5 text-sm font-semibold text-blue-700"><UserAvatar name={currentUser.fullName} imageUrl={currentUser.profileImageUrl} size="sm" className="h-6 w-6" />{currentUser.fullName} (You)</div>
                {filteredGroupUsers.map((u, i) => {
                  const uid = String(u.userId || u.id || `user-${i}`);
                  const isChecked = selectedMemberIds.includes(uid);
                  const displayName = u.fullName || u.name || u.username || "Member";
                  return (
                    <div
                      key={uid}
                      onClick={() => {
                        setSelectedMemberIds((prev) =>
                          isChecked ? prev.filter((id) => id !== uid) : [...prev, uid]
                        );
                      }}
                      className={cn(
                        "flex cursor-pointer items-center justify-between rounded-xl p-2.5 text-sm transition-colors",
                        isChecked ? "bg-blue-50 text-[#0B3F8C] font-semibold" : "hover:bg-slate-50"
                      )}
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <UserAvatar
                          name={displayName}
                          imageUrl={u.avatarUrl || u.profileImageUrl}
                          size="sm"
                          className="h-6 w-6 ring-1 ring-slate-200 shrink-0"
                        />
                        <span className="truncate">{displayName}</span>
                      </div>
                      <Badge variant="outline" className="text-[10px] uppercase font-mono shrink-0 whitespace-nowrap">
                        {u.role || "student"}
                      </Badge>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <DialogFooter className="mt-8 gap-3 border-t border-neutral-100 pt-4 sm:gap-3">
            <Button
              variant="outline"
              onClick={() => setShowCreateGroup(false)}
              className="rounded-xl px-6 py-2.5 text-sm"
            >
              Cancel
            </Button>
            <Button
              onClick={handleCreateGroupSubmit}
              disabled={isCreatingGroup || !groupTitle.trim() || selectedMemberIds.length === 0}
              className="rounded-xl bg-[#0B3F8C] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#082B63]"
            >
              {isCreatingGroup ? "Creating..." : "Create Group"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Modern Confirmation Modal for Message Deletion */}
      <ConfirmDialog
        isOpen={!!messageToDelete}
        title="Delete Message?"
        description="Are you sure you want to delete this message? This action cannot be undone."
        confirmLabel="Delete"
        cancelLabel="Cancel"
        isDestructive={true}
        isLoading={isDeletingMessage}
        onConfirm={handleConfirmDeleteMessage}
        onCancel={() => {
          if (!isDeletingMessage) {
            setMessageToDelete(null);
          }
        }}
      />
    </div>
  );
}

export default MessagesWorkspace;
