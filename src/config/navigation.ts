import type { Icon } from "@phosphor-icons/react";
import {
  CalendarBlank,
  ChartBar,
  ChatCenteredDots,
  ChatCircleDots,
  ChatsCircle,
  ClipboardText,
  Code,
  Folders,
  Megaphone,
  ShieldCheck,
  SquaresFour,
  Star,
  Trophy,
  UserGear,
  VideoCamera,
} from "@phosphor-icons/react";
import type { UserRole } from "@/types/auth";

export type NavigationItem = {
  label: string;
  href: string;
  icon: Icon;
  badge?: string;
};

export type NavigationSection = {
  title: string;
  items: NavigationItem[];
};

export const studentNavigation: NavigationSection[] = [
  {
    title: "General",
    items: [
      { label: "Questions Feed", href: "/questions", icon: ChatsCircle },
      { label: "Messages", href: "/messages", icon: ChatCircleDots, badge: "2" },
      { label: "Leaderboard", href: "/leaderboard", icon: Trophy },
    ],
  },
  {
    title: "Learning",
    items: [
      { label: "Video Lessons", href: "/video-lessons", icon: VideoCamera },
      { label: "Coding Challenges", href: "/coding-challenges", icon: Code },
      { label: "Events & Hackathons", href: "/events", icon: CalendarBlank },
    ],
  },
];

export const instructorNavigation: NavigationSection[] = [
  {
    title: "General",
    items: [
      { label: "Questions Feed", href: "/questions", icon: ChatsCircle },
      { label: "Messages", href: "/messages", icon: ChatCircleDots, badge: "2" },
      { label: "Leaderboard", href: "/leaderboard", icon: Trophy },
    ],
  },
  {
    title: "Learning",
    items: [
      { label: "Video Lessons", href: "/video-lessons", icon: VideoCamera },
      { label: "Coding Challenges", href: "/coding-challenges", icon: Code },
      { label: "Events & Hackathons", href: "/events", icon: CalendarBlank },
    ],
  },
  {
    title: "Instructor Tools",
    items: [
      {
        label: "Question Assignments",
        href: "/instructor/assignments",
        icon: ClipboardText,
      },
      {
        label: "Announcements",
        href: "/instructor/announcements",
        icon: Megaphone,
      },
      { label: "My Ratings", href: "/instructor/ratings", icon: Star },
    ],
  },
];

export const adminNavigation: NavigationSection[] = [
  {
    title: "Admin",
    items: [
      { label: "Dashboard", href: "/admin", icon: SquaresFour },
      { label: "Messages", href: "/messages", icon: ChatCircleDots },
      { label: "User Management", href: "/admin/users", icon: UserGear },
      {
        label: "Category Management",
        href: "/admin/categories",
        icon: Folders,
      },
      { label: "Moderation", href: "/admin/moderation", icon: ShieldCheck },
      { label: "Analytics", href: "/admin/analytics", icon: ChartBar },
      {
        label: "Feedback & Polls",
        href: "/admin/feedback",
        icon: ChatCenteredDots,
      },
      {
        label: "Announcements",
        href: "/admin/announcements",
        icon: Megaphone,
      },
      {
        label: "Video Lessons Management",
        href: "/admin/video-lessons",
        icon: VideoCamera,
      },
      {
        label: "Coding Challenges Management",
        href: "/admin/coding-challenges",
        icon: Code,
      },
    ],
  },
];

export function getNavigationByRole(role: UserRole) {
  switch (role) {
    case "admin":
      return adminNavigation;
    case "instructor":
      return instructorNavigation;
    case "student":
    default:
      return studentNavigation;
  }
}
