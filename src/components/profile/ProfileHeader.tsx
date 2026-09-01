"use client";

import Link from "next/link";
import { JetBrains_Mono } from "next/font/google";
import {
  Link2,
  Pencil,
  Share2,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { UserAvatar } from "@/components/users/UserAvatar";
import { cn } from "@/lib/utils";
import type { ProfileUser } from "./types";

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

type ProfileHeaderProps = {
  user: ProfileUser;
  stats?: {
    reputation: number;
    questionsAsked: number;
    answersGiven: number;
    badgesEarned: number;
  };
  onEditProfile?: () => void;
};

export function ProfileHeader({ user, stats, onEditProfile }: ProfileHeaderProps) {
  return (
    <div className="w-full overflow-hidden rounded-2xl sm:rounded-3xl border border-slate-200 bg-white shadow-2xs">
      {/* Task 1: IDE-Style Header Window Frame */}
      <div className="flex h-10 items-center justify-between border-b border-slate-200/80 bg-slate-100/80 px-4">
        {/* 3 Muted Traffic-Light Dots */}
        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-full bg-rose-400/60 border border-rose-300/40" />
          <span className="h-3 w-3 rounded-full bg-amber-400/60 border border-amber-300/40" />
          <span className="h-3 w-3 rounded-full bg-emerald-400/60 border border-emerald-300/40" />
        </div>

        {/* Center File Path in Monospace */}
        <div className={cn("text-xs font-mono text-slate-500 font-medium", jetbrainsMono.className)}>
          ~/cortex/users/profile.ts
        </div>

        {/* Active Environment Status */}
        <div className={cn("hidden sm:flex items-center gap-1.5 text-[11px] font-mono text-slate-400", jetbrainsMono.className)}>
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          <span>active</span>
        </div>
      </div>

      {/* Task 2: CLI-Inspired Profile Header Details */}
      <div className="relative overflow-hidden p-5 sm:p-7 space-y-5 bg-gradient-to-br from-white via-slate-50/40 to-primary/5">
        {/* Subtle Animated Code Pattern Background */}
        <div
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-0 select-none overflow-hidden opacity-[0.03] text-[11px] leading-relaxed tracking-wider font-mono text-slate-900",
            jetbrainsMono.className,
          )}
        >
          <div className="space-y-1 p-4 animate-pulse">
            <div>{"const user = await authenticate({ session: true });"}</div>
            <div>{"import { useQuery, useMutation } from \"@cortex/core\";"}</div>
            <div>{"export default function ProfileWorkspace(props: WorkspaceProps) {"}</div>
            <div>{"  const status = useLiveStatus(); // 01011010 01100101 01110100"}</div>
            <div>{"  return <IDEFrame layout=\"split-pane\" theme=\"light\" />;"}</div>
            <div>{"}"}</div>
            <div>{"// sys.runtime // verified-session // 200 OK"}</div>
          </div>
        </div>

        {/* Subtle Tech Glows */}
        <div className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 rounded-full bg-primary/5 blur-3xl" />
        <div className="pointer-events-none absolute left-1/3 -bottom-10 h-32 w-72 rounded-full bg-[#F58220]/5 blur-2xl" />

        <div className="relative z-10 flex flex-col sm:flex-row items-start gap-5">
          {/* Avatar next to CLI block */}
          <UserAvatar
            name={user.name}
            imageUrl={user.profileImagePath}
            size="lg"
            className="size-20 sm:size-24 rounded-2xl ring-2 ring-slate-200 bg-white shadow-2xs shrink-0"
            fallbackClassName="text-2xl sm:text-3xl font-bold text-[#082B63]"
          />

          <div className="flex-1 min-w-0 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#082B63]">
                  {user.name}
                </h1>
                <Badge className="rounded-full border border-primary/20 bg-primary/10 text-primary px-2.5 py-0.5 text-xs font-semibold shadow-none">
                  {user.role}
                </Badge>
              </div>

              {/* Action buttons */}
              <div className="flex items-center gap-2">
                {onEditProfile ? (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={onEditProfile}
                    className="rounded-xl border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold h-8 px-3 shadow-2xs cursor-pointer"
                  >
                    <Pencil className="mr-1.5 h-3.5 w-3.5" />
                    <span>Edit Profile</span>
                  </Button>
                ) : (
                  <Button
                    asChild
                    variant="outline"
                    size="sm"
                    className="rounded-xl border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold h-8 px-3 shadow-2xs"
                  >
                    <Link href="/settings">
                      <Pencil className="mr-1.5 h-3.5 w-3.5" />
                      <span>Edit Profile</span>
                    </Link>
                  </Button>
                )}
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 rounded-xl text-slate-400 hover:text-slate-700"
                  aria-label="Share Profile"
                >
                  <Share2 className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Terminal-Style CLI Metadata Block */}
            <div
              className={cn(
                "rounded-xl border border-slate-200/80 bg-slate-50/80 px-3.5 py-2 text-xs font-mono text-slate-600 space-y-1 leading-relaxed",
                jetbrainsMono.className,
              )}
            >
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                <span className="text-slate-400 font-semibold">$ user.meta</span>
                <span>
                  user: <span className="text-purple-600 font-medium">{`"${user.name}"`}</span>
                </span>
                <span>
                  role: <span className="text-amber-600 font-medium">{`"${user.role}"`}</span>
                </span>
                <span>
                  username: <span className="text-amber-600 font-medium">{`"@${user.username || "me"}"`}</span>
                </span>
                {user.location && (
                  <span>
                    location: <span className="text-amber-600 font-medium">{`"${user.location}"`}</span>
                  </span>
                )}
                {user.university && (
                  <span>
                    univ: <span className="text-amber-600 font-medium">{`"${user.university}"`}</span>
                  </span>
                )}
                {user.joined && (
                  <span>
                    joined: <span className="text-slate-800 font-medium">{`"${user.joined}"`}</span>
                  </span>
                )}
                {user.socialLinks?.portfolio && (
                  <Link
                    href={user.socialLinks.portfolio}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-primary hover:underline"
                  >
                    <Link2 className="h-3 w-3" />
                    <span>portfolio</span>
                  </Link>
                )}
              </div>
            </div>

            {/* Bio */}
            {user.bio && (
              <p className="text-sm leading-relaxed text-slate-600">
                {user.bio}
              </p>
            )}
          </div>
        </div>

        {/* Task 2: Terminal Status Bar Row (Low-Profile Monospace Strip) */}
        {stats && (
          <div className="border-t border-slate-200/80 pt-4">
            <div
              className={cn(
                "flex flex-wrap items-center gap-2 sm:gap-6 rounded-xl border border-slate-200/80 bg-slate-50/70 px-4 py-2.5 text-xs font-mono text-slate-700",
                jetbrainsMono.className,
              )}
            >
              <div className="flex items-center gap-1.5">
                <span className="text-slate-400 uppercase text-[10px] font-bold">STATUS</span>
                <span className="font-bold text-[#0B3F8C]">{stats.reputation.toLocaleString()}</span>
                <span className="text-slate-500">Reputation</span>
              </div>
              <span className="text-slate-300 hidden sm:inline">|</span>
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-slate-900">{stats.questionsAsked.toLocaleString()}</span>
                <span className="text-slate-500">Questions</span>
              </div>
              <span className="text-slate-300 hidden sm:inline">|</span>
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-slate-900">{stats.answersGiven.toLocaleString()}</span>
                <span className="text-slate-500">Answers</span>
              </div>
              <span className="text-slate-300 hidden sm:inline">|</span>
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-slate-900">{stats.badgesEarned.toLocaleString()}</span>
                <span className="text-slate-500">Badges</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
