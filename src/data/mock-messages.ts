import { getMockUserById } from "@/lib/mock-users";

export type MockConversationType = "direct" | "group";
export type MockMessageStatus = "sent" | "delivered" | "read";
export type MockMessageAttachmentKind = "image" | "file" | "video" | "voice";
export type MockMessageType = "text" | "attachment" | "mixed" | "voice" | "system";

export type MockMessageAttachment = {
  id: string;
  kind: MockMessageAttachmentKind;
  name: string;
  size?: number;
  mimeType?: string;
  previewUrl?: string;
  dataUrl?: string;
  duration?: number;
};

export type MockMessageReaction = {
  emoji: string;
  count: number;
  userIds: string[];
};

export type MockConversation = {
  id: string;
  type: MockConversationType;
  participantIds: string[];
  title?: string;
  description?: string;
  topic?: string;
  avatarUrl?: string;
  createdBy?: string;
  ownerId?: string;
  updatedAt?: string;
  updatedAtTimestamp?: number;
  lastMessage: string;
  lastMessageAt: string;
  lastMessageAtTimestamp: number;
  unreadByUserId: Record<string, number>;
  isPinned?: boolean;
  createdAt: string;
  createdAtTimestamp: number;
  searchText: string;
};

export type MockChatMessage = {
  id: string;
  conversationId: string;
  senderId: string;
  body: string;
  content?: string;
  createdAt: string;
  createdAtTimestamp: number;
  status: MockMessageStatus;
  type?: MockMessageType;
  attachments?: MockMessageAttachment[];
  reactions?: MockMessageReaction[];
};

function buildTimestamp(value: string) {
  return new Date(value).getTime();
}

export function buildConversationSearchText(
  participantIds: string[],
  topic?: string,
  extra?: Array<string | undefined>,
) {
  const participantText = participantIds
    .map((id) => {
      const user = getMockUserById(id);
      return [user?.fullName, user?.title, user?.role].filter(Boolean).join(" ");
    })
    .join(" ");

  return [participantText, topic, ...(extra ?? [])]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
}

export function getAttachmentSummaryLabel(
  attachments: MockMessageAttachment[] | undefined,
) {
  if (!attachments || attachments.length === 0) {
    return "";
  }

  if (attachments.length > 1) {
    return "Sent attachments";
  }

  const [attachment] = attachments;

  if (attachment.kind === "image") {
    return "Sent an image";
  }

  if (attachment.kind === "video") {
    return "Sent a video";
  }

  if (attachment.kind === "voice") {
    return "Sent a voice note";
  }

  return "Sent a file";
}

export function getConversationPreviewFromMessage(input: {
  body: string;
  attachments?: MockMessageAttachment[];
}) {
  const trimmedBody = input.body.trim();

  if (trimmedBody) {
    return trimmedBody;
  }

  return getAttachmentSummaryLabel(input.attachments);
}

function createConversation(
  input: Omit<
    MockConversation,
    "lastMessageAtTimestamp" | "createdAtTimestamp" | "updatedAtTimestamp" | "searchText"
  > & {
    extraSearch?: string[];
  },
): MockConversation {
  return {
    ...input,
    lastMessageAtTimestamp: buildTimestamp(input.lastMessageAt),
    createdAtTimestamp: buildTimestamp(input.createdAt),
    updatedAtTimestamp: input.updatedAt ? buildTimestamp(input.updatedAt) : undefined,
    searchText: buildConversationSearchText(input.participantIds, input.topic, [
      input.title,
      input.description,
      ...(input.extraSearch ?? []),
    ]),
  };
}

function createMessage(input: Omit<MockChatMessage, "createdAtTimestamp">): MockChatMessage {
  return {
    ...input,
    attachments: input.attachments?.map((attachment) => ({ ...attachment })),
    reactions: input.reactions?.map((r) => ({ ...r, userIds: [...r.userIds] })),
    createdAtTimestamp: buildTimestamp(input.createdAt),
  };
}

