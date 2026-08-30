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
  type MockMessageReaction,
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
  leaveGroupConversation: (
    conversationId: string,
    userId: string,
  ) => MockConversation | null;
  deleteGroupConversation: (
    conversationId: string,
    actorId: string,
  ) => boolean;
  deleteConversation: (
    conversationId: string,
  ) => boolean;
  addSystemMessage: (
    conversationId: string,
    content: string,
  ) => MockChatMessage | null;
  toggleReaction: (
    conversationId: string,
    messageId: string,
    emoji: string,
    userId: string,
  ) => void;
  selectConversation: (conversationId: string, userId: string) => void;
  markConversationRead: (conversationId: string, userId: string) => void;
  getConversationMessages: (conversationId: string) => MockChatMessage[];
  getTotalUnreadCount: (userId: string) => number;
  searchConversations: (query: string, userId: string) => MockConversation[];
  initializeMessages: (currentUser: { id: string } | string) => void;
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
          ownerId: createdBy,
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
      leaveGroupConversation: (conversationId, userId) => {
        let updatedConversation: MockConversation | null = null;

        set((state) => ({
          conversations: state.conversations
            .map((conversation) => {
              if (
                conversation.id !== conversationId ||
                conversation.type !== "group" ||
                !conversation.participantIds.includes(userId)
              ) {
                return conversation;
              }

              const participantIds = conversation.participantIds.filter(
                (participantId) => participantId !== userId,
              );
              const unreadByUserId = Object.fromEntries(
                Object.entries(conversation.unreadByUserId).filter(
                  ([participantId]) => participantId !== userId,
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
      deleteGroupConversation: (conversationId) => {
        set((state) => ({
          conversations: state.conversations.filter(
            (conversation) => conversation.id !== conversationId,
          ),
          messagesByConversation: Object.fromEntries(
            Object.entries(state.messagesByConversation).filter(
              ([id]) => id !== conversationId,
            ),
          ),
        }));
        return true;
      },
      deleteConversation: (conversationId) => {
        set((state) => ({
          conversations: state.conversations.filter(
            (conversation) => conversation.id !== conversationId,
          ),
          messagesByConversation: Object.fromEntries(
            Object.entries(state.messagesByConversation).filter(
              ([id]) => id !== conversationId,
            ),
          ),
          selectedConversationByUserId: Object.fromEntries(
            Object.entries(state.selectedConversationByUserId).map(([userId, id]) => [
              userId,
              id === conversationId ? null : id,
            ]),
          ),
        }));
        return true;
      },
      addSystemMessage: (conversationId, content) => {
        const timestamp = new Date().toISOString();
        const timestampMs = Date.now();
        const systemMessage: MockChatMessage = {
          id: `sys-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          conversationId,
          senderId: "system",
          body: content,
          content,
          createdAt: timestamp,
          createdAtTimestamp: timestampMs,
          status: "delivered",
          type: "system",
        };

        set((state) => {
          const currentMessages = state.messagesByConversation[conversationId] ?? [];
          return {
            messagesByConversation: {
              ...state.messagesByConversation,
              [conversationId]: [...currentMessages, systemMessage],
            },
            conversations: state.conversations
              .map((conv) => {
                if (conv.id !== conversationId) return conv;
                return {
                  ...conv,
                  lastMessage: content,
                  lastMessageAt: timestamp,
                  lastMessageAtTimestamp: timestampMs,
                  updatedAt: timestamp,
                  updatedAtTimestamp: timestampMs,
                };
              })
              .sort(sortConversations),
          };
        });

        return systemMessage;
      },
      toggleReaction: (conversationId, messageId, emoji, userId) => {
        set((state) => {
          const currentMessages = state.messagesByConversation[conversationId] ?? [];
          const updatedMessages = currentMessages.map((msg) => {
            if (msg.id !== messageId) return msg;

            const existingReactions = msg.reactions ?? [];
            const previousReaction = existingReactions.find((r) => r.userIds.includes(userId));

            let newReactions: MockMessageReaction[];

            if (previousReaction && previousReaction.emoji === emoji) {
              // 1. Toggle off: clicked exact same emoji -> remove reaction
              newReactions = existingReactions
                .map((r) => {
                  if (r.emoji !== emoji) return r;
                  const updatedUserIds = r.userIds.filter((id) => id !== userId);
                  return {
                    ...r,
                    count: updatedUserIds.length,
                    userIds: updatedUserIds,
                  };
                })
                .filter((r) => r.count > 0);
            } else if (previousReaction && previousReaction.emoji !== emoji) {
              // 2. Swap: clicked different emoji -> remove from old emoji, add to new emoji
              const cleanedReactions = existingReactions
                .map((r) => {
                  if (r.emoji !== previousReaction.emoji) return r;
                  const updatedUserIds = r.userIds.filter((id) => id !== userId);
                  return {
                    ...r,
                    count: updatedUserIds.length,
                    userIds: updatedUserIds,
                  };
                })
                .filter((r) => r.count > 0);

              const targetIndex = cleanedReactions.findIndex((r) => r.emoji === emoji);
              if (targetIndex > -1) {
                newReactions = cleanedReactions.map((r, idx) =>
                  idx === targetIndex
                    ? { ...r, count: r.count + 1, userIds: [...r.userIds, userId] }
                    : r,
                );
              } else {
                newReactions = [
                  ...cleanedReactions,
                  { emoji, count: 1, userIds: [userId] },
                ];
              }
            } else {
              // 3. Add: user had not reacted to this message yet
              const targetIndex = existingReactions.findIndex((r) => r.emoji === emoji);
              if (targetIndex > -1) {
                newReactions = existingReactions.map((r, idx) =>
                  idx === targetIndex
                    ? { ...r, count: r.count + 1, userIds: [...r.userIds, userId] }
                    : r,
                );
              } else {
                newReactions = [
                  ...existingReactions,
                  { emoji, count: 1, userIds: [userId] },
                ];
              }
            }

            return {
              ...msg,
              reactions: newReactions,
            };
          });

          return {
            messagesByConversation: {
              ...state.messagesByConversation,
              [conversationId]: updatedMessages,
            },
          };
        });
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
          .filter((conversation) => {
            if (!conversation.participantIds.includes(userId)) {
              return false;
            }
            if (conversation.type === "direct") {
              const otherParticipant = conversation.participantIds.find((id) => id !== userId);
              if (!otherParticipant) {
                return false;
              }
            }
            return true;
          })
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
      initializeMessages: (currentUser) => {
        const userId = typeof currentUser === "string" ? currentUser : currentUser?.id;
        set((state) => {
          let conversations =
            state.conversations && state.conversations.length > 0
              ? state.conversations
              : cloneMockConversations();

          if (userId && !conversations.some((c) => c.participantIds.includes(userId))) {
            conversations = conversations.map((c) => {
              if (c.participantIds.includes("student-1") || c.participantIds.includes("user-1")) {
                return {
                  ...c,
                  participantIds: Array.from(new Set([...c.participantIds, userId])),
                };
              }
              return c;
            });
          }

          const defaultSelectedId =
            (userId && state.selectedConversationByUserId[userId]) ||
            conversations.find((c) => (userId ? c.participantIds.includes(userId) : true))?.id ||
            conversations[0]?.id ||
            null;

          return {
            conversations,
            selectedConversationByUserId:
              userId && defaultSelectedId
                ? {
                    ...state.selectedConversationByUserId,
                    [userId]: defaultSelectedId,
                  }
                : state.selectedConversationByUserId,
          };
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
