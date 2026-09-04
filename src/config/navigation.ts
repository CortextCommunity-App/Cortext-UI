import type { Icon } from "@phosphor-icons/react";
import {
  CalendarBlank,
  ChatCircleDots,
  ChatsCircle,
  SquaresFour,
  Trophy,
} from "@phosphor-icons/react";
import type { UserRole } from "@/types/auth";

import { Brain } from "lucide-react";

export type NavigationSubItem = {
  label: string;
  href: string;
  badge?: string;
};

export type NavigationItem = {
  label: string;
  href: string;
  icon: Icon | any;
  badge?: string;
  children?: NavigationSubItem[];
};

export type NavigationSection = {
  title: string;
  items: NavigationItem[];
};

export const studentNavigation: NavigationSection[] = [
  {
    title: "General",
    items: [
      {
        label: "Questions Feed",
        href: "/questions",
        icon: ChatsCircle,
        children: [
          { label: "All Questions", href: "/questions" },
          { label: "Ask Question", href: "/questions/ask" },
        ],
      },
      { label: "Cortex Copilot", href: "/chat", icon: Brain },
      { label: "Messages", href: "/messages", icon: ChatCircleDots, badge: "2" },
      { label: "Leaderboard", href: "/leaderboard", icon: Trophy },
    ],
  },
  {
    title: "Learning",
    items: [
      {
        label: "Events & Hackathons",
        href: "/events",
        icon: CalendarBlank,
      },
    ],
  },
];

export const instructorNavigation: NavigationSection[] = studentNavigation;

export const adminNavigation: NavigationSection[] = [
  {
    title: "Platform Administration",
    items: [
      { label: "Dashboard", href: "/admin", icon: SquaresFour },
    ],
  },
  {
    title: "Community",
    items: [
      {
        label: "Questions Feed",
        href: "/questions",
        icon: ChatsCircle,
        children: [
          { label: "All Questions", href: "/questions" },
          { label: "Ask Question", href: "/questions/ask" },
        ],
      },
      { label: "Cortex Copilot", href: "/chat", icon: Brain },
      { label: "Messages", href: "/messages", icon: ChatCircleDots },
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
