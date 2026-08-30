"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { sileo } from "sileo";
import {
  ArrowLeft,
  Check,
  Checks,
  ChatsCircle,
  FileText,
  ImageSquare,
  MagnifyingGlass,
  Microphone,
  Paperclip,
  PaperPlaneTilt,
  Plus,
  PushPinSimple,
  ShieldCheck,
  User,
  UsersThree,
  VideoCamera,
  X,
} from "@phosphor-icons/react";
import { MoreVertical, LogOut, Trash, SmilePlus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { CreateGroupDialog } from "@/components/messages/CreateGroupDialog";
import { UserAvatar } from "@/components/users/UserAvatar";
import type {
  MockChatMessage,
  MockConversation,
  MockMessageAttachment,
  MockMessageAttachmentKind,
} from "@/data/mock-messages";
import { mockUsers, getMockUserById, type MockUser } from "@/lib/mock-users";
import { cn } from "@/lib/utils";
import { useMessageStore } from "@/store/use-message-store";
import { useNotificationStore } from "@/store/use-notification-store";
import { useReputationStore } from "@/store/use-reputation-store";

const MAX_ATTACHMENTS = 5;
const MAX_IMAGE_SIZE_BYTES = 2 * 1024 * 1024;
const MAX_VIDEO_SIZE_BYTES = 5 * 1024 * 1024;
const MAX_FILE_SIZE_BYTES = 2 * 1024 * 1024;
const QUICK_REACTION_EMOJIS = ["👍", "❤️", "😂", "😲", "🙏"] as const;

type MessagesWorkspaceProps = {
  currentUser: Pick<
    MockUser,
    "id" | "fullName" | "role" | "profileImageUrl" | "title"
  >;
};

function getAttachmentKindFromFile(file: File): MockMessageAttachmentKind {
  if (file.type.startsWith("image/")) {
    return "image";
  }

  if (file.type.startsWith("video/")) {
    return "video";
  }

  return "file";
}

function getAttachmentSizeLimit(kind: MockMessageAttachmentKind) {
  if (kind === "image") {
    return MAX_IMAGE_SIZE_BYTES;
  }

  if (kind === "video") {
    return MAX_VIDEO_SIZE_BYTES;
  }

  return MAX_FILE_SIZE_BYTES;
}

function formatAttachmentSize(size?: number) {
  if (!size || Number.isNaN(size)) {
    return "Unknown size";
  }

  if (size < 1024) {
    return `${size} B`;
  }

  if (size < 1024 * 1024) {
    return `${(size / 1024).toFixed(1)} KB`;
  }

  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
}

function getAttachmentLabel(kind: MockMessageAttachmentKind) {
  if (kind === "image") {
    return "Image";
  }

  if (kind === "video") {
    return "Video";
  }

  if (kind === "voice") {
    return "Voice note";
  }

  return "File";
}

function getAttachmentIcon(kind: MockMessageAttachmentKind, className?: string) {
  if (kind === "image") {
    return <ImageSquare size={18} className={className} weight="duotone" />;
  }

  if (kind === "video") {
    return <VideoCamera size={18} className={className} weight="duotone" />;
  }

  if (kind === "voice") {
    return <Microphone size={18} className={className} weight="duotone" />;
  }

  return <FileText size={18} className={className} weight="duotone" />;
}

function getAttachmentDisplaySource(attachment: MockMessageAttachment) {
  return attachment.dataUrl || attachment.previewUrl || null;
}

function readFileAsDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => {
      if (typeof reader.result === "string") {
        resolve(reader.result);
        return;
      }

      reject(new Error("Unable to read file."));
    };

    reader.onerror = () => reject(reader.error ?? new Error("Unable to read file."));
    reader.readAsDataURL(file);
  });
}

async function buildDraftAttachment(file: File): Promise<MockMessageAttachment> {
  const kind = getAttachmentKindFromFile(file);
  const attachmentId = `attachment-${Date.now().toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 8)}`;
  const baseAttachment: MockMessageAttachment = {
    id: attachmentId,
    kind,
    name: file.name,
    size: file.size,
    mimeType: file.type || undefined,
  };

  if (kind === "image") {
    const dataUrl = await readFileAsDataUrl(file);

    return {
      ...baseAttachment,
      dataUrl,
      previewUrl: dataUrl,
    };
  }

  if (kind === "video") {
    return {
      ...baseAttachment,
      previewUrl: URL.createObjectURL(file),
    };
  }

  return baseAttachment;
}

function revokeAttachmentPreview(attachment: MockMessageAttachment) {
  if (attachment.previewUrl?.startsWith("blob:")) {
    URL.revokeObjectURL(attachment.previewUrl);
  }
}

function getMessageBubbleTone(isOwnMessage: boolean) {
  return isOwnMessage
    ? {
        bubbleClassName: "bg-black text-white dark:bg-zinc-900 dark:text-zinc-50 shadow-xs",
        cardClassName: "border border-white/15 bg-white/10 text-white",
        metaClassName: "text-white/75",
      }
    : {
        bubbleClassName: "bg-muted text-foreground border border-border/60 shadow-xs",
        cardClassName: "border border-border bg-background text-foreground",
        metaClassName: "text-muted-foreground",
      };
}

function getConversationPartner(conversation: MockConversation, currentUserId: string) {
  if (conversation.type !== "direct") {
    return null;
  }

  const partnerId = conversation.participantIds.find((participantId) => participantId !== currentUserId);
  if (!partnerId) {
    return null;
  }

  return getMockUserById(partnerId);
}

function getConversationMembers(conversation: MockConversation) {
  return conversation.participantIds
    .map((participantId) => getMockUserById(participantId))
    .filter((member): member is MockUser => Boolean(member));
}

function getConversationTitle(conversation: MockConversation, currentUserId: string) {
  if (conversation.type === "group") {
    return conversation.title?.trim() || "Untitled group";
  }

  return getConversationPartner(conversation, currentUserId)?.fullName || "Direct message";
}





function formatConversationTime(timestamp: number) {
  const date = new Date(timestamp);
  const now = new Date();
  const isSameDay = date.toDateString() === now.toDateString();

  if (isSameDay) {
    return new Intl.DateTimeFormat("en-US", {
      hour: "numeric",
      minute: "2-digit",
    }).format(date);
  }

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
  }).format(date);
}

