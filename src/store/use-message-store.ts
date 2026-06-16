"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import {
  buildConversationSearchText,
  cloneMockConversations,
  cloneMockMessagesByConversation,
  getConversationPreviewFromMessage,
  type MockChatMessage,
  type MockConversation,
  type MockMessageAttachment,
  type MockMessageType,
} from "@/data/mock-messages";

export const MESSAGE_STORE_KEY = "cortex_messages_store";

type MessageStore = {
  conversations: MockConversation[];
  messagesByConversation: Record<string, MockChatMessage[]>;
  selectedConversationByUserId: Record<string, string | null>;
  hasHydrated: boolean;
  setHasHydrated: (value: boolean) => void;
  sendMessage: (
    conversationId: string,
    input: {
      body: string;
      attachments?: MockMessageAttachment[];
    },
    senderId: string,
  ) => MockChatMessage | null;
  createGroupConversation: (input: {
    title: string;
    description?: string;
    topic?: string;
    memberIds: string[];
    createdBy: string;
    avatarUrl?: string;
  }) => MockConversation | null;
  ensureDirectConversation: (
    userId: string,
    otherUserId: string,
  ) => MockConversation | null;
  updateGroupConversation: (
    conversationId: string,
    input: {
      title?: string;
      description?: string;
      topic?: string;
      avatarUrl?: string;
    },
    actorId: string,
  ) => MockConversation | null;
  addGroupMembers: (
    conversationId: string,
    memberIds: string[],
    actorId: string,
  ) => MockConversation | null;
  removeGroupMember: (
    conversationId: string,
    memberId: string,
    actorId: string,
  ) => MockConversation | null;
  selectConversation: (conversationId: string, userId: string) => void;
  markConversationRead: (conversationId: string, userId: string) => void;
  getConversationMessages: (conversationId: string) => MockChatMessage[];
  getTotalUnreadCount: (userId: string) => number;
  searchConversations: (query: string, userId: string) => MockConversation[];
  resetMessages: () => void;
};

function getSeedState() {
  return {
    conversations: cloneMockConversations(),
    messagesByConversation: cloneMockMessagesByConversation(),
    selectedConversationByUserId: {},
  };
}

function sortConversations(left: MockConversation, right: MockConversation) {
  if (Boolean(left.isPinned) !== Boolean(right.isPinned)) {
    return left.isPinned ? -1 : 1;
  }

  return right.lastMessageAtTimestamp - left.lastMessageAtTimestamp;
}

function sortMessages(left: MockChatMessage, right: MockChatMessage) {
  return left.createdAtTimestamp - right.createdAtTimestamp;
}

function buildUpdatedConversationMetadata(
  conversation: MockConversation,
  input?: {
    title?: string;
    description?: string;
    topic?: string;
    avatarUrl?: string;
  },
) {
  return {
    title: input?.title ?? conversation.title,
    description: input?.description ?? conversation.description,
    topic: input?.topic ?? conversation.topic,
    avatarUrl: input?.avatarUrl ?? conversation.avatarUrl,
  };
}

function updateConversationReadState(
  conversation: MockConversation,
  userId: string,
  unreadCount: number,
) {
  return {
    ...conversation,
    unreadByUserId: {
      ...conversation.unreadByUserId,
      [userId]: unreadCount,
    },
  };
}

function sanitizePersistedAttachments(
  attachments: MockMessageAttachment[] | undefined,
) {
  if (!attachments || attachments.length === 0) {
    return undefined;
  }

  return attachments.map((attachment) => ({
    ...attachment,
    previewUrl: attachment.kind === "image" ? attachment.dataUrl || attachment.previewUrl : undefined,
    dataUrl: attachment.kind === "image" ? attachment.dataUrl : undefined,
  }));
}

function sanitizePersistedMessagesByConversation(
  messagesByConversation: Record<string, MockChatMessage[]>,
) {
  return Object.fromEntries(
    Object.entries(messagesByConversation).map(([conversationId, messages]) => [
      conversationId,
      messages.map((message) => ({
        ...message,
        attachments: sanitizePersistedAttachments(message.attachments),
      })),
    ]),
  ) as Record<string, MockChatMessage[]>;
}

