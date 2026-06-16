export type MockBadgeRarity = "common" | "rare" | "epic" | "legendary";

export type MockBadgeCategory =
  | "questions"
  | "answers"
  | "accepted"
  | "messages"
  | "groups"
  | "community"
  | "instructor";

export type MockBadge = {
  id: string;
  name: string;
  description: string;
  category: MockBadgeCategory;
  rarity: MockBadgeRarity;
  icon?: string;
  color?: string;
  pointsReward?: number;
};

export const mockBadgeCatalog: MockBadge[] = [
  {
    id: "first-question",
    name: "First Question",
    description: "Asked your first question in Cortex Community.",
    category: "questions",
    rarity: "common",
    icon: "question",
    color: "#0B3F8C",
    pointsReward: 5,
  },
  {
    id: "curious-learner",
    name: "Curious Learner",
    description: "Asked three thoughtful questions and kept the discussion moving.",
    category: "questions",
    rarity: "rare",
    icon: "sparkle",
    color: "#1E73BE",
    pointsReward: 10,
  },
  {
    id: "topic-explorer",
    name: "Topic Explorer",
    description: "Explored questions across multiple learning topics.",
    category: "questions",
    rarity: "rare",
    icon: "compass",
    color: "#6FA8DC",
    pointsReward: 8,
  },
  {
    id: "first-answer",
    name: "First Answer",
    description: "Posted your first answer to help another learner.",
    category: "answers",
    rarity: "common",
    icon: "chat",
    color: "#0B3F8C",
    pointsReward: 5,
  },
  {
    id: "helpful-answer",
    name: "Helpful Answer",
    description: "Contributed several answers across the community.",
    category: "answers",
    rarity: "rare",
    icon: "chat-check",
    color: "#1E73BE",
    pointsReward: 10,
  },
  {
    id: "discussion-helper",
    name: "Discussion Helper",
    description: "Stayed active in conversations and helped discussions progress.",
    category: "answers",
    rarity: "epic",
    icon: "sparkle",
    color: "#F58220",
    pointsReward: 12,
  },
  {
    id: "solution-finder",
    name: "Solution Finder",
    description: "Earned your first accepted answer.",
    category: "accepted",
    rarity: "rare",
    icon: "seal-check",
    color: "#0B3F8C",
    pointsReward: 12,
  },
  {
    id: "trusted-helper",
    name: "Trusted Helper",
    description: "Reached three accepted answers and became a trusted community helper.",
    category: "accepted",
    rarity: "epic",
    icon: "medal",
    color: "#F58220",
    pointsReward: 18,
  },
  {
    id: "accepted-expert",
    name: "Accepted Expert",
    description: "Collected many accepted answers and built a strong reputation.",
    category: "accepted",
    rarity: "legendary",
    icon: "trophy",
    color: "#F5A24A",
    pointsReward: 25,
  },
  {
    id: "community-connector",
    name: "Community Connector",
    description: "Stayed active in messages and helped connect the learning community.",
    category: "messages",
    rarity: "rare",
    icon: "users",
    color: "#1E73BE",
    pointsReward: 10,
  },
  {
    id: "group-starter",
    name: "Group Starter",
    description: "Created your first study group.",
    category: "groups",
    rarity: "rare",
    icon: "users-three",
    color: "#0B3F8C",
    pointsReward: 8,
  },
  {
    id: "study-buddy",
    name: "Study Buddy",
    description: "Stayed active in group discussions and helped teammates collaborate.",
    category: "groups",
    rarity: "epic",
    icon: "handshake",
    color: "#F58220",
    pointsReward: 10,
  },
  {
    id: "verified-instructor",
    name: "Verified Instructor",
    description: "Recognized as a trusted instructor in Cortex Community.",
    category: "instructor",
    rarity: "rare",
    icon: "shield-check",
    color: "#0B3F8C",
    pointsReward: 0,
  },
  {
    id: "mentor-voice",
    name: "Mentor Voice",
    description: "Shared high-quality guidance across student discussions.",
    category: "instructor",
    rarity: "epic",
    icon: "chat-check",
    color: "#1E73BE",
    pointsReward: 0,
  },
  {
    id: "community-guardian",
    name: "Community Guardian",
    description: "Helped keep Cortex Community organized, safe, and useful.",
    category: "community",
    rarity: "epic",
    icon: "shield-check",
    color: "#082B63",
    pointsReward: 0,
  },
];

export function getMockBadgeById(badgeId: string) {
  return mockBadgeCatalog.find((badge) => badge.id === badgeId) ?? null;
}
