"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CaretDown,
  GearSix,
  MagnifyingGlass,
  Moon,
  User,
} from "@phosphor-icons/react/dist/ssr";
import { NotificationsDropdown } from "@/components/layout/NotificationsDropdown";
import { UserAvatar } from "@/components/users/UserAvatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import type { UserRole } from "@/types/auth";

type TopNavbarProps = {
  role: UserRole;
  userId?: string;
  userName?: string;
  userImageUrl?: string;
  userTitle?: string;
};

const roleLabels: Record<UserRole, string> = {
  student: "Student",
  instructor: "Instructor",
  admin: "Admin",
};

function getSearchPlaceholder(role: UserRole) {
  if (role === "admin") {
    return "Search users, content, or reports...";
  }

  return "Search questions, topics, or lessons...";
}

export function TopNavbar({
  role,
  userId,
  userName = "Community User",
  userImageUrl,
  userTitle,
}: TopNavbarProps) {
  const pathname = usePathname();
  const profileActive = pathname === "/profile";
  const settingsActive = pathname === "/settings";

  return (
    <header className="sticky top-0 z-30 flex h-[72px] items-center justify-between border-b border-[#E9EEF5] bg-white px-8">
      <div className="relative hidden w-full max-w-[460px] lg:block">
        <MagnifyingGlass
          size={18}
          className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#0B3F8C]"
        />
        <Input
          type="search"
          placeholder={getSearchPlaceholder(role)}
          className="h-11 rounded-xl border-[#E9EEF5] bg-[#F8FAFC] pl-11 pr-4 shadow-none focus:border-[#0B3F8C] focus:ring-[color:rgb(11_63_140_/_0.12)]"
        />
      </div>

      <div className="ml-auto flex items-center gap-3">
        {userId ? <NotificationsDropdown userId={userId} /> : null}

        <Button
          type="button"
          variant="outline"
          size="icon"
          aria-label="Theme"
          className="hidden h-11 w-11 rounded-full border-[#E9EEF5] bg-white text-[#0B3F8C] shadow-none hover:bg-[rgb(233_238_245_/_0.5)] hover:text-[#0B3F8C] md:inline-flex"
        >
          <Moon size={19} weight="regular" />
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="flex cursor-pointer items-center gap-3 rounded-2xl px-3 py-2 transition hover:bg-[#E9EEF5]/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B3F8C]/20"
              aria-label="Open user menu"
            >
              <UserAvatar
                name={userName}
                imageUrl={userImageUrl}
                size="lg"
                className="h-10 w-10"
              />
              <div className="hidden min-w-0 text-left sm:block">
                <p className="truncate text-sm font-semibold text-[#082B63]">{userName}</p>
                <p className="truncate text-xs text-[#1F2937]/58">
                  {roleLabels[role]}
                  {userTitle ? ` - ${userTitle}` : ""}
                </p>
              </div>
              <CaretDown size={16} className="hidden text-[#1F2937]/55 sm:block" />
            </button>
          </DropdownMenuTrigger>

          <DropdownMenuContent
            align="end"
            className="w-[200px] rounded-2xl border-[#E9EEF5] bg-white p-2 shadow-lg"
          >
            <DropdownMenuItem
              asChild
              className={`rounded-xl px-3 py-2.5 text-[#082B63] focus:bg-[#E9EEF5]/60 focus:text-[#082B63] ${
                profileActive ? "bg-[#E9EEF5]/60 text-[#0B3F8C]" : ""
              }`}
            >
              <Link href="/profile">
                <User size={18} />
                <span>Profile</span>
              </Link>
            </DropdownMenuItem>

            <DropdownMenuItem
              asChild
              className={`rounded-xl px-3 py-2.5 text-[#082B63] focus:bg-[#E9EEF5]/60 focus:text-[#082B63] ${
                settingsActive ? "bg-[#E9EEF5]/60 text-[#0B3F8C]" : ""
              }`}
            >
              <Link href="/settings">
                <GearSix size={18} />
                <span>Settings</span>
              </Link>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
