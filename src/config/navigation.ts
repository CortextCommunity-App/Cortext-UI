import type { Icon } from "@phosphor-icons/react";
import {
  CalendarBlank,
  ChatCircleDots,
  ChatsCircle,
  SquaresFour,
  Trophy,
  UserGear,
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
      { label: "Events & Hackathons", href: "/events", icon: CalendarBlank },
    ],
  },
];

export const adminNavigation: NavigationSection[] = [
  {
    title: "Admin",
    items: [
      { label: "Dashboard", href: "/admin", icon: SquaresFour },
      { label: "Questions Feed", href: "/questions", icon: ChatsCircle },
      { label: "Messages", href: "/messages", icon: ChatCircleDots },
      { label: "User Management", href: "/admin/users", icon: UserGear },
      {
        label: "Events & Hackathons",
        href: "/events",
        icon: CalendarBlank,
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