function formatMessageTime(timestamp: number) {
  return new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(timestamp));
}

function formatMessageDateLabel(timestamp: number) {
  return new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  }).format(new Date(timestamp));
}

function getRoleBadge(role: MockUser["role"]) {
  if (role === "instructor") {
    return {
      label: "Verified Instructor",
      className: "border-[#D7E6FB] bg-[#EAF2FF] text-[#082B63]",
      icon: <ShieldCheck size={13} weight="fill" className="text-[#0B3F8C]" />,
    };
  }

  if (role === "admin") {
    return {
      label: "Admin",
      className: "border-[#C7D2FE] bg-[#EEF2FF] text-[#312E81]",
      icon: <ShieldCheck size={13} weight="fill" className="text-[#312E81]" />,
    };
  }

  return {
    label: "Student",
    className: "border-[#E9EEF5] bg-[#F8FAFC] text-[#082B63]",
    icon: <User size={13} className="text-[#1E73BE]" />,
  };
}

function getGroupBadge() {
  return {
    label: "Group Chat",
    className: "border-[#D7E6FB] bg-[#EAF2FF] text-[#082B63]",
    icon: <UsersThree size={13} weight="fill" className="text-[#0B3F8C]" />,
  };
}

function getMessageStatusLabel(status: MockChatMessage["status"]) {
  if (status === "read") {
    return {
      label: "Read",
      icon: <Checks size={13} weight="bold" />,
    };
  }

  if (status === "delivered") {
    return {
      label: "Delivered",
      icon: <Checks size={13} weight="bold" />,
    };
  }

  return {
    label: "Sent",
    icon: <Check size={13} weight="bold" />,
  };
}

function getPresenceLabel(role: MockUser["role"]) {
  if (role === "admin") {
    return "Community desk active";
  }

  if (role === "instructor") {
    return "Replying during office hours";
  }

  return "Recently active";
}


function getAvailableUsers(currentUserId: string) {
  return mockUsers.filter((user) => user.id !== currentUserId);
}

function renderUserProfileLink(
  user: Pick<MockUser, "username" | "fullName">,
  children: ReactNode,
  className?: string,
) {
  return (
    <Link
      href={`/users/${user.username}`}
      className={className}
      onClick={(event) => event.stopPropagation()}
    >
      {children}
    </Link>
  );
}

