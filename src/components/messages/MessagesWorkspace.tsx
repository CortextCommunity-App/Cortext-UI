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
  UserMinus,
  UserPlus,
  UsersThree,
  VideoCamera,
  X,
} from "@phosphor-icons/react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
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

function getMessageBubbleTone(isMine: boolean) {
  return isMine
    ? {
        bubbleClassName:
          "bg-[#0B2A5B] text-white shadow-[0_8px_18px_rgba(8,43,99,0.14)]",
        cardClassName:
          "border border-white/12 bg-white/10 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]",
        metaClassName: "text-white/72",
      }
    : {
        bubbleClassName: "border border-[#DBEAFE] bg-[#F6FAFF] text-[#0B2A5B] shadow-sm",
        cardClassName: "border border-[#D8E7FA] bg-white text-[#082B63]",
        metaClassName: "text-[#1F2937]/58",
      };
}

function getConversationPartner(conversation: MockConversation, currentUserId: string) {
  if (conversation.type !== "direct") {
    return null;
  }

  const partnerId =
    conversation.participantIds.find((participantId) => participantId !== currentUserId) ??
    currentUserId;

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

function getConversationSubtitle(conversation: MockConversation, currentUserId: string) {
  if (conversation.type === "group") {
    const memberLabel =
      conversation.participantIds.length === 1
        ? "1 member"
        : `${conversation.participantIds.length} members`;

    return conversation.description?.trim() || memberLabel;
  }

  const partner = getConversationPartner(conversation, currentUserId);
  return partner?.title || getRoleLabel(partner?.role || "student");
}

function getConversationSearchPlaceholder(type: MockConversation["type"], label: string) {
  return type === "group" ? `Message ${label}...` : `Message ${label}...`;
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

function getRoleLabel(role: MockUser["role"]) {
  if (role === "instructor") {
    return "Verified Instructor";
  }

  if (role === "admin") {
    return "Admin";
  }

  return "Student";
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
  const updateGroupConversation = useMessageStore((state) => state.updateGroupConversation);
  const addGroupMembers = useMessageStore((state) => state.addGroupMembers);
  const removeGroupMember = useMessageStore((state) => state.removeGroupMember);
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
  const [groupDetailsTitle, setGroupDetailsTitle] = useState("");
  const [groupDetailsDescription, setGroupDetailsDescription] = useState("");
  const [groupDetailsTopic, setGroupDetailsTopic] = useState("");
  const [groupDetailsQuery, setGroupDetailsQuery] = useState("");
  const messagesViewportRef = useRef<HTMLDivElement | null>(null);
  const attachmentInputRef = useRef<HTMLInputElement | null>(null);
  const draftAttachmentsRef = useRef<MockMessageAttachment[]>([]);

  useEffect(() => {
    useMessageStore.persist.rehydrate();
    useReputationStore.persist.rehydrate();
    useNotificationStore.persist.rehydrate();
  }, []);

  useEffect(() => {
    draftAttachmentsRef.current = draftAttachments;
  }, [draftAttachments]);

  useEffect(() => {
    return () => {
      draftAttachmentsRef.current.forEach(revokeAttachmentPreview);
    };
  }, []);

  const userConversations = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    const scopedConversations = conversations
      .filter((conversation) => conversation.participantIds.includes(currentUser.id))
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
  }, [conversations, currentUser.id, query]);

  const selectedConversationId = hasHydrated
    ? (selectedConversationByUserId[currentUser.id] ?? null)
    : null;
  const selectedConversation = useMemo(
    () =>
      conversations.find(
        (conversation) =>
          conversation.id === selectedConversationId &&
          conversation.participantIds.includes(currentUser.id),
      ) ?? null,
    [conversations, currentUser.id, selectedConversationId],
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

  const filteredAddableGroupMembers = useMemo(() => {
    if (!selectedConversation || selectedConversation.type !== "group") {
      return [];
    }

    const normalizedQuery = groupDetailsQuery.trim().toLowerCase();

    return availableUsers.filter((user) => {
      if (selectedConversation.participantIds.includes(user.id)) {
        return false;
      }

      if (!normalizedQuery) {
        return true;
      }

      return [user.fullName, user.title, user.role, ...user.skills]
        .join(" ")
        .toLowerCase()
        .includes(normalizedQuery);
    });
  }, [availableUsers, groupDetailsQuery, selectedConversation]);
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

  function syncGroupDetailsFromConversation(conversation: MockConversation | null) {
    if (!conversation || conversation.type !== "group") {
      setShowGroupDetails(false);
      setGroupDetailsTitle("");
      setGroupDetailsDescription("");
      setGroupDetailsTopic("");
      setGroupDetailsQuery("");
      return;
    }

    setGroupDetailsTitle(conversation.title || "");
    setGroupDetailsDescription(conversation.description || "");
    setGroupDetailsTopic(conversation.topic || "");
    setGroupDetailsQuery("");
  }

  function handleSelectConversation(conversationId: string) {
    const nextConversation =
      conversations.find((conversation) => conversation.id === conversationId) ?? null;

    syncGroupDetailsFromConversation(nextConversation);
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

  function handleVoiceNotePlaceholder() {
    sileo.info({
      title: "Voice notes coming soon",
      description:
        "Voice messages will be added after the mock chat flow is complete.",
    });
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

  function handleComposerKeyDown(event: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      handleSendMessage();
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

    syncGroupDetailsFromConversation(nextConversation);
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

  function handleSaveGroupDetails() {
    if (!selectedConversation || selectedConversation.type !== "group") {
      return;
    }

    if (!groupDetailsTitle.trim()) {
      sileo.error({
        title: "Group name required",
        description: "Add a group name before saving your changes.",
      });
      return;
    }

    const updatedConversation = updateGroupConversation(
      selectedConversation.id,
      {
        title: groupDetailsTitle.trim(),
        description: groupDetailsDescription.trim(),
        topic: groupDetailsTopic.trim(),
      },
      currentUser.id,
    );

    if (!updatedConversation) {
      sileo.error({
        title: "Changes not saved",
        description: "We could not update this group chat right now.",
      });
      return;
    }

    sileo.success({
      title: "Group updated",
      description: "The group details were saved locally.",
    });
  }

  function handleAddMemberToGroup(memberId: string) {
    if (!selectedConversation || selectedConversation.type !== "group") {
      return;
    }

    const nextConversation = addGroupMembers(
      selectedConversation.id,
      [memberId],
      currentUser.id,
    );
    const member = getMockUserById(memberId);

    if (!nextConversation || !member) {
      sileo.error({
        title: "Member not added",
        description: "We could not add that member to the group chat.",
      });
      return;
    }

    setGroupDetailsQuery("");
    sileo.success({
      title: "Member added",
      description: `${member.fullName} joined ${nextConversation.title}.`,
    });
  }

  function handleRemoveMemberFromGroup(memberId: string) {
    if (!selectedConversation || selectedConversation.type !== "group") {
      return;
    }

    const member = getMockUserById(memberId);
    const nextConversation = removeGroupMember(
      selectedConversation.id,
      memberId,
      currentUser.id,
    );

    if (!nextConversation || !member) {
      sileo.error({
        title: "Member not removed",
        description: "Groups need at least three members, and you cannot remove yourself here.",
      });
      return;
    }

    sileo.success({
      title: "Member removed",
      description: `${member.fullName} was removed from ${nextConversation.title}.`,
    });
  }

  return (
    <div className="relative flex h-full min-h-0 w-full max-w-none overflow-hidden">
      <div className="pointer-events-none absolute -right-16 top-0 h-48 w-48 rounded-full bg-[#6FA8DC]/20 blur-3xl" />
      <div className="pointer-events-none absolute left-[40%] top-14 hidden h-28 w-28 rounded-full bg-[#F58220]/10 blur-3xl sm:block" />
      <div className="pointer-events-none absolute left-10 top-8 hidden grid-cols-4 gap-2 opacity-20 lg:grid">
        {Array.from({ length: 12 }).map((_, index) => (
          <span key={index} className="h-1.5 w-1.5 rounded-full bg-[#1E73BE]" />
        ))}
      </div>
      <div className="pointer-events-none absolute bottom-6 right-8 hidden rounded-[22px] border border-white/70 bg-white/60 px-3 py-2 shadow-[0_16px_32px_rgba(8,43,99,0.08)] backdrop-blur-md xl:flex xl:items-center xl:gap-2">
        <ChatsCircle size={16} className="text-[#0B3F8C]" weight="fill" />
        <span className="text-xs font-medium text-[#082B63]/70">Learner chat</span>
      </div>

      <Card className="cortex-enter relative flex h-full min-h-0 w-full overflow-hidden rounded-[24px] border border-[#D7E4F5] bg-[linear-gradient(180deg,#FFFFFF_0%,#F9FBFE_100%)] py-0 shadow-[0_20px_50px_rgba(8,43,99,0.07)] ring-0 sm:rounded-[32px]">
        <CardContent className="relative flex h-full min-h-0 w-full p-0">
          <div className="grid h-full min-h-0 w-full min-w-0 lg:grid-cols-[minmax(320px,368px)_minmax(0,1fr)]">
            <section
              className={cn(
                "h-full min-h-0 min-w-0 flex-col overflow-hidden border-r border-[#E6EEF8] bg-[linear-gradient(180deg,#FFFFFF_0%,#FBFDFF_100%)]",
                showMobileChat ? "hidden lg:flex" : "flex",
              )}
            >
              <div className="shrink-0 border-b border-[#E9EEF5] px-5 pb-4 pt-5">
                <div className="rounded-[26px] border border-[#E4EEFB] bg-[linear-gradient(180deg,#FFFFFF_0%,#F4F9FF_100%)] px-4 py-4 shadow-[0_12px_28px_rgba(11,63,140,0.05),inset_0_1px_0_rgba(255,255,255,0.92)]">
                  <div className="flex items-center justify-between gap-3">
                    <div className="inline-flex items-center rounded-full border border-[#D7E6FB] bg-[#EAF2FF] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#0B3F8C]">
                      Messages Hub
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setShowCreateGroup(true)}
                      className="h-10 rounded-full border-[#DCE7F5] bg-white px-4 text-[#082B63] shadow-sm hover:bg-[#E9EEF5]/60"
                    >
                      <Plus size={16} />
                      <span>New Group</span>
                    </Button>
                  </div>

                  <CardTitle className="mt-4 text-[1.85rem] font-semibold tracking-[-0.04em] text-[#082B63]">
                    Messages
                  </CardTitle>
                  <p className="mt-2 max-w-sm text-sm leading-7 text-[#1F2937]/64">
                    Chat with instructors, classmates, and now your mock group study teams.
                  </p>

                  <label htmlFor="message-search" className="sr-only">
                    Search conversations
                  </label>
                  <div className="relative mt-5">
                    <MagnifyingGlass
                      size={17}
                      className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#6FA8DC]"
                    />
                    <Input
                      id="message-search"
                      type="search"
                      value={query}
                      onChange={(event) => setQuery(event.target.value)}
                      placeholder="Search direct chats, groups, topics, or messages"
                      className="h-12 rounded-full border-[#DCE7F5] bg-[#FCFDFF] pl-11 pr-4 text-[#082B63] shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_8px_18px_rgba(11,63,140,0.05)] placeholder:text-[#1F2937]/42 focus:border-[#0B3F8C] focus:bg-white focus:ring-[color:rgb(11_63_140_/_0.12)]"
                    />
                  </div>
                </div>
              </div>

              <div className="scrollbar-hide min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 pb-3 pt-2">
                {userConversations.length > 0 ? (
                  <div className="space-y-3">
                    {userConversations.map((conversation, index) => {
                      const partner = getConversationPartner(conversation, currentUser.id);
                      const unreadCount = conversation.unreadByUserId[currentUser.id] ?? 0;
                      const active = conversation.id === selectedConversationId;
                      const isGroup = conversation.type === "group";
                      const conversationTitle = getConversationTitle(conversation, currentUser.id);
                      const conversationSubtitle = getConversationSubtitle(
                        conversation,
                        currentUser.id,
                      );

                      return (
                        <button
                          key={conversation.id}
                          type="button"
                          onClick={() => handleSelectConversation(conversation.id)}
                          className={cn(
                            "cortex-enter-soft group relative flex w-full items-start gap-3 rounded-[26px] border px-4 py-4 text-left transition duration-200 ease-out hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(8,43,99,0.07)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B3F8C]/20",
                            active
                              ? "border-[#CFE0FB] bg-[linear-gradient(180deg,#F8FBFF_0%,#EEF5FF_100%)] shadow-[0_14px_32px_rgba(11,63,140,0.08)]"
                              : "border-[#EDF2F8] bg-[linear-gradient(180deg,#FFFFFF_0%,#FCFDFF_100%)] hover:border-[#D7E4F5]",
                          )}
                          style={{ animationDelay: `${Math.min(index, 5) * 35}ms` }}
                          aria-pressed={active}
                        >
                          {active ? (
                            <span className="absolute inset-y-4 left-0 w-1 rounded-r-full bg-[#0B3F8C]" />
                          ) : null}

                          <div className="relative shrink-0">
                            <UserAvatar
                              name={conversationTitle}
                              imageUrl={isGroup ? conversation.avatarUrl : partner?.profileImageUrl}
                              size="lg"
                              className="h-11 w-11 ring-2 ring-white shadow-[0_8px_18px_rgba(8,43,99,0.10)]"
                              fallbackClassName="text-sm font-bold"
                            />
                            {isGroup ? (
                              <span className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full border-2 border-white bg-[#0B3F8C] text-white shadow-sm">
                                <UsersThree size={11} weight="fill" />
                              </span>
                            ) : (
                              <span className="absolute bottom-0 right-0 h-3.5 w-3.5 rounded-full border-2 border-white bg-[#34C759]" />
                            )}
                            {conversation.isPinned ? (
                              <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-[#F58220] text-white shadow-sm">
                                <PushPinSimple size={11} weight="fill" />
                              </span>
                            ) : null}
                          </div>

                          <div className="min-w-0 flex-1">
                            <div className="flex items-start justify-between gap-3">
                              <div className="min-w-0">
                                <p
                                  className={cn(
                                    "truncate text-sm font-semibold",
                                    unreadCount > 0 ? "text-[#082B63]" : "text-[#082B63]/88",
                                  )}
                                >
                                  {conversationTitle}
                                </p>
                                <p className="mt-1 truncate text-xs font-medium text-[#1F2937]/64">
                                  {conversationSubtitle}
                                </p>
                              </div>

                              <div className="flex shrink-0 flex-col items-end gap-1.5">
                                <span
                                  className={cn(
                                    "text-[11px] font-medium",
                                    unreadCount > 0 ? "text-[#0B3F8C]" : "text-[#1F2937]/44",
                                  )}
                                >
                                  {formatConversationTime(conversation.lastMessageAtTimestamp)}
                                </span>
                                {unreadCount > 0 ? (
                                  <Badge className="rounded-full border-0 bg-[#0B3F8C] px-2.5 py-0.5 text-[11px] font-semibold text-white shadow-[0_10px_20px_rgba(11,63,140,0.18)]">
                                    {unreadCount}
                                  </Badge>
                                ) : (
                                  <span className="rounded-full border border-[#E7EDF5] bg-[#F8FAFC] px-2.5 py-0.5 text-[10px] font-medium text-[#1F2937]/46">
                                    Read
                                  </span>
                                )}
                              </div>
                            </div>

                            <p
                              className={cn(
                                "mt-2.5 line-clamp-2 text-sm leading-6",
                                unreadCount > 0
                                  ? "font-medium text-[#1F2937]/84"
                                  : "text-[#1F2937]/60",
                              )}
                            >
                              {conversation.lastMessage || "No messages yet"}
                            </p>

                            <div className="mt-3 flex flex-wrap items-center gap-2">
                              <span className="rounded-full border border-[#E6EDF7] bg-[#FAFBFD] px-2.5 py-1 text-[10px] font-medium text-[#5A6B85]">
                                {isGroup
                                  ? `${conversation.participantIds.length} members`
                                  : getRoleLabel(partner?.role || "student")}
                              </span>
                              <span className="rounded-full border border-[#E4ECF8] bg-[#F8FBFF] px-2.5 py-1 text-[10px] font-medium text-[#59708F]">
                                {isGroup ? "Group chat" : "Direct chat"}
                              </span>
                              {conversation.topic ? (
                                <span className="max-w-[12rem] truncate rounded-full border border-[#E4ECF8] bg-[#F8FBFF] px-2.5 py-1 text-[10px] font-medium text-[#59708F]">
                                  {conversation.topic}
                                </span>
                              ) : null}
                              {unreadCount > 0 ? (
                                <span className="rounded-full border border-[#FFE7CC] bg-[#FFF7EC] px-2.5 py-1 text-[10px] font-semibold text-[#F58220]">
                                  Unread
                                </span>
                              ) : null}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="flex h-full min-h-[320px] flex-col items-center justify-center px-6 text-center">
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EAF2FF] text-[#0B3F8C] shadow-sm">
                      <ChatsCircle size={26} weight="fill" />
                    </div>
                    <h2 className="mt-5 text-lg font-semibold text-[#082B63]">
                      No conversations found
                    </h2>
                    <p className="mt-2 max-w-xs text-sm leading-7 text-[#1F2937]/66">
                      Try searching by member name, topic, or message.
                    </p>
                  </div>
                )}
              </div>
            </section>

            <section
              className={cn(
                "relative h-full min-h-0 min-w-0 flex-col overflow-hidden bg-[linear-gradient(180deg,#FFFFFF_0%,#F8FBFF_100%)]",
                showMobileChat ? "flex" : "hidden lg:flex",
              )}
            >
              {selectedConversation ? (
                <>
                  <div className="shrink-0 border-b border-[#E9EEF5] bg-white/94 px-3 py-3 backdrop-blur-sm sm:px-5 sm:py-4">
                    <div className="flex items-start gap-3">
                      <div className="lg:hidden">
                        <Button
                          type="button"
                          variant="outline"
                          size="icon"
                          onClick={() => setShowMobileChat(false)}
                          className="h-10 w-10 rounded-2xl border-[#E9EEF5] bg-white text-[#082B63] shadow-sm hover:bg-[#E9EEF5]/60"
                          aria-label="Back to conversations"
                        >
                          <ArrowLeft size={18} />
                        </Button>
                      </div>

                        <div className="relative shrink-0">
                          {selectedConversation.type === "direct" && selectedPartner ? (
                            renderUserProfileLink(
                              selectedPartner,
                              <UserAvatar
                                name={getConversationTitle(selectedConversation, currentUser.id)}
                                imageUrl={selectedPartner.profileImageUrl}
                                size="lg"
                                className="h-12 w-12 ring-2 ring-white shadow-[0_10px_24px_rgba(8,43,99,0.10)]"
                                fallbackClassName="text-sm font-bold"
                              />,
                              "transition hover:opacity-90",
                            )
                          ) : (
                            <UserAvatar
                              name={getConversationTitle(selectedConversation, currentUser.id)}
                              imageUrl={
                                selectedConversation.type === "group"
                                  ? selectedConversation.avatarUrl
                                  : selectedPartner?.profileImageUrl
                              }
                              size="lg"
                              className="h-12 w-12 ring-2 ring-white shadow-[0_10px_24px_rgba(8,43,99,0.10)]"
                              fallbackClassName="text-sm font-bold"
                            />
                          )}
                          {selectedConversation.type === "group" ? (
                            <span className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full border-2 border-white bg-[#0B3F8C] text-white shadow-sm">
                              <UsersThree size={11} weight="fill" />
                            </span>
                        ) : (
                          <span className="absolute bottom-0 right-0 h-3.5 w-3.5 rounded-full border-2 border-white bg-[#34C759]" />
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-4">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              {selectedConversation.type === "direct" && selectedPartner ? (
                                <Link
                                  href={`/users/${selectedPartner.username}`}
                                  className="truncate text-xl font-semibold tracking-[-0.02em] text-[#082B63] hover:text-[#0B3F8C] hover:underline"
                                >
                                  {getConversationTitle(selectedConversation, currentUser.id)}
                                </Link>
                              ) : (
                                <h2 className="truncate text-xl font-semibold tracking-[-0.02em] text-[#082B63]">
                                  {getConversationTitle(selectedConversation, currentUser.id)}
                                </h2>
                              )}
                              {selectedConversation.type === "group" ? (
                                <span
                                  className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-semibold ${getGroupBadge().className}`}
                                >
                                  {getGroupBadge().icon}
                                  {getGroupBadge().label}
                                </span>
                              ) : selectedPartnerRoleBadge ? (
                                <span
                                  className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-semibold ${selectedPartnerRoleBadge.className}`}
                                >
                                  {selectedPartnerRoleBadge.icon}
                                  {selectedPartnerRoleBadge.label}
                                </span>
                              ) : null}
                            </div>

                            <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-[#1F2937]/58">
                              {selectedConversation.type === "group" ? (
                                <>
                                  <span>
                                    {selectedConversation.participantIds.length} members
                                  </span>
                                  {selectedConversation.topic ? (
                                    <>
                                      <span className="h-1 w-1 rounded-full bg-[#9FB6D5]" />
                                      <span>{selectedConversation.topic}</span>
                                    </>
                                  ) : null}
                                  {selectedConversation.createdBy ? (
                                    <>
                                      <span className="h-1 w-1 rounded-full bg-[#9FB6D5]" />
                                      <span>
                                        Created by{" "}
                                        {getMockUserById(selectedConversation.createdBy)?.fullName ||
                                          "Community member"}
                                      </span>
                                    </>
                                  ) : null}
                                </>
                              ) : (
                                <>
                                  <span className="truncate">{selectedPartner?.title}</span>
                                  <span className="h-1 w-1 rounded-full bg-[#9FB6D5]" />
                                  <span>
                                    {selectedPartner
                                      ? getPresenceLabel(selectedPartner.role)
                                      : "Recently active"}
                                  </span>
                                </>
                              )}
                            </div>
                          </div>

                          <div className="flex shrink-0 items-center gap-2">
                            {selectedConversation.topic ? (
                              <div className="hidden min-w-0 lg:flex">
                                <span className="max-w-[15rem] truncate rounded-full border border-[#E4ECF8] bg-[#F8FBFF] px-2.5 py-1 text-[10px] font-medium text-[#59708F]">
                                  {selectedConversation.topic}
                                </span>
                              </div>
                            ) : null}
                            {selectedConversation.type === "group" ? (
                              <Button
                                type="button"
                                variant="outline"
                                onClick={() => {
                                  if (!showGroupDetails) {
                                    syncGroupDetailsFromConversation(selectedConversation);
                                  }

                                  setShowGroupDetails((current) => !current);
                                }}
                                className="h-10 rounded-2xl border-[#E9EEF5] bg-white px-4 text-[#082B63] shadow-sm hover:bg-[#E9EEF5]/60"
                              >
                                <UsersThree size={17} />
                                <span>{showGroupDetails ? "Hide Details" : "Group Details"}</span>
                              </Button>
                            ) : null}
                          </div>
                        </div>

                        {selectedConversation.topic ? (
                          <div className="mt-3 flex lg:hidden">
                            <span className="max-w-[13rem] truncate rounded-full border border-[#E4ECF8] bg-[#F8FBFF] px-2.5 py-1 text-[10px] font-medium text-[#59708F] sm:max-w-[18rem]">
                              {selectedConversation.topic}
                            </span>
                          </div>
                        ) : null}
                      </div>
                    </div>
                  </div>

                  <div
                    ref={messagesViewportRef}
                    className="scrollbar-hide min-h-0 flex-1 overflow-y-auto overscroll-contain bg-[radial-gradient(circle_at_top,#EDF5FF_0%,transparent_22%),linear-gradient(180deg,#FBFDFF_0%,#F6FAFE_100%)] px-4 py-5 sm:px-5"
                  >
                    {selectedMessages.length > 0 ? (
                      <div className="mx-auto max-w-4xl space-y-5">
                        {selectedMessages.map((message, index) => {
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
                            <div key={message.id} className="space-y-3">
                              {showDateSeparator ? (
                                <div className="flex justify-center">
                                  <span className="rounded-full border border-[#E2EBF7] bg-white/92 px-3 py-1 text-[11px] font-medium text-[#1F2937]/56 shadow-[0_8px_18px_rgba(8,43,99,0.05)] backdrop-blur-sm">
                                    {formatMessageDateLabel(message.createdAtTimestamp)}
                                  </span>
                                </div>
                              ) : null}

                              <div
                                className={cn(
                                  "cortex-enter-soft flex",
                                  isMine ? "justify-end" : "justify-start",
                                )}
                              >
                                <div className="max-w-[88%] sm:max-w-[72%] lg:max-w-[36rem]">
                                  {!isMine && sender ? (
                                    <div className="mb-2 flex items-center gap-2 px-1">
                                      <Link
                                        href={`/users/${sender.username}`}
                                        className="flex items-center gap-2 hover:opacity-90"
                                      >
                                        <UserAvatar
                                          name={sender.fullName}
                                          imageUrl={sender.profileImageUrl}
                                          size="sm"
                                          className="h-7 w-7"
                                          fallbackClassName="text-[10px] font-bold"
                                        />
                                        <span className="text-xs font-medium text-[#1F2937]/56 hover:text-[#082B63]">
                                          {sender.fullName}
                                        </span>
                                      </Link>
                                    </div>
                                  ) : null}

                                  <div
                                    className={cn(
                                      "rounded-[24px] px-4 py-3.5 text-sm leading-7 transition duration-200",
                                      bubbleTone.bubbleClassName,
                                    )}
                                  >
                                    {hasAttachments ? (
                                      <MessageAttachmentsBlock
                                        attachments={message.attachments ?? []}
                                        isMine={isMine}
                                      />
                                    ) : null}
                                    {hasBody ? (
                                      <p
                                        className={cn(
                                          "whitespace-pre-wrap break-words",
                                          hasAttachments ? "mt-3" : "",
                                        )}
                                      >
                                        {message.body}
                                      </p>
                                    ) : null}
                                  </div>

                                  <div
                                    className={cn(
                                      "mt-2 flex items-center gap-1 px-1 text-[10px]",
                                      isMine
                                        ? "justify-end text-[#1F2937]/52"
                                        : "justify-start text-[#1F2937]/46",
                                    )}
                                  >
                                    <span>{formatMessageTime(message.createdAtTimestamp)}</span>
                                    {isMine ? (
                                      <>
                                        <span>|</span>
                                        <span className="inline-flex items-center gap-1">
                                          {statusMeta.icon}
                                          {statusMeta.label}
                                        </span>
                                      </>
                                    ) : null}
                                  </div>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="flex h-full min-h-[320px] flex-col items-center justify-center px-6 text-center">
                        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EAF2FF] text-[#0B3F8C] shadow-sm">
                          <ChatsCircle size={26} weight="fill" />
                        </div>
                        <h2 className="mt-5 text-lg font-semibold text-[#082B63]">
                          No messages yet
                        </h2>
                        <p className="mt-2 max-w-sm text-sm leading-7 text-[#1F2937]/66">
                          Start the conversation with a helpful question.
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="shrink-0 border-t border-[#E8EEF6] bg-[#FCFDFE] px-2.5 py-3 backdrop-blur-sm sm:px-5">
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
                    <div className="mx-auto max-w-4xl rounded-[22px] border border-[#DCE7F5] bg-[#FFFFFF] px-3 py-2 shadow-sm">
                      <DraftAttachmentsPreview
                        attachments={draftAttachments}
                        onRemove={handleRemoveDraftAttachment}
                      />

                      <textarea
                        id="message-composer"
                        value={draftMessage}
                        onChange={(event) => {
                          setDraftMessage(event.target.value);
                          if (composerError) {
                            setComposerError(null);
                          }
                        }}
                        onKeyDown={handleComposerKeyDown}
                        placeholder={getConversationSearchPlaceholder(
                          selectedConversation.type,
                          getConversationTitle(selectedConversation, currentUser.id),
                        )}
                        rows={2}
                        className="scrollbar-hide min-h-[46px] w-full resize-none border-0 bg-transparent px-1 py-1 text-sm leading-6 text-[#0B2A5B] outline-none placeholder:text-slate-400"
                      />

                      <div className="mt-2 flex flex-col gap-2 border-t border-[#EDF2F8] pt-2 sm:flex-row sm:items-end sm:justify-between">
                        <div className="flex flex-wrap items-center gap-2">
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => attachmentInputRef.current?.click()}
                            className="h-9 rounded-2xl border-[#D7E6FB] bg-[#F8FBFF] px-3 text-[#0B3F8C] hover:bg-[#EAF2FF]"
                            aria-label="Add attachment"
                          >
                            <Paperclip size={16} />
                            <span>Attach</span>
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            onClick={handleVoiceNotePlaceholder}
                            className="h-9 rounded-2xl border-[#F3E0CC] bg-[#FFF8F1] px-3 text-[#AF5C14] hover:bg-[#FFF2E4]"
                            aria-label="Voice notes coming soon"
                          >
                            <Microphone size={16} />
                            <span>Voice</span>
                          </Button>
                          <p className="text-xs leading-5 text-[#1F2937]/48">
                            Press Enter to send. Use Shift+Enter for a new line.
                          </p>
                        </div>

                        <Button
                          type="button"
                          onClick={handleSendMessage}
                          disabled={!canSendMessage}
                          className="h-9 rounded-2xl bg-[#0B2A5B] px-4 text-white shadow-sm transition duration-200 hover:bg-[#082B63] hover:shadow-md disabled:cursor-not-allowed disabled:bg-[#B6C6E2] disabled:text-white/90 disabled:shadow-none"
                          aria-label="Send message"
                        >
                          <PaperPlaneTilt size={17} />
                          <span>Send</span>
                        </Button>
                      </div>
                    </div>

                    {composerError ? (
                      <p className="mx-auto mt-2 max-w-4xl text-xs font-medium text-[#F58220]">
                        {composerError}
                      </p>
                    ) : null}
                  </div>

                  {selectedConversation.type === "group" ? (
                    <aside
                      className={cn(
                        "absolute inset-y-0 right-0 z-20 flex w-full max-w-[360px] flex-col border-l border-[#E9EEF5] bg-white shadow-[-18px_0_38px_rgba(8,43,99,0.08)] transition duration-300 ease-out sm:w-[360px]",
                        showGroupDetails
                          ? "translate-x-0 opacity-100"
                          : "pointer-events-none translate-x-full opacity-0",
                      )}
                    >
                      <div className="flex items-center justify-between border-b border-[#E9EEF5] px-5 py-4">
                        <div>
                          <p className="text-base font-semibold text-[#082B63]">Group details</p>
                          <p className="mt-1 text-xs text-[#1F2937]/58">
                            Update the mock group and manage members locally.
                          </p>
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => setShowGroupDetails(false)}
                          className="h-10 w-10 rounded-2xl text-[#082B63] hover:bg-[#E9EEF5]/60"
                          aria-label="Close group details"
                        >
                          <X size={18} />
                        </Button>
                      </div>

                      <div className="scrollbar-hide min-h-0 flex-1 overflow-y-auto px-5 py-4">
                        <div className="space-y-5">
                          <div className="space-y-3">
                            <Input
                              value={groupDetailsTitle}
                              onChange={(event) => setGroupDetailsTitle(event.target.value)}
                              placeholder="Group name"
                              className="h-11 rounded-2xl border-[#DCE7F5] bg-white"
                            />
                            <Input
                              value={groupDetailsTopic}
                              onChange={(event) => setGroupDetailsTopic(event.target.value)}
                              placeholder="Topic or project focus"
                              className="h-11 rounded-2xl border-[#DCE7F5] bg-white"
                            />
                            <textarea
                              value={groupDetailsDescription}
                              onChange={(event) =>
                                setGroupDetailsDescription(event.target.value)
                              }
                              rows={4}
                              placeholder="Group description"
                              className="scrollbar-hide min-h-[112px] w-full rounded-2xl border border-[#DCE7F5] bg-white px-4 py-3 text-sm leading-6 text-[#082B63] outline-none focus:border-[#0B3F8C] focus:ring-2 focus:ring-[#0B3F8C]/12"
                            />
                            <Button
                              type="button"
                              onClick={handleSaveGroupDetails}
                              className="h-10 w-full rounded-2xl bg-[#0B2A5B] text-white hover:bg-[#082B63]"
                            >
                              Save Group Details
                            </Button>
                          </div>

                          <div className="space-y-3">
                            <div className="flex items-center justify-between gap-3">
                              <p className="text-sm font-semibold text-[#082B63]">Members</p>
                              <span className="rounded-full border border-[#E9EEF5] bg-[#F8FAFC] px-2.5 py-1 text-[10px] font-medium text-[#5A6B85]">
                                {selectedConversationMembers.length} in chat
                              </span>
                            </div>

                            <div className="space-y-2">
                              {selectedConversationMembers.map((member) => (
                                <div
                                  key={member.id}
                                  className="flex items-center gap-3 rounded-[22px] border border-[#E7EEF8] bg-[#FBFDFF] px-3 py-3"
                                >
                                  {member.id === currentUser.id ? (
                                    <>
                                      <UserAvatar
                                        name={member.fullName}
                                        imageUrl={member.profileImageUrl}
                                        size="md"
                                        className="h-10 w-10"
                                        fallbackClassName="text-xs font-bold"
                                      />
                                      <div className="min-w-0 flex-1">
                                        <p className="truncate text-sm font-semibold text-[#082B63]">
                                          {member.fullName}
                                        </p>
                                        <p className="truncate text-xs text-[#1F2937]/58">
                                          {member.title}
                                        </p>
                                      </div>
                                    </>
                                  ) : (
                                    <Link
                                      href={`/users/${member.username}`}
                                      className="flex min-w-0 flex-1 items-center gap-3 hover:opacity-90"
                                    >
                                      <UserAvatar
                                        name={member.fullName}
                                        imageUrl={member.profileImageUrl}
                                        size="md"
                                        className="h-10 w-10"
                                        fallbackClassName="text-xs font-bold"
                                      />
                                      <div className="min-w-0 flex-1">
                                        <p className="truncate text-sm font-semibold text-[#082B63] hover:text-[#0B3F8C]">
                                          {member.fullName}
                                        </p>
                                        <p className="truncate text-xs text-[#1F2937]/58">
                                          {member.title}
                                        </p>
                                      </div>
                                    </Link>
                                  )}
                                  {member.id === currentUser.id ? (
                                    <span className="rounded-full border border-[#D7E6FB] bg-[#EAF2FF] px-2.5 py-1 text-[10px] font-semibold text-[#0B3F8C]">
                                      You
                                    </span>
                                  ) : selectedConversation.participantIds.length <= 3 ? (
                                    <span className="rounded-full border border-[#E9EEF5] bg-white px-2.5 py-1 text-[10px] font-medium text-[#5A6B85]">
                                      Keep 3+
                                    </span>
                                  ) : (
                                    <Button
                                      type="button"
                                      variant="outline"
                                      onClick={() => handleRemoveMemberFromGroup(member.id)}
                                      className="h-9 rounded-2xl border-[#F8D5D9] bg-white px-3 text-[#AF2B39] hover:bg-[#FFF5F6]"
                                    >
                                      <UserMinus size={15} />
                                      <span>Remove</span>
                                    </Button>
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>

                          <div className="space-y-3">
                            <p className="text-sm font-semibold text-[#082B63]">Add members</p>
                            <Input
                              value={groupDetailsQuery}
                              onChange={(event) => setGroupDetailsQuery(event.target.value)}
                              placeholder="Search mock users"
                              className="h-11 rounded-2xl border-[#DCE7F5] bg-white"
                            />
                            <div className="space-y-2">
                              {filteredAddableGroupMembers.length > 0 ? (
                                filteredAddableGroupMembers.map((member) => (
                                  <div
                                    key={member.id}
                                    className="flex items-center gap-3 rounded-[22px] border border-[#E7EEF8] bg-[#FBFDFF] px-3 py-3"
                                  >
                                    <Link
                                      href={`/users/${member.username}`}
                                      className="flex min-w-0 flex-1 items-center gap-3 hover:opacity-90"
                                    >
                                      <UserAvatar
                                        name={member.fullName}
                                        imageUrl={member.profileImageUrl}
                                        size="md"
                                        className="h-10 w-10"
                                        fallbackClassName="text-xs font-bold"
                                      />
                                      <div className="min-w-0 flex-1">
                                        <p className="truncate text-sm font-semibold text-[#082B63] hover:text-[#0B3F8C]">
                                          {member.fullName}
                                        </p>
                                        <p className="truncate text-xs text-[#1F2937]/58">
                                          {member.title}
                                        </p>
                                      </div>
                                    </Link>
                                    <Button
                                      type="button"
                                      variant="outline"
                                      onClick={() => handleAddMemberToGroup(member.id)}
                                      className="h-9 rounded-2xl border-[#D7E6FB] bg-white px-3 text-[#0B3F8C] hover:bg-[#EAF2FF]"
                                    >
                                      <UserPlus size={15} />
                                      <span>Add</span>
                                    </Button>
                                  </div>
                                ))
                              ) : (
                                <div className="rounded-[22px] border border-dashed border-[#D7E4F5] bg-[#FBFDFF] px-4 py-4 text-sm leading-6 text-[#1F2937]/58">
                                  No more mock users match this search.
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </aside>
                  ) : null}
                </>
              ) : (
                <div className="flex h-full min-h-0 flex-col items-center justify-center px-6 text-center">
                  <div className="rounded-[30px] border border-[#E3EDF9] bg-[linear-gradient(180deg,#FFFFFF_0%,#F3F8FF_100%)] px-8 py-10 shadow-[0_18px_40px_rgba(8,43,99,0.06)]">
                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-[#EAF2FF] text-[#0B3F8C] shadow-sm">
                      <ChatsCircle size={30} weight="fill" />
                    </div>
                    <h2 className="mt-6 text-2xl font-semibold tracking-[-0.03em] text-[#082B63]">
                      Select a conversation
                    </h2>
                    <p className="mt-2 max-w-md text-sm leading-7 text-[#1F2937]/66">
                      Choose a direct thread or create a mock group chat to continue learning together.
                    </p>
                  </div>
                </div>
              )}
            </section>
          </div>
        </CardContent>
      </Card>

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
