export type MockNotificationType =
  | "answer"
  | "accepted_answer"
  | "message"
  | "group_invite"
  | "group_message"
  | "mention"
  | "badge"
  | "admin"
  | "system";

export type MockNotification = {
  id: string;
  userId: string;
  type: MockNotificationType;
  title: string;
  description: string;
  actorId?: string;
  targetUrl?: string;
  read: boolean;
  createdAt: string;
  createdAtTimestamp: number;
  metadata?: {
    questionId?: string;
    conversationId?: string;
    groupId?: string;
    badgeId?: string;
  };
};

function createNotification(
  input: Omit<MockNotification, "createdAtTimestamp">,
): MockNotification {
  return {
    ...input,
    createdAtTimestamp: new Date(input.createdAt).getTime(),
  };
}

export const mockNotifications: MockNotification[] = [
  createNotification({
    id: "notif-student-accepted-answer",
    userId: "student-1",
    type: "accepted_answer",
    title: "Your answer was accepted",
    description:
      "Dara Instructor accepted your explanation on the Next.js state mismatch question.",
    actorId: "instructor-1",
    targetUrl: "/questions/router-vs-switch",
    read: false,
    createdAt: "2026-06-07T07:42:00.000Z",
    metadata: {
      questionId: "router-vs-switch",
    },
  }),
  createNotification({
    id: "notif-student-answer",
    userId: "student-1",
    type: "answer",
    title: "New answer on your question",
    description:
      "Sovan Backend replied with a clearer note about where the refresh token should live.",
    actorId: "instructor-2",
    targetUrl: "/questions/jwt-next-spring",
    read: false,
    createdAt: "2026-06-07T06:15:00.000Z",
    metadata: {
      questionId: "jwt-next-spring",
    },
  }),
  createNotification({
    id: "notif-student-message",
    userId: "student-1",
    type: "message",
    title: "New direct message",
    description:
      "Dara Instructor sent feedback on your landing page component structure.",
    actorId: "instructor-1",
    targetUrl: "/messages",
    read: false,
    createdAt: "2026-06-07T05:48:00.000Z",
    metadata: {
      conversationId: "direct-web-guidance",
    },
  }),
  createNotification({
    id: "notif-student-group-message",
    userId: "student-1",
    type: "group_message",
    title: "Group chat updated",
    description:
      "Frontend Build Circle has a new image reference for the hero review pass.",
    actorId: "student-2",
    targetUrl: "/messages",
    read: true,
    createdAt: "2026-06-06T10:28:00.000Z",
    metadata: {
      conversationId: "group-frontend-build-circle",
      groupId: "group-frontend-build-circle",
    },
  }),
  createNotification({
    id: "notif-student-badge",
    userId: "student-1",
    type: "badge",
    title: "Badge unlocked",
    description: "You earned the Helpful Reply badge after three accepted answers this week.",
    targetUrl: "/profile",
    read: true,
    createdAt: "2026-06-06T03:22:00.000Z",
    metadata: {
      badgeId: "helpful-reply",
    },
  }),
  createNotification({
    id: "notif-student-admin",
    userId: "student-1",
    type: "admin",
    title: "Hackathon check-in reminder",
    description:
      "Admin Manager posted a reminder for the Cortex hackathon check-in window.",
    actorId: "admin-1",
    targetUrl: "/events",
    read: true,
    createdAt: "2026-06-05T11:30:00.000Z",
  }),
  createNotification({
    id: "notif-instructor-mention",
    userId: "instructor-1",
    type: "mention",
    title: "You were mentioned in a group",
    description:
      "Nita Student asked for your feedback in Frontend Build Circle.",
    actorId: "student-2",
    targetUrl: "/messages",
    read: false,
    createdAt: "2026-06-07T07:10:00.000Z",
    metadata: {
      conversationId: "group-frontend-build-circle",
      groupId: "group-frontend-build-circle",
    },
  }),
  createNotification({
    id: "notif-instructor-answer",
    userId: "instructor-1",
    type: "answer",
    title: "Student followed up on your answer",
    description:
      "Pheng Mengheak replied on the React state timing question you answered.",
    actorId: "student-1",
    targetUrl: "/questions/router-vs-switch",
    read: false,
    createdAt: "2026-06-07T05:58:00.000Z",
    metadata: {
      questionId: "router-vs-switch",
    },
  }),
  createNotification({
    id: "notif-admin-system",
    userId: "admin-1",
    type: "system",
    title: "Weekly moderation digest ready",
    description:
      "Your mock weekly moderation summary is ready to review in admin tools.",
    targetUrl: "/admin",
    read: false,
    createdAt: "2026-06-07T04:30:00.000Z",
  }),
];

export function cloneMockNotifications() {
  return mockNotifications.map((notification) => ({
    ...notification,
    metadata: notification.metadata ? { ...notification.metadata } : undefined,
  }));
}