export const mockMessageConversations: MockConversation[] = [
  createConversation({
    id: "direct-web-guidance",
    type: "direct",
    participantIds: ["student-1", "instructor-1"],
    topic: "Next.js Component Review",
    lastMessage: "I left notes on your component hierarchy. Start with the page shell first.",
    lastMessageAt: "2026-06-06T10:45:00.000Z",
    unreadByUserId: {
      "student-1": 1,
      "instructor-1": 0,
    },
    isPinned: true,
    createdAt: "2026-06-01T02:00:00.000Z",
    extraSearch: ["web development review sidebar layout"],
  }),
  createConversation({
    id: "direct-backend-review",
    type: "direct",
    participantIds: ["student-1", "instructor-2"],
    topic: "Spring Boot JWT Flow",
    lastMessage: "Your sequence diagram is good. Add where the refresh token lives.",
    lastMessageAt: "2026-06-06T06:20:00.000Z",
    unreadByUserId: {
      "student-1": 0,
      "instructor-2": 1,
    },
    createdAt: "2026-06-02T03:30:00.000Z",
    extraSearch: ["spring boot jwt auth api"],
  }),
  createConversation({
    id: "direct-database-lab",
    type: "direct",
    participantIds: ["student-1", "instructor-3"],
    topic: "Normalization Lab",
    lastMessage: "When you redraw the tables, list the primary keys explicitly.",
    lastMessageAt: "2026-06-05T08:10:00.000Z",
    unreadByUserId: {
      "student-1": 0,
      "instructor-3": 0,
    },
    createdAt: "2026-06-03T01:10:00.000Z",
    extraSearch: ["database normalization sql"],
  }),
  createConversation({
    id: "direct-community-checkin",
    type: "direct",
    participantIds: ["student-1", "admin-1"],
    topic: "Hackathon Registration",
    lastMessage: "You are confirmed for the community hackathon check-in window.",
    lastMessageAt: "2026-06-06T11:30:00.000Z",
    unreadByUserId: {
      "student-1": 2,
      "admin-1": 0,
    },
    isPinned: true,
    createdAt: "2026-06-04T04:00:00.000Z",
    extraSearch: ["community admin event registration"],
  }),
  createConversation({
    id: "direct-study-buddy",
    type: "direct",
    participantIds: ["student-1", "student-2"],
    topic: "Frontend Practice",
    lastMessage: "I can pair on the navbar spacing after class if you want.",
    lastMessageAt: "2026-06-06T04:45:00.000Z",
    unreadByUserId: {
      "student-1": 0,
      "student-2": 1,
    },
    createdAt: "2026-06-02T07:00:00.000Z",
    extraSearch: ["classmate pair programming"],
  }),
  createConversation({
    id: "direct-design-feedback",
    type: "direct",
    participantIds: ["student-1", "student-6"],
    topic: "UI Feedback",
    lastMessage: "",
    lastMessageAt: "2026-06-05T02:00:00.000Z",
    unreadByUserId: {
      "student-1": 0,
      "student-6": 0,
    },
    createdAt: "2026-06-05T02:00:00.000Z",
    extraSearch: ["design ui feedback empty conversation"],
  }),
  createConversation({
    id: "direct-office-hours",
    type: "direct",
    participantIds: ["instructor-1", "student-4"],
    topic: "React Office Hours",
    lastMessage: "Thanks, I will rewrite the props shape and send it back tonight.",
    lastMessageAt: "2026-06-06T09:15:00.000Z",
    unreadByUserId: {
      "instructor-1": 1,
      "student-4": 0,
    },
    createdAt: "2026-06-03T08:00:00.000Z",
    extraSearch: ["react office hours student coaching"],
  }),
  createConversation({
    id: "direct-admin-dara",
    type: "direct",
    participantIds: ["admin-1", "instructor-1"],
    topic: "Community Office Hours",
    lastMessage: "Please pin your office-hours slot before tomorrow morning.",
    lastMessageAt: "2026-06-06T07:50:00.000Z",
    unreadByUserId: {
      "admin-1": 0,
      "instructor-1": 1,
    },
    createdAt: "2026-06-03T05:00:00.000Z",
    extraSearch: ["office hours admin announcement"],
  }),
  createConversation({
    id: "direct-api-project",
    type: "direct",
    participantIds: ["instructor-2", "student-4"],
    topic: "Backend Project Review",
    lastMessage: "Your service layer split is much cleaner now.",
    lastMessageAt: "2026-06-05T11:00:00.000Z",
    unreadByUserId: {
      "instructor-2": 0,
      "student-4": 1,
    },
    createdAt: "2026-06-02T06:15:00.000Z",
    extraSearch: ["backend api project review"],
  }),
  createConversation({
    id: "direct-rina-devops",
    type: "direct",
    participantIds: ["instructor-3", "student-5"],
    topic: "Docker Compose Practice",
    lastMessage: "Try naming the services after their responsibility, not the course module.",
    lastMessageAt: "2026-06-05T06:30:00.000Z",
    unreadByUserId: {
      "instructor-3": 0,
      "student-5": 1,
    },
    createdAt: "2026-06-01T09:20:00.000Z",
    extraSearch: ["docker compose practice devops"],
  }),
  createConversation({
    id: "direct-admin-support",
    type: "direct",
    participantIds: ["admin-1", "student-3"],
    topic: "Account Support",
    lastMessage: "Your profile image is fixed. Refresh once and check again.",
    lastMessageAt: "2026-06-05T03:20:00.000Z",
    unreadByUserId: {
      "admin-1": 1,
      "student-3": 0,
    },
    createdAt: "2026-06-04T01:40:00.000Z",
    extraSearch: ["account support community admin"],
  }),
  createConversation({
    id: "group-frontend-build-circle",
    type: "group",
    participantIds: ["student-1", "student-2", "student-6", "instructor-1"],
    title: "Frontend Build Circle",
    description:
      "A small critique group for landing page polish, spacing, and component structure.",
    topic: "Landing Page Review",
    createdBy: "student-1",
    ownerId: "student-1",
    avatarUrl: "",
    lastMessage:
      "Keep the hero hierarchy strong and let the CTA area breathe before adding one more card.",
    lastMessageAt: "2026-06-06T12:05:00.000Z",
    unreadByUserId: {
      "student-1": 2,
      "student-2": 0,
      "student-6": 1,
      "instructor-1": 0,
    },
    isPinned: true,
    createdAt: "2026-06-04T08:30:00.000Z",
    updatedAt: "2026-06-06T12:05:00.000Z",
    extraSearch: ["group critique ui accessibility layout"],
  }),
  createConversation({
    id: "group-hackathon-squad",
    type: "group",
    participantIds: ["student-1", "student-4", "student-5", "admin-1"],
    title: "Hackathon Squad Alpha",
    description:
      "Shared planning thread for roles, setup checks, and the community hackathon timeline.",
    topic: "Hackathon Planning",
    createdBy: "admin-1",
    ownerId: "admin-1",
    avatarUrl: "",
    lastMessage: "I will bring the Docker setup notes and the ERD draft before check-in.",
    lastMessageAt: "2026-06-06T08:55:00.000Z",
    unreadByUserId: {
      "student-1": 0,
      "student-4": 1,
      "student-5": 0,
      "admin-1": 0,
    },
    createdAt: "2026-06-03T06:45:00.000Z",
    updatedAt: "2026-06-06T08:55:00.000Z",
    extraSearch: ["group hackathon planning roles docker database"],
  }),
];