function getMessageType(body: string, attachments: MockMessageAttachment[] | undefined): MockMessageType {
  const hasBody = body.trim().length > 0;
  const hasAttachments = Boolean(attachments && attachments.length > 0);

  if (hasBody && hasAttachments) {
    return "mixed";
  }

  if (hasAttachments) {
    const hasVoiceOnly =
      attachments?.length === 1 && attachments[0]?.kind === "voice";

    return hasVoiceOnly ? "voice" : "attachment";
  }

  return "text";
}

export const useMessageStore = create<MessageStore>()(
  persist(
    (set, get) => ({
      ...getSeedState(),
      hasHydrated: false,
      setHasHydrated: (value) => set({ hasHydrated: value }),
      sendMessage: (conversationId, input, senderId) => {
        const trimmed = input.body.trim();
        const attachments = input.attachments?.map((attachment) => ({ ...attachment }));

        if (!trimmed && (!attachments || attachments.length === 0)) {
          return null;
        }

        const conversation = get().conversations.find((item) => item.id === conversationId);

        if (!conversation || !conversation.participantIds.includes(senderId)) {
          return null;
        }

        const now = new Date();
        const timestamp = now.getTime();
        const nextMessage: MockChatMessage = {
          id: `message-${conversationId}-${timestamp.toString(36)}`,
          conversationId,
          senderId,
          body: trimmed,
          createdAt: now.toISOString(),
          createdAtTimestamp: timestamp,
          status: "sent",
          type: getMessageType(trimmed, attachments),
          attachments,
        };

        const lastMessagePreview = getConversationPreviewFromMessage({
          body: trimmed,
          attachments,
        });

        set((state) => ({
          messagesByConversation: {
            ...state.messagesByConversation,
            [conversationId]: [
              ...(state.messagesByConversation[conversationId] ?? []),
              nextMessage,
            ].sort(sortMessages),
          },
          conversations: state.conversations
            .map((item) => {
              if (item.id !== conversationId) {
                return item;
              }

              const nextUnreadByUserId = { ...item.unreadByUserId };

              item.participantIds.forEach((participantId) => {
                if (participantId === senderId) {
                  nextUnreadByUserId[participantId] = 0;
                  return;
                }

                nextUnreadByUserId[participantId] =
                  (nextUnreadByUserId[participantId] ?? 0) + 1;
              });

              return {
                ...item,
                lastMessage: lastMessagePreview,
                lastMessageAt: nextMessage.createdAt,
                lastMessageAtTimestamp: timestamp,
                unreadByUserId: nextUnreadByUserId,
              };
            })
            .sort(sortConversations),
          selectedConversationByUserId: {
            ...state.selectedConversationByUserId,
            [senderId]: conversationId,
          },
        }));

        return nextMessage;
      },
      createGroupConversation: ({ title, description, topic, memberIds, createdBy, avatarUrl }) => {
        const trimmedTitle = title.trim();
        const trimmedDescription = description?.trim() || undefined;
        const trimmedTopic = topic?.trim() || undefined;
        const uniqueMemberIds = Array.from(new Set(memberIds)).filter(Boolean);
        const participantIds = Array.from(new Set([createdBy, ...uniqueMemberIds]));

        if (!trimmedTitle || participantIds.length < 3) {
          return null;
        }

        const now = new Date();
        const timestamp = now.getTime();
        const conversationId = `group-${timestamp.toString(36)}`;

        const nextConversation: MockConversation = {
          id: conversationId,
          type: "group",
          participantIds,
          title: trimmedTitle,
          description: trimmedDescription,
          topic: trimmedTopic,
          avatarUrl: avatarUrl?.trim() || undefined,
          createdBy,
          createdAt: now.toISOString(),
          createdAtTimestamp: timestamp,
          updatedAt: now.toISOString(),
          updatedAtTimestamp: timestamp,
          lastMessage: "",
          lastMessageAt: now.toISOString(),
          lastMessageAtTimestamp: timestamp,
          unreadByUserId: Object.fromEntries(
            participantIds.map((participantId) => [participantId, 0]),
          ),
          searchText: buildConversationSearchText(participantIds, trimmedTopic, [
            trimmedTitle,
            trimmedDescription,
            "group chat",
          ]),
        };

        set((state) => ({
          conversations: [nextConversation, ...state.conversations].sort(sortConversations),
          messagesByConversation: {
            ...state.messagesByConversation,
            [conversationId]: [],
          },
          selectedConversationByUserId: {
            ...state.selectedConversationByUserId,
            [createdBy]: conversationId,
          },
        }));

        return nextConversation;
      },
      ensureDirectConversation: (userId, otherUserId) => {
        if (!userId || !otherUserId || userId === otherUserId) {
          return null;
        }

        const existingConversation = get().conversations.find(
          (conversation) =>
            conversation.type === "direct" &&
            conversation.participantIds.length === 2 &&
            conversation.participantIds.includes(userId) &&
            conversation.participantIds.includes(otherUserId),
        );

        if (existingConversation) {
          set((state) => ({
            selectedConversationByUserId: {
              ...state.selectedConversationByUserId,
              [userId]: existingConversation.id,
            },
            conversations: state.conversations.map((conversation) =>
              conversation.id === existingConversation.id
                ? updateConversationReadState(conversation, userId, 0)
                : conversation,
            ),
          }));

          return existingConversation;
        }

        const now = new Date();
        const timestamp = now.getTime();
        const conversationId = `direct-${[userId, otherUserId].sort().join("-")}`;

        const nextConversation: MockConversation = {
          id: conversationId,
          type: "direct",
          participantIds: [userId, otherUserId],
          topic: "New conversation",
          lastMessage: "",
          lastMessageAt: now.toISOString(),
          lastMessageAtTimestamp: timestamp,
          unreadByUserId: {
            [userId]: 0,
            [otherUserId]: 0,
          },
          createdAt: now.toISOString(),
          createdAtTimestamp: timestamp,
          searchText: buildConversationSearchText([userId, otherUserId], "direct conversation", [
            "new conversation",
          ]),
        };

        set((state) => ({
          conversations: [nextConversation, ...state.conversations].sort(sortConversations),
          messagesByConversation: {
            ...state.messagesByConversation,
            [conversationId]: state.messagesByConversation[conversationId] ?? [],
          },
          selectedConversationByUserId: {
            ...state.selectedConversationByUserId,
            [userId]: conversationId,
          },
        }));

        return nextConversation;
      },
      updateGroupConversation: (conversationId, input, actorId) => {
        let updatedConversation: MockConversation | null = null;

        set((state) => ({
          conversations: state.conversations
            .map((conversation) => {
              if (
                conversation.id !== conversationId ||
                conversation.type !== "group" ||
                !conversation.participantIds.includes(actorId)
              ) {
                return conversation;
              }

              const nextMetadata = buildUpdatedConversationMetadata(conversation, input);
              updatedConversation = {
                ...conversation,
                ...nextMetadata,
                updatedAt: new Date().toISOString(),
                updatedAtTimestamp: Date.now(),
                searchText: buildConversationSearchText(
                  conversation.participantIds,
                  nextMetadata.topic,
                  [nextMetadata.title, nextMetadata.description, "group chat"],
                ),
              };

              return updatedConversation;
            })
            .sort(sortConversations),
        }));

        return updatedConversation;
      },
      addGroupMembers: (conversationId, memberIds, actorId) => {
        const uniqueMemberIds = Array.from(new Set(memberIds)).filter(Boolean);

        if (uniqueMemberIds.length === 0) {
          return null;
        }

        let updatedConversation: MockConversation | null = null;

        set((state) => ({
          conversations: state.conversations
            .map((conversation) => {
              if (
                conversation.id !== conversationId ||
                conversation.type !== "group" ||
                !conversation.participantIds.includes(actorId)
              ) {
                return conversation;
              }

              const participantIds = Array.from(
                new Set([...conversation.participantIds, ...uniqueMemberIds]),
              );

              if (participantIds.length === conversation.participantIds.length) {
                updatedConversation = conversation;
                return conversation;
              }

              const unreadByUserId = { ...conversation.unreadByUserId };

              participantIds.forEach((participantId) => {
                if (!(participantId in unreadByUserId)) {
                  unreadByUserId[participantId] = 0;
                }
              });

              updatedConversation = {
                ...conversation,
                participantIds,
                unreadByUserId,
                updatedAt: new Date().toISOString(),
                updatedAtTimestamp: Date.now(),
                searchText: buildConversationSearchText(participantIds, conversation.topic, [
                  conversation.title,
                  conversation.description,
                  "group chat",
                ]),
              };

              return updatedConversation;
            })
            .sort(sortConversations),
        }));

        return updatedConversation;
      },
      removeGroupMember: (conversationId, memberId, actorId) => {
        let updatedConversation: MockConversation | null = null;

        set((state) => ({
          conversations: state.conversations
            .map((conversation) => {
              if (
                conversation.id !== conversationId ||
                conversation.type !== "group" ||
                !conversation.participantIds.includes(actorId)
              ) {
                return conversation;
              }

              if (
                memberId === actorId ||
                !conversation.participantIds.includes(memberId) ||
                conversation.participantIds.length <= 3
              ) {
                updatedConversation = conversation;
                return conversation;
              }

              const participantIds = conversation.participantIds.filter(
                (participantId) => participantId !== memberId,
              );
              const unreadByUserId = Object.fromEntries(
                Object.entries(conversation.unreadByUserId).filter(
                  ([participantId]) => participantId !== memberId,
                ),
              );

              updatedConversation = {
                ...conversation,
                participantIds,
                unreadByUserId,
                updatedAt: new Date().toISOString(),
                updatedAtTimestamp: Date.now(),
                searchText: buildConversationSearchText(participantIds, conversation.topic, [
                  conversation.title,
                  conversation.description,
                  "group chat",
                ]),
              };

              return updatedConversation;
            })
            .sort(sortConversations),
        }));

        return updatedConversation;
      },
      selectConversation: (conversationId, userId) => {
        set((state) => ({
          selectedConversationByUserId: {
            ...state.selectedConversationByUserId,
            [userId]: conversationId,
          },
          conversations: state.conversations.map((conversation) =>
            conversation.id === conversationId
              ? updateConversationReadState(conversation, userId, 0)
              : conversation,
          ),
        }));
      },
      markConversationRead: (conversationId, userId) => {
        set((state) => ({
          conversations: state.conversations.map((conversation) =>
            conversation.id === conversationId
              ? updateConversationReadState(conversation, userId, 0)
              : conversation,
          ),
        }));
      },
      getConversationMessages: (conversationId) =>
        [...(get().messagesByConversation[conversationId] ?? [])].sort(sortMessages),
      getTotalUnreadCount: (userId) =>
        get().conversations.reduce(
          (total, conversation) => total + (conversation.unreadByUserId[userId] ?? 0),
          0,
        ),
      searchConversations: (query, userId) => {
        const normalizedQuery = query.trim().toLowerCase();
        const scopedConversations = get().conversations
          .filter((conversation) => conversation.participantIds.includes(userId))
          .sort(sortConversations);

        if (!normalizedQuery) {
          return scopedConversations;
        }

        return scopedConversations.filter((conversation) => {
          const preview = conversation.lastMessage || "No messages yet";

          return [conversation.searchText, preview.toLowerCase()]
            .join(" ")
            .includes(normalizedQuery);
        });
      },
      resetMessages: () => set(getSeedState()),
    }),
    {
      name: MESSAGE_STORE_KEY,
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      partialize: (state) => ({
        conversations: state.conversations,
        messagesByConversation: sanitizePersistedMessagesByConversation(
          state.messagesByConversation,
        ),
        selectedConversationByUserId: state.selectedConversationByUserId,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    },
  ),
);