function MessageAttachmentsBlock({
  attachments,
  isMine,
}: {
  attachments: MockMessageAttachment[];
  isMine: boolean;
}) {
  const tone = getMessageBubbleTone(isMine);

  return (
    <div className="space-y-3">
      {attachments.map((attachment) => {
        const source = getAttachmentDisplaySource(attachment);

        if (attachment.kind === "image" && source) {
          return (
            <div
              key={attachment.id}
              className={cn(
                "overflow-hidden rounded-[20px]",
                isMine ? "bg-white/8" : "bg-white",
              )}
            >
              <Image
                src={source}
                alt={attachment.name}
                width={640}
                height={420}
                unoptimized
                className="max-h-[320px] w-full rounded-[20px] object-cover"
              />
            </div>
          );
        }

        if (attachment.kind === "video" && source) {
          return (
            <div
              key={attachment.id}
              className={cn(
                "overflow-hidden rounded-[20px] p-2",
                tone.cardClassName,
              )}
            >
              <video
                src={source}
                controls
                preload="metadata"
                className="max-h-[300px] w-full rounded-[16px] bg-[#082B63]"
              />
              <div className={cn("mt-2 flex items-center gap-2 text-xs", tone.metaClassName)}>
                {getAttachmentIcon(attachment.kind, isMine ? "text-white" : "text-[#0B3F8C]")}
                <span className="truncate font-medium">{attachment.name}</span>
                <span className="shrink-0">{formatAttachmentSize(attachment.size)}</span>
              </div>
            </div>
          );
        }

        return (
          <div
            key={attachment.id}
            className={cn(
              "flex items-center gap-3 rounded-[20px] px-3 py-3",
              tone.cardClassName,
            )}
          >
            <div
              className={cn(
                "flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl",
                isMine ? "bg-white/10" : "bg-[#EAF2FF]",
              )}
            >
              {getAttachmentIcon(attachment.kind, isMine ? "text-white" : "text-[#0B3F8C]")}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">{attachment.name}</p>
              <p className={cn("mt-1 text-xs", tone.metaClassName)}>
                {getAttachmentLabel(attachment.kind)} · {formatAttachmentSize(attachment.size)}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function DraftAttachmentsPreview({
  attachments,
  onRemove,
}: {
  attachments: MockMessageAttachment[];
  onRemove: (attachmentId: string) => void;
}) {
  if (attachments.length === 0) {
    return null;
  }

  return (
    <div className="mb-3 rounded-[20px] border border-[#DCE7F5] bg-[#F8FBFF] p-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]">
      <div className="mb-2 flex items-center justify-between gap-3">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#0B3F8C]">
          Attachments
        </p>
        <span className="text-xs text-[#1F2937]/56">
          {attachments.length} / {MAX_ATTACHMENTS}
        </span>
      </div>

      <div className="scrollbar-hide flex gap-3 overflow-x-auto pb-1">
        {attachments.map((attachment) => {
          const source = getAttachmentDisplaySource(attachment);

          return (
            <div
              key={attachment.id}
              className="relative w-[12rem] shrink-0 rounded-[18px] border border-[#D7E6FB] bg-white p-2 shadow-sm"
            >
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => onRemove(attachment.id)}
                className="absolute right-2 top-2 z-10 h-7 w-7 rounded-full bg-white/92 text-[#082B63] shadow-sm hover:bg-white"
                aria-label={`Remove ${attachment.name}`}
              >
                <X size={14} />
              </Button>

              {attachment.kind === "image" && source ? (
                <div className="overflow-hidden rounded-[14px] border border-[#E7EEF8] bg-[#EEF5FF]">
                  <Image
                    src={source}
                    alt={attachment.name}
                    width={240}
                    height={160}
                    unoptimized
                    className="h-28 w-full object-cover"
                  />
                </div>
              ) : attachment.kind === "video" && source ? (
                <div className="overflow-hidden rounded-[14px] border border-[#E7EEF8] bg-[#082B63] p-1.5">
                  <video
                    src={source}
                    controls
                    preload="metadata"
                    className="h-28 w-full rounded-[10px] bg-[#082B63]"
                  />
                </div>
              ) : (
                <div className="flex h-28 items-center justify-center rounded-[14px] border border-[#E7EEF8] bg-[#F8FBFF] text-[#0B3F8C]">
                  {getAttachmentIcon(attachment.kind, "text-[#0B3F8C]")}
                </div>
              )}

              <div className="mt-2 px-1">
                <p className="truncate text-sm font-semibold text-[#082B63]">
                  {attachment.name}
                </p>
                <p className="mt-1 text-xs text-[#1F2937]/58">
                  {getAttachmentLabel(attachment.kind)} · {formatAttachmentSize(attachment.size)}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function MessagesWorkspace({ currentUser }: MessagesWorkspaceProps) {
  const hasHydrated = useMessageStore((state) => state.hasHydrated);
  const conversations = useMessageStore((state) => state.conversations);
  const messagesByConversation = useMessageStore((state) => state.messagesByConversation);
  const selectedConversationByUserId = useMessageStore(
    (state) => state.selectedConversationByUserId,
  );
  const selectConversation = useMessageStore((state) => state.selectConversation);
  const sendMessage = useMessageStore((state) => state.sendMessage);
  const createGroupConversation = useMessageStore((state) => state.createGroupConversation);
  const leaveGroupConversation = useMessageStore((state) => state.leaveGroupConversation);
  const deleteGroupConversation = useMessageStore((state) => state.deleteGroupConversation);
  const deleteConversation = useMessageStore((state) => state.deleteConversation);
  const addSystemMessage = useMessageStore((state) => state.addSystemMessage);
  const toggleReaction = useMessageStore((state) => state.toggleReaction);
  const initializeMessages = useMessageStore((state) => state.initializeMessages);
  const recordGroupCreated = useReputationStore((state) => state.recordGroupCreated);
  const recordMessageSent = useReputationStore((state) => state.recordMessageSent);
  const addNotification = useNotificationStore((state) => state.addNotification);
  const [query, setQuery] = useState("");
  const [draftMessage, setDraftMessage] = useState("");
  const [showMobileChat, setShowMobileChat] = useState(false);
  const [showCreateGroup, setShowCreateGroup] = useState(false);
  const [showGroupDetails, setShowGroupDetails] = useState(false);
  const [composerError, setComposerError] = useState<string | null>(null);
  const [draftAttachments, setDraftAttachments] = useState<MockMessageAttachment[]>([]);
  const messagesViewportRef = useRef<HTMLDivElement | null>(null);
  const attachmentInputRef = useRef<HTMLInputElement | null>(null);
  const draftAttachmentsRef = useRef<MockMessageAttachment[]>([]);

  useEffect(() => {
    useMessageStore.persist.rehydrate();
    useReputationStore.persist.rehydrate();
    useNotificationStore.persist.rehydrate();
    initializeMessages(currentUser.id);
  }, [currentUser.id, initializeMessages]);

  useEffect(() => {
    draftAttachmentsRef.current = draftAttachments;
  }, [draftAttachments]);

  useEffect(() => {
    return () => {
      draftAttachmentsRef.current.forEach(revokeAttachmentPreview);
    };
  }, []);

  const effectiveUserId = useMemo(() => {
    if (conversations.some((c) => c.participantIds.includes(currentUser.id))) {
      return currentUser.id;
    }
    return "student-1";
  }, [conversations, currentUser.id]);

  const userConversations = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    const scopedConversations = conversations
      .filter((conversation) => {
        if (
          !conversation.participantIds.includes(currentUser.id) &&
          !conversation.participantIds.includes(effectiveUserId)
        ) {
          return false;
        }
        if (conversation.type === "direct") {
          const otherParticipant = conversation.participantIds.find(
            (id) => id !== currentUser.id && id !== effectiveUserId
          );
          if (!otherParticipant) {
            return false;
          }
        }
        return true;
      })
      .sort((left, right) => {
        if (Boolean(left.isPinned) !== Boolean(right.isPinned)) {
          return left.isPinned ? -1 : 1;
        }

        return right.lastMessageAtTimestamp - left.lastMessageAtTimestamp;
      });

    if (!normalizedQuery) {
      return scopedConversations;
    }

    return scopedConversations.filter((conversation) =>
      [conversation.searchText, (conversation.lastMessage || "No messages yet").toLowerCase()]
        .join(" ")
        .includes(normalizedQuery),
    );
  }, [conversations, currentUser.id, effectiveUserId, query]);

  const selectedConversationId = hasHydrated
    ? (selectedConversationByUserId[currentUser.id] ??
        selectedConversationByUserId[effectiveUserId] ??
        userConversations[0]?.id ??
        null)
    : userConversations[0]?.id ?? null;

  const selectedConversation = useMemo(
    () =>
      conversations.find(
        (conversation) =>
          conversation.id === selectedConversationId &&
          (conversation.participantIds.includes(currentUser.id) ||
            conversation.participantIds.includes(effectiveUserId)),
      ) ?? userConversations[0] ?? null,
    [conversations, currentUser.id, effectiveUserId, selectedConversationId, userConversations],
  );

  const selectedMessages = selectedConversation
    ? [...(messagesByConversation[selectedConversation.id] ?? [])].sort(
        (left, right) => left.createdAtTimestamp - right.createdAtTimestamp,
      )
    : [];

  const selectedConversationMembers = useMemo(
    () => (selectedConversation ? getConversationMembers(selectedConversation) : []),
    [selectedConversation],
  );

  const selectedPartner = selectedConversation
    ? getConversationPartner(selectedConversation, currentUser.id)
    : null;
  const selectedPartnerRoleBadge = selectedPartner
    ? getRoleBadge(selectedPartner.role)
    : null;
  const availableUsers = useMemo(() => getAvailableUsers(currentUser.id), [currentUser.id]);

  const canSendMessage = draftMessage.trim().length > 0 || draftAttachments.length > 0;

  useEffect(() => {
    if (!messagesViewportRef.current) {
      return;
    }

    messagesViewportRef.current.scrollTo({
      top: messagesViewportRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [selectedConversationId, selectedMessages.length]);

  function handleSelectConversation(conversationId: string) {
    clearDraftAttachments();
    setComposerError(null);
    selectConversation(conversationId, currentUser.id);
    setShowMobileChat(true);
    setShowGroupDetails(false);
  }

  function clearDraftAttachments() {
    setDraftAttachments((currentAttachments) => {
      currentAttachments.forEach(revokeAttachmentPreview);
      return [];
    });

    if (attachmentInputRef.current) {
      attachmentInputRef.current.value = "";
    }
  }

  function handleRemoveDraftAttachment(attachmentId: string) {
    setDraftAttachments((currentAttachments) => {
      const nextAttachments = currentAttachments.filter(
        (attachment) => attachment.id !== attachmentId,
      );
      const removedAttachment = currentAttachments.find(
        (attachment) => attachment.id === attachmentId,
      );

      if (removedAttachment) {
        revokeAttachmentPreview(removedAttachment);
      }

      return nextAttachments;
    });
  }

  async function handleAttachmentSelection(event: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);

    if (files.length === 0) {
      return;
    }

    if (draftAttachments.length + files.length > MAX_ATTACHMENTS) {
      sileo.error({
        title: "Too many attachments",
        description: "You can attach up to 5 files in this demo.",
      });
      event.target.value = "";
      return;
    }

    const acceptedFiles: File[] = [];

    files.forEach((file) => {
      const kind = getAttachmentKindFromFile(file);
      const sizeLimit = getAttachmentSizeLimit(kind);

      if (file.size > sizeLimit) {
        sileo.error({
          title: "Attachment too large",
          description: "Use a smaller file for this mock demo.",
        });
        return;
      }

      acceptedFiles.push(file);
    });

    if (acceptedFiles.length === 0) {
      event.target.value = "";
      return;
    }

    try {
      const nextAttachments = await Promise.all(
        acceptedFiles.map((file) => buildDraftAttachment(file)),
      );

      setDraftAttachments((currentAttachments) => [
        ...currentAttachments,
        ...nextAttachments,
      ]);
      setComposerError(null);
    } catch {
      sileo.error({
        title: "Attachments not added",
        description: "We could not prepare one of the selected files.",
      });
    } finally {
      event.target.value = "";
    }
  }



  function handleSendMessage() {
    if (!selectedConversation) {
      return;
    }

    const trimmed = draftMessage.trim();

    if (!trimmed && draftAttachments.length === 0) {
      setComposerError("Add a message or attachment before sending.");
      return;
    }

    const nextMessage = sendMessage(
      selectedConversation.id,
      {
        body: trimmed,
        attachments: draftAttachments,
      },
      currentUser.id,
    );

    if (!nextMessage) {
      sileo.error({
        title: "Message not sent",
        description: "We could not add your message to the demo conversation.",
      });
      return;
    }

    const rewardSummary = recordMessageSent(
      currentUser.id,
      selectedConversation.id,
      nextMessage.id,
    );

    rewardSummary.badgesEarned.forEach((badge) => {
      sileo.success({
        title: "Badge earned",
        description: `You unlocked ${badge.name}.`,
      });
      addNotification({
        userId: currentUser.id,
        type: "badge",
        title: "Badge earned",
        description: `You unlocked ${badge.name}.`,
        targetUrl: "/profile",
        metadata: {
          badgeId: badge.id,
          conversationId: selectedConversation.id,
        },
      });
    });

    setDraftMessage("");
    setComposerError(null);
    setDraftAttachments([]);

    if (attachmentInputRef.current) {
      attachmentInputRef.current.value = "";
    }
  }


  function handleCreateGroup(input: {
    title: string;
    description?: string;
    topic?: string;
    avatarUrl?: string;
    memberIds: string[];
  }) {
    const nextConversation = createGroupConversation({
      ...input,
      createdBy: currentUser.id,
    });

    if (!nextConversation) {
      return false;
    }

    selectConversation(nextConversation.id, currentUser.id);
    setShowMobileChat(true);
    setShowGroupDetails(false);
    const rewardSummary = recordGroupCreated(currentUser.id, nextConversation.id);

    rewardSummary.badgesEarned.forEach((badge) => {
      sileo.success({
        title: "Badge earned",
        description: `You unlocked ${badge.name}.`,
      });
      addNotification({
        userId: currentUser.id,
        type: "badge",
        title: "Badge earned",
        description: `You unlocked ${badge.name}.`,
        targetUrl: "/profile",
        metadata: {
          badgeId: badge.id,
          conversationId: nextConversation.id,
          groupId: nextConversation.id,
        },
      });
    });
    sileo.success({
      title: "Group chat created",
      description: `${nextConversation.title} is ready for your team.`,
    });

    return true;
  }

  function handleLeaveGroup() {
    if (!selectedConversation || selectedConversation.type !== "group") return;

    const conversationId = selectedConversation.id;
    const conversationTitle = selectedConversation.title || "the group";

    leaveGroupConversation(conversationId, currentUser.id);
    addSystemMessage(conversationId, `${currentUser.fullName} left the group`);

    sileo.action({
      title: "Left Group",
      description: `You left "${conversationTitle}".`,
    });
  }

  function handleDeleteGroup() {
    if (
      !selectedConversation ||
      selectedConversation.type !== "group" ||
      currentUser.id !== selectedConversation.ownerId
    ) {
      return;
    }

    const conversationId = selectedConversation.id;
    deleteGroupConversation(conversationId, currentUser.id);
    setShowMobileChat(false);
    setShowGroupDetails(false);

    sileo.success({
      title: "Group Deleted",
      description: "The group chat has been deleted.",
    });
  }

  function handleDeleteConversation() {
    if (!selectedConversation) return;

    const conversationId = selectedConversation.id;
    deleteConversation(conversationId);
    setShowMobileChat(false);
    setShowGroupDetails(false);

    sileo.success({
      title: "Conversation Deleted",
      description: "The conversation has been removed.",
    });
  }

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------
  return (
    <div className="flex h-full min-h-0 w-full overflow-hidden rounded-2xl border border-border bg-background shadow-sm">

      {/* ── LEFT PANE: Chat List ─────────────────────────────────────────── */}
      <section
        className={cn(
          "flex h-full min-h-0 w-80 shrink-0 flex-col border-r border-border bg-background",
          showMobileChat ? "hidden lg:flex" : "flex w-full lg:w-80",
        )}
      >
        {/* Header */}
        <div className="shrink-0 px-4 pb-3 pt-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold tracking-tight text-[#082B63]">Messages</h1>
              {userConversations.some((c) => (c.unreadByUserId[currentUser.id] ?? 0) > 0) && (
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">
                  {userConversations.reduce(
                    (sum, c) => sum + (c.unreadByUserId[currentUser.id] ?? 0),
                    0,
                  )}
                </span>
              )}
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => setShowCreateGroup(true)}
              className="h-8 w-8 rounded-full text-[#082B63] hover:bg-muted"
              aria-label="New group chat"
            >
              <Plus size={16} />
            </Button>
          </div>

          {/* Search */}
          <div className="relative mt-3">
            <MagnifyingGlass
              size={15}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              id="message-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search conversations..."
              className="h-9 rounded-full border-none bg-muted pl-9 pr-3 text-sm shadow-none focus:ring-0 focus:ring-offset-0"
            />
          </div>
        </div>

        <Separator />

        {/* Conversation list */}
        <div className="scrollbar-hide min-h-0 flex-1 overflow-y-auto px-2 py-2">
          {userConversations.length > 0 ? (
            <div className="space-y-0.5">
              {userConversations.map((conversation) => {
                const partner = getConversationPartner(conversation, currentUser.id);
                const unreadCount = conversation.unreadByUserId[currentUser.id] ?? 0;
                const active = conversation.id === selectedConversationId;
                const isGroup = conversation.type === "group";
                const conversationTitle = getConversationTitle(conversation, currentUser.id);

                return (
                  <button
                    key={conversation.id}
                    type="button"
                    onClick={() => handleSelectConversation(conversation.id)}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors",
                      active
                        ? "bg-muted"
                        : "hover:bg-muted/50 cursor-pointer",
                    )}
                    aria-pressed={active}
                  >
                    {/* Avatar */}
                    <div className="relative shrink-0">
                      <UserAvatar
                        name={conversationTitle}
                        imageUrl={isGroup ? conversation.avatarUrl : partner?.profileImageUrl}
                        size="md"
                        className="h-10 w-10"
                        fallbackClassName="text-xs font-bold"
                      />
                      {isGroup ? (
                        <span className="absolute -bottom-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full border border-background bg-[#0B3F8C] text-white">
                          <UsersThree size={9} weight="fill" />
                        </span>
                      ) : (
                        <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-background bg-[#34C759]" />
                      )}
                      {conversation.isPinned && (
                        <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#F58220] text-white">
                          <PushPinSimple size={9} weight="fill" />
                        </span>
                      )}
                    </div>

                    {/* Text */}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p
                          className={cn(
                            "truncate text-sm",
                            unreadCount > 0 ? "font-semibold text-[#082B63]" : "font-medium text-foreground",
                          )}
                        >
                          {conversationTitle}
                        </p>
                        <span
                          className={cn(
                            "shrink-0 text-[11px]",
                            unreadCount > 0 ? "font-medium text-primary" : "text-muted-foreground",
                          )}
                        >
                          {formatConversationTime(conversation.lastMessageAtTimestamp)}
                        </span>
                      </div>
                      <div className="mt-0.5 flex items-center justify-between gap-2">
                        <p
                          className={cn(
                            "truncate text-xs",
                            unreadCount > 0
                              ? "font-medium text-foreground"
                              : "text-muted-foreground",
                          )}
                        >
                          {conversation.lastMessage || "No messages yet"}
                        </p>
                        {unreadCount > 0 && (
                          <span className="flex h-5 min-w-[20px] shrink-0 items-center justify-center rounded-full bg-primary px-1.5 text-[10px] font-bold text-primary-foreground">
                            {unreadCount}
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="flex h-full min-h-[200px] flex-col items-center justify-center px-4 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
                <ChatsCircle size={24} weight="fill" />
              </div>
              <p className="mt-3 text-sm font-semibold text-foreground">No conversations found</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Try searching by name, topic, or message.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* ── MIDDLE PANE: Main Chat Area ─────────────────────────────────── */}
      <section
        className={cn(
          "relative flex h-full min-h-0 min-w-0 flex-1 flex-col bg-background",
          showMobileChat ? "flex" : "hidden lg:flex",
        )}
      >
        {selectedConversation ? (
          <>
            {/* Chat header */}
            <div className="shrink-0 bg-background px-4 py-3">
              <div className="flex items-center gap-3">
                {/* Mobile back */}
                <div className="lg:hidden">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => setShowMobileChat(false)}
                    className="h-8 w-8 rounded-full text-[#082B63] hover:bg-muted"
                    aria-label="Back to conversations"
                  >
                    <ArrowLeft size={18} />
                  </Button>
                </div>

                {/* Avatar */}
                <div className="relative shrink-0">
                  {selectedConversation.type === "direct" && selectedPartner
                    ? renderUserProfileLink(
                        selectedPartner,
                        <UserAvatar
                          name={getConversationTitle(selectedConversation, currentUser.id)}
                          imageUrl={selectedPartner.profileImageUrl}
                          size="md"
                          className="h-10 w-10"
                          fallbackClassName="text-xs font-bold"
                        />,
                        "transition hover:opacity-90",
                      )
                    : (
                      <UserAvatar
                        name={getConversationTitle(selectedConversation, currentUser.id)}
                        imageUrl={
                          selectedConversation.type === "group"
                            ? selectedConversation.avatarUrl
                            : selectedPartner?.profileImageUrl
                        }
                        size="md"
                        className="h-10 w-10"
                        fallbackClassName="text-xs font-bold"
                      />
                    )}
                  {selectedConversation.type === "group" ? (
                    <span className="absolute -bottom-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full border border-background bg-[#0B3F8C] text-white">
                      <UsersThree size={9} weight="fill" />
                    </span>
                  ) : (
                    <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-background bg-[#34C759]" />
                  )}
                </div>

                {/* Name & subtitle */}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    {selectedConversation.type === "direct" && selectedPartner ? (
                      <Link
                        href={`/users/${selectedPartner.username}`}
                        className="truncate text-base font-semibold text-[#082B63] hover:underline"
                      >
                        {getConversationTitle(selectedConversation, currentUser.id)}
                      </Link>
                    ) : (
                      <h2 className="truncate text-base font-semibold text-[#082B63]">
                        {getConversationTitle(selectedConversation, currentUser.id)}
                      </h2>
                    )}
                    {selectedConversation.type === "group" ? (
                      <span
                        className={`hidden sm:inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-semibold ${getGroupBadge().className}`}
                      >
                        {getGroupBadge().icon}
                        {getGroupBadge().label}
                      </span>
                    ) : selectedPartnerRoleBadge ? (
                      <span
                        className={`hidden sm:inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-semibold ${selectedPartnerRoleBadge.className}`}
                      >
                        {selectedPartnerRoleBadge.icon}
                        {selectedPartnerRoleBadge.label}
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-0.5 truncate text-xs text-muted-foreground">
                    {selectedConversation.type === "group"
                      ? `${selectedConversation.participantIds.length} members${
                          selectedConversation.topic ? ` · ${selectedConversation.topic}` : ""
                        }`
                      : selectedPartner
                      ? `${selectedPartner.title} · ${getPresenceLabel(selectedPartner.role)}`
                      : ""}
                  </p>
                </div>

                {/* Action icons */}
                <div className="flex shrink-0 items-center gap-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => setShowGroupDetails((current) => !current)}
                    className={cn(
                      "h-9 w-9 rounded-full text-muted-foreground hover:bg-muted hover:text-foreground",
                      showGroupDetails && "bg-muted text-foreground"
                    )}
                    aria-label="Toggle details panel"
                  >
                    <UsersThree size={18} />
                  </Button>

                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-9 w-9 rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
                        aria-label="Chat options"
                      >
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-48 rounded-xl">
                      {selectedConversation.type === "group" ? (
                        <>
                          <DropdownMenuItem
                            onClick={handleLeaveGroup}
                            className="text-destructive focus:text-destructive cursor-pointer"
                          >
                            <LogOut className="mr-2 h-4 w-4 text-destructive" />
                            <span>Leave Group</span>
                          </DropdownMenuItem>
                          {currentUser.id === selectedConversation.ownerId && (
                            <DropdownMenuItem
                              onClick={handleDeleteGroup}
                              className="text-destructive focus:text-destructive cursor-pointer"
                            >
                              <Trash className="mr-2 h-4 w-4 text-destructive" />
                              <span>Delete Group</span>
                            </DropdownMenuItem>
                          )}
                        </>
                      ) : (
                        <DropdownMenuItem
                          onClick={handleDeleteConversation}
                          className="text-destructive focus:text-destructive cursor-pointer"
                        >
                          <Trash className="mr-2 h-4 w-4 text-destructive" />
                          <span>Delete Conversation</span>
                        </DropdownMenuItem>
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
            </div>

            <Separator />

            {/* Message stream */}
            <div
              ref={messagesViewportRef}
              className="scrollbar-hide min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-5"
            >
              {selectedMessages.length > 0 ? (
                <div className="mx-auto max-w-3xl space-y-4">
                  {selectedMessages.map((message, index) => {
                    if (message.type === "system") {
                      return (
                        <div key={message.id} className="flex justify-center my-4">
                          <span className="text-xs text-muted-foreground bg-muted px-3 py-1 rounded-full">
                            {message.content || message.body}
                          </span>
                        </div>
                      );
                    }

                    const isMine = message.senderId === currentUser.id;
                    const sender = getMockUserById(message.senderId);
                    const previousMessage = index > 0 ? selectedMessages[index - 1] : null;
                    const showDateSeparator =
                      !previousMessage ||
                      formatMessageDateLabel(previousMessage.createdAtTimestamp) !==
                        formatMessageDateLabel(message.createdAtTimestamp);
                    const statusMeta = getMessageStatusLabel(message.status);
                    const hasBody = message.body.trim().length > 0;
                    const hasAttachments = Boolean(
                      message.attachments && message.attachments.length > 0,
                    );
                    const bubbleTone = getMessageBubbleTone(isMine);

                    return (
                      <div key={message.id} className="space-y-4">
                        {/* Date separator */}
                        {showDateSeparator && (
                          <div className="flex items-center gap-3">
                            <Separator className="flex-1" />
                            <span className="shrink-0 text-xs text-muted-foreground">
                              {formatMessageDateLabel(message.createdAtTimestamp)}
                            </span>
                            <Separator className="flex-1" />
                          </div>
                        )}

                        {/* Bubble row */}
                        <div
                          className={cn(
                            "flex gap-2",
                            isMine ? "justify-end" : "justify-start",
                          )}
                        >
                          {/* Received: avatar left */}
                          {!isMine && sender && (
                            <Link
                              href={`/users/${sender.username}`}
                              className="mt-auto shrink-0"
                              tabIndex={-1}
                            >
                              <UserAvatar
                                name={sender.fullName}
                                imageUrl={sender.profileImageUrl}
                                size="sm"
                                className="h-7 w-7"
                                fallbackClassName="text-[10px] font-bold"
                              />
                            </Link>
                          )}

                          <div className="group relative flex max-w-[72%] flex-col">
                            {/* Sender name for received group messages */}
                            {!isMine && sender && selectedConversation.type === "group" && (
                              <span className="mb-1 pl-1 text-[11px] font-medium text-muted-foreground">
                                {sender.fullName}
                              </span>
                            )}

                            {/* Bubble with hover reaction trigger */}
                            <div className="relative">
                              {/* Bubble */}
                              <div
                                className={cn(
                                  "px-4 py-3 text-sm leading-relaxed",
                                  isMine
                                    ? "rounded-2xl rounded-tr-sm"
                                    : "rounded-2xl rounded-tl-sm",
                                  bubbleTone.bubbleClassName,
                                )}
                              >
                                {hasAttachments && (
                                  <MessageAttachmentsBlock
                                    attachments={message.attachments ?? []}
                                    isMine={isMine}
                                  />
                                )}
                                {hasBody && (
                                  <p
                                    className={cn(
                                      "whitespace-pre-wrap break-words",
                                      hasAttachments ? "mt-3" : "",
                                    )}
                                  >
                                    {message.body}
                                  </p>
                                )}
                              </div>

                              {/* Hover Reaction Trigger */}
                              <div
                                className={cn(
                                  "absolute top-1/2 -translate-y-1/2 flex items-center opacity-0 group-hover:opacity-100 transition-opacity z-10",
                                  isMine ? "-left-8" : "-right-8",
                                )}
                              >
                                <Popover>
                                  <PopoverTrigger asChild>
                                    <Button
                                      type="button"
                                      variant="ghost"
                                      size="icon"
                                      className="h-7 w-7 rounded-full bg-background/90 text-muted-foreground shadow-xs border border-border hover:bg-muted hover:text-foreground"
                                      aria-label="Add reaction"
                                    >
                                      <SmilePlus className="h-3.5 w-3.5" />
                                    </Button>
                                  </PopoverTrigger>
                                  <PopoverContent
                                    side="top"
                                    align={isMine ? "end" : "start"}
                                    sideOffset={6}
                                    className="flex items-center gap-1 p-1 bg-background/95 backdrop-blur-sm rounded-full border border-border shadow-lg"
                                  >
                                    {QUICK_REACTION_EMOJIS.map((emoji) => (
                                      <button
                                        key={emoji}
                                        type="button"
                                        onClick={() =>
                                          toggleReaction(
                                            selectedConversation.id,
                                            message.id,
                                            emoji,
                                            currentUser.id,
                                          )
                                        }
                                        className="flex h-7 w-7 items-center justify-center rounded-full text-base transition-transform hover:scale-125 hover:bg-muted cursor-pointer"
                                      >
                                        {emoji}
                                      </button>
                                    ))}
                                  </PopoverContent>
                                </Popover>
                              </div>
                            </div>

                            {/* Reaction Badges */}
                            {message.reactions && message.reactions.length > 0 && (
                              <div
                                className={cn(
                                  "mt-1.5 flex flex-wrap gap-1",
                                  isMine ? "justify-end" : "justify-start pl-1",
                                )}
                              >
                                {message.reactions.map((reaction) => {
                                  const hasReacted = reaction.userIds.includes(currentUser.id);
                                  return (
                                    <button
                                      key={reaction.emoji}
                                      type="button"
                                      onClick={() =>
                                        toggleReaction(
                                          selectedConversation.id,
                                          message.id,
                                          reaction.emoji,
                                          currentUser.id,
                                        )
                                      }
                                      className={cn(
                                        "inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full border shadow-sm transition-all cursor-pointer mr-1 hover:bg-muted",
                                        hasReacted
                                          ? "bg-primary/10 border-primary text-primary font-medium"
                                          : "bg-background text-muted-foreground border-border",
                                      )}
                                    >
                                      <span>{reaction.emoji}</span>
                                      <span>{reaction.count}</span>
                                    </button>
                                  );
                                })}
                              </div>
                            )}

                            {/* Timestamp & status */}
                            <div
                              className={cn(
                                "mt-1 flex items-center gap-1 text-[10px] text-muted-foreground",
                                isMine ? "justify-end" : "justify-start pl-1",
                              )}
                            >
                              <span>{formatMessageTime(message.createdAtTimestamp)}</span>
                              {isMine && (
                                <span className="inline-flex items-center gap-0.5">
                                  {statusMeta.icon}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="flex h-full min-h-[280px] flex-col items-center justify-center px-6 text-center">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
                    <ChatsCircle size={24} weight="fill" />
                  </div>
                  <h2 className="mt-4 text-base font-semibold text-foreground">No messages yet</h2>
                  <p className="mt-1 max-w-xs text-sm text-muted-foreground">
                    Start the conversation with a helpful question.
                  </p>
                </div>
              )}
            </div>

            <Separator />

            {/* ── Composer ────────────────────────────────────────────── */}
            <div className="shrink-0 bg-background px-3 py-3">
              <label htmlFor="message-composer" className="sr-only">
                Write a message
              </label>
              <input
                ref={attachmentInputRef}
                type="file"
                multiple
                accept="image/*,video/*,.pdf,.doc,.docx,.txt,.zip"
                onChange={handleAttachmentSelection}
                className="sr-only"
                aria-label="Choose message attachments"
              />

              <DraftAttachmentsPreview
                attachments={draftAttachments}
                onRemove={handleRemoveDraftAttachment}
              />

              <div className="flex items-center gap-2">
                {/* Ghost icon buttons */}
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => attachmentInputRef.current?.click()}
                  className="h-9 w-9 shrink-0 rounded-full text-muted-foreground hover:bg-muted hover:text-[#0B3F8C]"
                  aria-label="Add attachment"
                >
                  <Paperclip size={18} />
                </Button>

                {/* Input */}
                <Input
                  id="message-composer"
                  value={draftMessage}
                  onChange={(event) => {
                    setDraftMessage(event.target.value);
                    if (composerError) setComposerError(null);
                  }}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" && !event.shiftKey) {
                      event.preventDefault();
                      handleSendMessage();
                    }
                  }}
                  placeholder="Type Something..."
                  className="h-10 flex-1 rounded-full border-none bg-muted/50 px-4 text-sm shadow-none placeholder:text-muted-foreground focus:ring-0 focus:ring-offset-0"
                />

                {/* Send */}
                <Button
                  type="button"
                  onClick={handleSendMessage}
                  disabled={!canSendMessage}
                  className="h-9 w-9 shrink-0 rounded-full bg-primary text-primary-foreground shadow-sm transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
                  aria-label="Send message"
                >
                  <PaperPlaneTilt size={16} />
                </Button>
              </div>

              {composerError && (
                <p className="mt-1.5 px-2 text-xs font-medium text-[#F58220]">
                  {composerError}
                </p>
              )}
            </div>
          </>
        ) : (
          /* Empty state — no conversation selected */
          <div className="flex h-full min-h-0 flex-col items-center justify-center px-6 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-muted text-muted-foreground">
              <ChatsCircle size={28} weight="fill" />
            </div>
            <h2 className="mt-5 text-xl font-semibold text-foreground">Select a conversation</h2>
            <p className="mt-2 max-w-xs text-sm text-muted-foreground">
              Choose a direct thread or create a group chat to continue learning together.
            </p>
          </div>
        )}
      </section>

      {/* ── RIGHT PANE: Chat Info Panel (Task 5) ────────────────────────── */}
      {selectedConversation && (
        <aside
          className={cn(
            "hidden h-full min-h-0 w-72 shrink-0 flex-col border-l border-border bg-background xl:flex",
            showGroupDetails && "flex",
          )}
        >
          {/* Info Header */}
          <div className="flex items-center justify-between px-4 py-3">
            <h3 className="text-sm font-semibold text-foreground">
              {selectedConversation.type === "group" ? "Group Info" : "User Profile"}
            </h3>
            {selectedConversation.type === "group" && (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => setShowGroupDetails(false)}
                className="h-7 w-7 rounded-full text-muted-foreground xl:hidden"
              >
                <X size={14} />
              </Button>
            )}
          </div>

          <Separator />

          <div className="scrollbar-hide min-h-0 flex-1 overflow-y-auto px-4 py-4 space-y-5">
            {/* Centered Avatar & Name */}
            <div className="flex flex-col items-center text-center">
              <UserAvatar
                name={getConversationTitle(selectedConversation, currentUser.id)}
                imageUrl={
                  selectedConversation.type === "group"
                    ? selectedConversation.avatarUrl
                    : selectedPartner?.profileImageUrl
                }
                size="lg"
                className="h-16 w-16 ring-4 ring-muted"
                fallbackClassName="text-base font-bold"
              />
              <h4 className="mt-3 text-base font-semibold text-foreground">
                {getConversationTitle(selectedConversation, currentUser.id)}
              </h4>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {selectedConversation.type === "group"
                  ? `${selectedConversation.participantIds.length} members`
                  : selectedPartner?.title ?? "Community Member"}
              </p>
              {selectedConversation.topic && (
                <Badge variant="secondary" className="mt-2 text-[10px] font-normal">
                  {selectedConversation.topic}
                </Badge>
              )}
            </div>

            <Separator />

            {/* Shared Media */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Shared Media
                </p>
                <span className="text-[11px] text-muted-foreground">
                  {selectedMessages.flatMap((m) => m.attachments ?? []).filter((a) => a.kind === "image").length}
                </span>
              </div>
              {selectedMessages.flatMap((m) => m.attachments ?? []).filter((a) => a.kind === "image").length > 0 ? (
                <div className="grid grid-cols-3 gap-1.5">
                  {selectedMessages
                    .flatMap((m) => m.attachments ?? [])
                    .filter((a) => a.kind === "image")
                    .slice(0, 6)
                    .map((att) => {
                      const src = getAttachmentDisplaySource(att);
                      return src ? (
                        <div
                          key={att.id}
                          className="aspect-square overflow-hidden rounded-lg border border-border bg-muted"
                        >
                          <Image
                            src={src}
                            alt={att.name}
                            width={80}
                            height={80}
                            unoptimized
                            className="h-full w-full object-cover"
                          />
                        </div>
                      ) : null;
                    })}
                </div>
              ) : (
                <div className="flex h-16 items-center justify-center rounded-xl border border-dashed border-border text-xs text-muted-foreground">
                  No shared photos
                </div>
              )}
            </div>

            <Separator />

            {/* Shared Files */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Shared Files
                </p>
                <span className="text-[11px] text-muted-foreground">
                  {selectedMessages.flatMap((m) => m.attachments ?? []).filter((a) => a.kind === "file").length}
                </span>
              </div>
              {selectedMessages.flatMap((m) => m.attachments ?? []).filter((a) => a.kind === "file").length > 0 ? (
                <div className="space-y-1.5">
                  {selectedMessages
                    .flatMap((m) => m.attachments ?? [])
                    .filter((a) => a.kind === "file")
                    .slice(0, 4)
                    .map((file) => (
                      <div
                        key={file.id}
                        className="flex items-center gap-2 rounded-lg border border-border bg-muted/40 p-2 text-xs"
                      >
                        <FileText size={16} className="shrink-0 text-primary" weight="duotone" />
                        <span className="min-w-0 flex-1 truncate font-medium">{file.name}</span>
                        <span className="shrink-0 text-muted-foreground">{formatAttachmentSize(file.size)}</span>
                      </div>
                    ))}
                </div>
              ) : (
                <div className="flex h-16 items-center justify-center rounded-xl border border-dashed border-border text-xs text-muted-foreground">
                  No files shared
                </div>
              )}
            </div>

            {/* Group Members (if group chat) */}
            {selectedConversation.type === "group" && (
              <>
                <Separator />
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Group Members
                    </p>
                    <span className="text-[11px] text-muted-foreground">
                      {selectedConversationMembers.length}
                    </span>
                  </div>
                  <div className="space-y-1.5">
                    {selectedConversationMembers.map((member) => (
                      <div
                        key={member.id}
                        className="flex items-center gap-2.5 rounded-lg p-1.5 hover:bg-muted/50"
                      >
                        <UserAvatar
                          name={member.fullName}
                          imageUrl={member.profileImageUrl}
                          size="sm"
                          className="h-7 w-7 shrink-0"
                          fallbackClassName="text-[10px] font-bold"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-medium text-foreground">
                            {member.fullName}
                          </p>
                          <p className="truncate text-[10px] text-muted-foreground">
                            {member.title}
                          </p>
                        </div>
                        {member.id === currentUser.id && (
                          <Badge variant="outline" className="text-[9px] px-1 py-0">
                            You
                          </Badge>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>
        </aside>
      )}

      {/* ── Create Group Dialog ─────────────────────────────────────────── */}
      <CreateGroupDialog
        open={showCreateGroup}
        onOpenChange={setShowCreateGroup}
        currentUser={{ id: currentUser.id, fullName: currentUser.fullName }}
        availableUsers={availableUsers}
        onCreateGroup={handleCreateGroup}
      />
    </div>
  );
}