export const mockMessagesByConversation: Record<string, MockChatMessage[]> = {
  "direct-web-guidance": [
    createMessage({
      id: "msg-web-1",
      conversationId: "direct-web-guidance",
      senderId: "student-1",
      body: "I reorganized the landing page sections. Can you check whether the hero feels too crowded now?",
      createdAt: "2026-06-06T09:40:00.000Z",
      status: "read",
      type: "text",
      reactions: [
        { emoji: "👍", count: 1, userIds: ["instructor-1"] },
      ],
    }),
    createMessage({
      id: "msg-web-2",
      conversationId: "direct-web-guidance",
      senderId: "instructor-1",
      body: "The visual direction is stronger. Reduce one decorative card near the CTA and keep the person image breathing.",
      createdAt: "2026-06-06T10:05:00.000Z",
      status: "read",
      type: "text",
      reactions: [
        { emoji: "❤️", count: 1, userIds: ["student-1"] },
        { emoji: "🙏", count: 1, userIds: ["student-1"] },
      ],
    }),
    createMessage({
      id: "msg-web-3",
      conversationId: "direct-web-guidance",
      senderId: "instructor-1",
      body: "I left notes on your component hierarchy. Start with the page shell first.",
      createdAt: "2026-06-06T10:45:00.000Z",
      status: "delivered",
      type: "text",
    }),
  ],
  "direct-backend-review": [
    createMessage({
      id: "msg-backend-1",
      conversationId: "direct-backend-review",
      senderId: "student-1",
      body: "I mapped the JWT login flow from Next.js to Spring Boot. I am not sure where the refresh token belongs yet.",
      createdAt: "2026-06-06T05:45:00.000Z",
      status: "read",
      type: "text",
    }),
    createMessage({
      id: "msg-backend-2",
      conversationId: "direct-backend-review",
      senderId: "instructor-2",
      body: "Your sequence diagram is good. Add where the refresh token lives.",
      createdAt: "2026-06-06T06:20:00.000Z",
      status: "sent",
      type: "text",
    }),
  ],
  "direct-database-lab": [
    createMessage({
      id: "msg-db-1",
      conversationId: "direct-database-lab",
      senderId: "student-1",
      body: "I normalized the enrollment table into students, courses, and enrollments. Does the foreign-key direction look right?",
      createdAt: "2026-06-05T07:40:00.000Z",
      status: "read",
      type: "text",
    }),
    createMessage({
      id: "msg-db-2",
      conversationId: "direct-database-lab",
      senderId: "instructor-3",
      body: "When you redraw the tables, list the primary keys explicitly.",
      createdAt: "2026-06-05T08:10:00.000Z",
      status: "read",
      type: "text",
    }),
  ],
  "direct-community-checkin": [
    createMessage({
      id: "msg-admin-1",
      conversationId: "direct-community-checkin",
      senderId: "admin-1",
      body: "Welcome to the Cortex hackathon channel. I am using this thread for your direct check-in updates.",
      createdAt: "2026-06-06T10:10:00.000Z",
      status: "read",
      type: "text",
    }),
    createMessage({
      id: "msg-admin-2",
      conversationId: "direct-community-checkin",
      senderId: "admin-1",
      body: "You are confirmed for the community hackathon check-in window.",
      createdAt: "2026-06-06T11:30:00.000Z",
      status: "delivered",
      type: "text",
    }),
  ],
  "direct-study-buddy": [
    createMessage({
      id: "msg-buddy-1",
      conversationId: "direct-study-buddy",
      senderId: "student-2",
      body: "I can pair on the navbar spacing after class if you want.",
      createdAt: "2026-06-06T04:45:00.000Z",
      status: "sent",
      type: "text",
    }),
  ],
  "direct-design-feedback": [],
  "direct-office-hours": [
    createMessage({
      id: "msg-office-1",
      conversationId: "direct-office-hours",
      senderId: "instructor-1",
      body: "Send me the React component after you separate the sidebar item into a reusable child.",
      createdAt: "2026-06-06T08:30:00.000Z",
      status: "read",
      type: "text",
    }),
    createMessage({
      id: "msg-office-2",
      conversationId: "direct-office-hours",
      senderId: "student-4",
      body: "Thanks, I will rewrite the props shape and send it back tonight.",
      createdAt: "2026-06-06T09:15:00.000Z",
      status: "delivered",
      type: "text",
    }),
  ],
  "direct-admin-dara": [
    createMessage({
      id: "msg-admin-dara-1",
      conversationId: "direct-admin-dara",
      senderId: "admin-1",
      body: "Please pin your office-hours slot before tomorrow morning.",
      createdAt: "2026-06-06T07:50:00.000Z",
      status: "delivered",
      type: "text",
    }),
  ],
  "direct-api-project": [
    createMessage({
      id: "msg-api-project-1",
      conversationId: "direct-api-project",
      senderId: "student-4",
      body: "I moved validation logic out of the controller. Can you review the service method next?",
      createdAt: "2026-06-05T10:10:00.000Z",
      status: "read",
      type: "text",
    }),
    createMessage({
      id: "msg-api-project-2",
      conversationId: "direct-api-project",
      senderId: "instructor-2",
      body: "Your service layer split is much cleaner now.",
      createdAt: "2026-06-05T11:00:00.000Z",
      status: "sent",
      type: "text",
    }),
  ],
  "direct-rina-devops": [
    createMessage({
      id: "msg-rina-devops-1",
      conversationId: "direct-rina-devops",
      senderId: "student-5",
      body: "I named my Docker services after the class names. I think that may have been a mistake.",
      createdAt: "2026-06-05T05:55:00.000Z",
      status: "read",
      type: "text",
    }),
    createMessage({
      id: "msg-rina-devops-2",
      conversationId: "direct-rina-devops",
      senderId: "instructor-3",
      body: "Try naming the services after their responsibility, not the course module.",
      createdAt: "2026-06-05T06:30:00.000Z",
      status: "sent",
      type: "text",
    }),
  ],
  "direct-admin-support": [
    createMessage({
      id: "msg-admin-support-1",
      conversationId: "direct-admin-support",
      senderId: "student-3",
      body: "My profile image would not update on the top navbar after I changed it.",
      createdAt: "2026-06-05T02:40:00.000Z",
      status: "read",
      type: "text",
    }),
    createMessage({
      id: "msg-admin-support-2",
      conversationId: "direct-admin-support",
      senderId: "admin-1",
      body: "Your profile image is fixed. Refresh once and check again.",
      createdAt: "2026-06-05T03:20:00.000Z",
      status: "delivered",
      type: "text",
    }),
  ],
  "group-frontend-build-circle": [
    createMessage({
      id: "msg-group-frontend-0",
      conversationId: "group-frontend-build-circle",
      senderId: "student-2",
      body: "Sharing the revised hero mock before I trim the extra floating card.",
      createdAt: "2026-06-06T10:28:00.000Z",
      status: "read",
      type: "mixed",
      attachments: [
        {
          id: "att-group-frontend-0",
          kind: "image",
          name: "hero-review-reference.png",
          mimeType: "image/png",
          previewUrl: "/person_stand-landingpage.png",
        },
      ],
    }),
    createMessage({
      id: "msg-group-frontend-1",
      conversationId: "group-frontend-build-circle",
      senderId: "student-6",
      body: "I tightened the feature card spacing, but the hero still feels one layer too busy on desktop.",
      createdAt: "2026-06-06T10:50:00.000Z",
      status: "read",
      type: "text",
    }),
    createMessage({
      id: "msg-group-frontend-2",
      conversationId: "group-frontend-build-circle",
      senderId: "student-1",
      body: "I can remove the extra floating card near the CTA and keep the person image clearer.",
      createdAt: "2026-06-06T11:10:00.000Z",
      status: "read",
      type: "text",
    }),
    createMessage({
      id: "msg-group-frontend-3",
      conversationId: "group-frontend-build-circle",
      senderId: "instructor-1",
      body: "Keep the hero hierarchy strong and let the CTA area breathe before adding one more card.",
      createdAt: "2026-06-06T12:05:00.000Z",
      status: "delivered",
      type: "text",
    }),
  ],
  "group-hackathon-squad": [
    createMessage({
      id: "msg-group-hackathon-1",
      conversationId: "group-hackathon-squad",
      senderId: "admin-1",
      body: "Use this thread to track your hackathon prep. Please keep one clear owner per task.",
      createdAt: "2026-06-06T07:20:00.000Z",
      status: "read",
      type: "text",
    }),
    createMessage({
      id: "msg-group-hackathon-2",
      conversationId: "group-hackathon-squad",
      senderId: "student-4",
      body: "I will take backend setup and API shape notes for the team.",
      createdAt: "2026-06-06T08:10:00.000Z",
      status: "read",
      type: "text",
    }),
    createMessage({
      id: "msg-group-hackathon-2b",
      conversationId: "group-hackathon-squad",
      senderId: "admin-1",
      body: "",
      createdAt: "2026-06-06T08:32:00.000Z",
      status: "read",
      type: "attachment",
      attachments: [
        {
          id: "att-group-hackathon-2b",
          kind: "file",
          name: "team-checkin-brief.pdf",
          size: 184000,
          mimeType: "application/pdf",
        },
      ],
    }),
    createMessage({
      id: "msg-group-hackathon-3",
      conversationId: "group-hackathon-squad",
      senderId: "student-5",
      body: "I will bring the Docker setup notes and the ERD draft before check-in.",
      createdAt: "2026-06-06T08:55:00.000Z",
      status: "sent",
      type: "text",
    }),
  ],
};

export function cloneMockConversations() {
  return mockMessageConversations.map((conversation) => ({
    ...conversation,
    participantIds: [...conversation.participantIds],
    unreadByUserId: { ...conversation.unreadByUserId },
  }));
}

export function cloneMockMessagesByConversation() {
  return Object.fromEntries(
    Object.entries(mockMessagesByConversation).map(([conversationId, messages]) => [
      conversationId,
      messages.map((message) => ({
        ...message,
        attachments: message.attachments?.map((attachment) => ({ ...attachment })),
      })),
    ]),
  ) as Record<string, MockChatMessage[]>;
}
