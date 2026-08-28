"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CaretDown,
  GearSix,
  List,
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
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { LanguageMenuSub } from "@/components/ui/LanguageSwitcher";
import { Input } from "@/components/ui/input";
import { useTranslation } from "@/store/use-language-store";
import type { UserRole } from "@/types/auth";

type TopNavbarProps = {
  role: UserRole;
  userId?: string;
  userName?: string;
  userImageUrl?: string;
  userTitle?: string;
  onMenuClick?: () => void;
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
  onMenuClick,
}: TopNavbarProps) {
  const pathname = usePathname();
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const { dict } = useTranslation();
  const profileActive = pathname === "/profile";
  const settingsActive = pathname === "/settings";

  return (
    <header className="sticky top-0 z-30 flex min-h-[64px] items-center justify-between gap-3 border-b border-[#E9EEF5] bg-white px-4 sm:px-5 lg:h-[72px] lg:px-8">
      <div className="flex min-w-0 items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="icon"
          aria-label="Open sidebar"
          onClick={onMenuClick}
          className="h-10 w-10 shrink-0 rounded-full border-[#E9EEF5] bg-white text-[#0B3F8C] shadow-none hover:bg-[#E9EEF5]/60 hover:text-[#0B3F8C] lg:hidden"
        >
          <List size={21} weight="bold" />
        </Button>
      </div>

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

      <div className="ml-auto flex min-w-0 items-center gap-1.5 sm:gap-2 lg:gap-3">
        <Button
          type="button"
          variant="outline"
          size="icon"
          aria-label="Search"
          aria-expanded={mobileSearchOpen}
          onClick={() => setMobileSearchOpen((open) => !open)}
          className="h-10 w-10 shrink-0 rounded-full border-[#E9EEF5] bg-white text-[#0B3F8C] shadow-none hover:bg-[#E9EEF5]/60 hover:text-[#0B3F8C] lg:hidden"
        >
          <MagnifyingGlass size={18} />
        </Button>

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
              className="flex min-w-0 cursor-pointer items-center gap-2 rounded-2xl px-1.5 py-2 transition hover:bg-[#E9EEF5]/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B3F8C]/20 sm:gap-3 sm:px-3"
              aria-label="Open user menu"
            >
              <UserAvatar
                name={userName}
                imageUrl={userImageUrl}
                size="lg"
                className="h-10 w-10 shrink-0"
              />
              <div className="hidden min-w-0 max-w-[11rem] text-left sm:block xl:max-w-[15rem]">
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
            sideOffset={8}
            className="w-[min(220px,calc(100vw-1rem))] rounded-2xl border-[#E9EEF5] bg-white p-2 shadow-lg"
          >
            <DropdownMenuItem
              asChild
              className={`rounded-xl px-3 py-2.5 text-[#082B63] focus:bg-[#E9EEF5]/60 focus:text-[#082B63] ${
                profileActive ? "bg-[#E9EEF5]/60 text-[#0B3F8C]" : ""
              }`}
            >
              <Link href="/profile">
                <User size={18} />
                <span>{dict.common.profile}</span>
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
                <span>{dict.common.settings}</span>
              </Link>
            </DropdownMenuItem>

            <DropdownMenuSeparator className="-mx-1 my-1.5 h-px bg-[#E9EEF5]" />

            <LanguageMenuSub />
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {mobileSearchOpen ? (
        <div className="absolute inset-x-0 top-full z-20 border-b border-[#E9EEF5] bg-white px-4 py-3 shadow-sm lg:hidden">
          <div className="relative">
            <MagnifyingGlass
              size={18}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#0B3F8C]"
            />
            <Input
              type="search"
              autoFocus
              placeholder={getSearchPlaceholder(role)}
              className="h-11 rounded-xl border-[#E9EEF5] bg-[#F8FAFC] pl-11 pr-4 shadow-none focus:border-[#0B3F8C] focus:ring-[color:rgb(11_63_140_/_0.12)]"
            />
          </div>
        </div>
      ) : null}
    </header>
  );
}
