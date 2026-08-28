"use client";

import Link from "next/link";
import { useDeferredValue, useEffect, useMemo, useState } from "react";
import { JetBrains_Mono } from "next/font/google";
import {
  Crown,
  MagnifyingGlass,
  Medal,
  Star,
  Trophy,
} from "@phosphor-icons/react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  buildLeaderboardEntries,
  type LeaderboardMetric,
  type LeaderboardRoleFilter,
  type LeaderboardTimeframe,
} from "@/lib/leaderboard";
import type { MockUser } from "@/lib/mock-users";
import { mockUsers } from "@/lib/mock-users";
import { useReputationStore } from "@/store/use-reputation-store";
import { useTranslation } from "@/providers/TranslationProvider";
import { cn } from "@/lib/utils";

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

type LeaderboardPageProps = {
  currentUser: MockUser;
};

const roleFilterOptions: Array<{ label: string; value: LeaderboardRoleFilter }> = [
  { label: "All", value: "all" },
  { label: "Students", value: "student" },
  { label: "Instructors", value: "instructor" },
];

const metricOptions: Array<{ label: string; value: LeaderboardMetric }> = [
  { label: "Reputation", value: "reputation" },
  { label: "Accepted Answers", value: "acceptedAnswers" },
  { label: "Answers Given", value: "answersGiven" },
  { label: "Questions Asked", value: "questionsAsked" },
  { label: "Badges", value: "badges" },
];

const timeframeOptions: Array<{ label: string; value: LeaderboardTimeframe }> = [
  { label: "All Time", value: "all" },
  { label: "Monthly", value: "monthly" },
  { label: "Weekly", value: "weekly" },
];

function getInitials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function getRoleBadgeClassName(role: MockUser["role"]) {
  if (role === "instructor") {
    return "border-primary/20 bg-primary/10 text-primary";
  }

  if (role === "admin") {
    return "border-amber-500/20 bg-amber-500/10 text-amber-700 dark:text-amber-400";
  }

  return "border-border bg-muted/60 text-muted-foreground";
}

export function LeaderboardPage({ currentUser }: LeaderboardPageProps) {
  const { dict } = useTranslation();
  const [roleFilter, setRoleFilter] = useState<LeaderboardRoleFilter>("all");
  const [metric, setMetric] = useState<LeaderboardMetric>("reputation");
  const [timeframe, setTimeframe] = useState<LeaderboardTimeframe>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const deferredSearchQuery = useDeferredValue(searchQuery);
  const hasHydrated = useReputationStore((state) => state.hasHydrated);
  const userStates = useReputationStore((state) => state.userStates);
  const events = useReputationStore((state) => state.events);

  useEffect(() => {
    useReputationStore.persist.rehydrate();
  }, []);

  const rankingEntries = useMemo(
    () =>
      buildLeaderboardEntries({
        users: mockUsers,
        userStates: hasHydrated ? userStates : undefined,
        events: hasHydrated ? events : undefined,
        roleFilter,
        metric,
        timeframe,
      }),
    [events, hasHydrated, metric, roleFilter, timeframe, userStates],
  );

  const visibleEntries = useMemo(
    () =>
      buildLeaderboardEntries({
        users: mockUsers,
        userStates: hasHydrated ? userStates : undefined,
        events: hasHydrated ? events : undefined,
        roleFilter,
        metric,
        timeframe,
        searchQuery: deferredSearchQuery,
      }),
    [deferredSearchQuery, events, hasHydrated, metric, roleFilter, timeframe, userStates],
  );

  const topThreeEntries = rankingEntries.slice(0, 3);

  return (
    <div className="relative w-full max-w-none space-y-6">
      {/* Task 1: Tech-Inspired Hero Header with subtle binary overlay */}
      <div className="relative overflow-hidden rounded-3xl border border-border/60 bg-gradient-to-br from-background via-slate-50/60 to-primary/5 p-6 sm:p-8">
        {/* Subtle Binary Grid Overlay */}
        <div
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-0 select-none overflow-hidden opacity-[0.035] leading-none text-xs tracking-widest text-foreground font-mono",
            jetbrainsMono.className,
          )}
        >
          {Array.from({ length: 14 }).map((_, i) => (
            <div key={i} className="whitespace-nowrap py-1">
              01000011 01101111 01110010 01110100 01100101 01111000 00100000 01001100 01100101 01100001 01100100 01100101 01110010 01110011 01101000 01101001 01110000
            </div>
          ))}
        </div>

        {/* Subtle Tech Glows */}
        <div className="pointer-events-none absolute -right-12 -top-12 h-64 w-64 rounded-full bg-primary/5 blur-3xl" />
        <div className="pointer-events-none absolute left-1/3 -bottom-10 h-40 w-80 rounded-full bg-[#F58220]/5 blur-2xl" />

        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-xs font-semibold text-[#0B3F8C]">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span
                className={cn(
                  "font-mono text-[11px] uppercase tracking-wider",
                  jetbrainsMono.className,
                )}
              >
                sys.leaderboard // {dict.nav.leaderboard}
              </span>
            </div>
            <h1 className="mt-3 text-2xl sm:text-3xl font-bold tracking-tight text-[#082B63]">
              {dict.nav.leaderboard}
            </h1>
            <p className="mt-1.5 max-w-2xl text-xs sm:text-sm text-muted-foreground leading-relaxed">
              Real-time rankings and contribution metrics across questions, verified solutions, and peer reviews.
            </p>
          </div>

          {/* Minimalist Stat Snapshot */}
          <div className="hidden lg:flex items-center gap-3 rounded-2xl border border-border/60 bg-background/80 backdrop-blur-sm px-4 py-2.5 shadow-2xs">
            <Star size={18} weight="fill" className="text-amber-500" />
            <div className="text-left">
              <p className="text-[11px] font-medium text-muted-foreground">Ranked Contributors</p>
              <p
                className={cn(
                  "font-mono text-sm font-bold text-foreground",
                  jetbrainsMono.className,
                )}
              >
                {visibleEntries.length} Active
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Task 2: Minimalist Top 3 Podium (Clean, borderless flex row) */}
      {topThreeEntries.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {topThreeEntries
            .slice()
            .sort((a, b) => a.rank - b.rank)
            .map((entry) => {
              const href = entry.user.id === currentUser.id ? "/profile" : `/users/${entry.user.username}`;
              const isFirst = entry.rank === 1;
              const isSecond = entry.rank === 2;
              const isThird = entry.rank === 3;
              const isCurrentUser = entry.user.id === currentUser.id;

              return (
                <Link
                  key={entry.user.id}
                  href={href}
                  className={cn(
                    "group relative flex flex-col items-center text-center p-5 rounded-2xl border border-border/50 bg-background/60 hover:bg-background transition-all duration-200 hover:shadow-md hover:border-border",
                    isFirst && "bg-gradient-to-b from-amber-500/[0.04] to-background border-amber-500/20 shadow-xs",
                    isCurrentUser && "ring-2 ring-primary/20",
                  )}
                >
                  {/* Rank Badge */}
                  <div className="absolute top-3.5 right-3.5 flex items-center gap-1">
                    {isFirst && (
                      <span className="flex items-center gap-1 rounded-full bg-amber-500/10 px-2 py-0.5 text-[11px] font-bold text-amber-600 border border-amber-500/20">
                        <Crown size={13} weight="fill" />
                        <span className={jetbrainsMono.className}>#1</span>
                      </span>
                    )}
                    {isSecond && (
                      <span className="flex items-center gap-1 rounded-full bg-slate-200/60 px-2 py-0.5 text-[11px] font-bold text-slate-600 border border-slate-300/50">
                        <Medal size={13} weight="bold" />
                        <span className={jetbrainsMono.className}>#2</span>
                      </span>
                    )}
                    {isThird && (
                      <span className="flex items-center gap-1 rounded-full bg-amber-800/10 px-2 py-0.5 text-[11px] font-bold text-amber-800 border border-amber-800/20">
                        <Trophy size={13} weight="bold" />
                        <span className={jetbrainsMono.className}>#3</span>
                      </span>
                    )}
                  </div>

                  {/* Avatar with rank colored ring */}
                  <div className="relative mt-2">
                    <Avatar
                      className={cn(
                        "size-16 ring-offset-2 ring-offset-background transition-transform group-hover:scale-105",
                        isFirst && "ring-2 ring-amber-400 shadow-sm shadow-amber-400/20",
                        isSecond && "ring-2 ring-slate-300",
                        isThird && "ring-2 ring-amber-700/60",
                      )}
                    >
                      <AvatarImage src={entry.user.profileImageUrl} alt={entry.user.fullName} />
                      <AvatarFallback className="bg-primary/10 font-semibold text-[#082B63]">
                        {getInitials(entry.user.fullName)}
                      </AvatarFallback>
                    </Avatar>
                  </div>

                  {/* User details */}
                  <div className="mt-3.5 space-y-1 w-full">
                    <p className="font-bold text-[#082B63] text-sm sm:text-base truncate group-hover:text-primary transition-colors">
                      {entry.user.fullName}
                    </p>
                    <p className="text-xs text-muted-foreground capitalize">
                      {entry.roleLabel}
                    </p>
                    <div className="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-muted/60 px-3 py-1">
                      <span
                        className={cn(
                          "font-mono font-bold text-xs sm:text-sm",
                          isFirst ? "text-amber-600" : isSecond ? "text-slate-700" : "text-amber-800",
                          jetbrainsMono.className,
                        )}
                      >
                        {entry.reputation.toLocaleString()}
                      </span>
                      <span className="text-[10px] font-medium text-muted-foreground">pts</span>
                    </div>
                  </div>
                </Link>
              );
            })}
        </div>
      )}

      {/* Task 3: Streamlined Filters & Monospace Table */}
      <div className="space-y-4">
        {/* Inline Minimal Filter Bar */}
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between pt-2">
          {/* Role Filter Pills */}
          <div className="flex items-center gap-1.5 bg-muted/50 p-1 rounded-xl w-fit">
            {roleFilterOptions.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => setRoleFilter(option.value)}
                className={cn(
                  "rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors",
                  roleFilter === option.value
                    ? "bg-background text-foreground shadow-2xs font-bold"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {option.label}
              </button>
            ))}
          </div>

          {/* Search, Sort & Timeframe Controls */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            {/* Search input */}
            <div className="relative min-w-[200px] flex-1 sm:flex-initial">
              <MagnifyingGlass
                size={16}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
              />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search contributor..."
                className="h-9 rounded-xl border-border/60 bg-background pl-9 text-xs shadow-none focus:border-primary"
              />
            </div>

            {/* Metric select */}
            <Select value={metric} onValueChange={(val) => setMetric(val as LeaderboardMetric)}>
              <SelectTrigger className="h-9 rounded-xl border-border/60 bg-background text-xs shadow-none w-[150px]">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                {metricOptions.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value} className="text-xs">
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Timeframe select */}
            <Select
              value={timeframe}
              onValueChange={(val) => setTimeframe(val as LeaderboardTimeframe)}
            >
              <SelectTrigger className="h-9 rounded-xl border-border/60 bg-background text-xs shadow-none w-[120px]">
                <SelectValue placeholder="Timeframe" />
              </SelectTrigger>
              <SelectContent>
                {timeframeOptions.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value} className="text-xs">
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Clean, Minimalist Table */}
        {visibleEntries.length > 0 ? (
          <div className="rounded-2xl border border-border/50 bg-background overflow-hidden shadow-2xs">
            <Table>
              <TableHeader className="bg-muted/30">
                <TableRow className="border-border/40 hover:bg-transparent">
                  <TableHead
                    className={cn(
                      "w-16 text-center text-xs font-mono font-semibold uppercase tracking-wider text-muted-foreground",
                      jetbrainsMono.className,
                    )}
                  >
                    #
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Contributor
                  </TableHead>
                  <TableHead
                    className={cn(
                      "text-right text-xs font-mono font-semibold uppercase tracking-wider text-muted-foreground",
                      jetbrainsMono.className,
                    )}
                  >
                    Reputation
                  </TableHead>
                  <TableHead
                    className={cn(
                      "text-right text-xs font-mono font-semibold uppercase tracking-wider text-muted-foreground",
                      jetbrainsMono.className,
                    )}
                  >
                    Answers
                  </TableHead>
                  <TableHead
                    className={cn(
                      "text-right text-xs font-mono font-semibold uppercase tracking-wider text-muted-foreground",
                      jetbrainsMono.className,
                    )}
                  >
                    Accepted
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {visibleEntries.map((entry) => {
                  const isCurrentUser = entry.user.id === currentUser.id;
                  const href = isCurrentUser ? "/profile" : `/users/${entry.user.username}`;
                  const formattedRank =
                    entry.rank < 10 ? `0${entry.rank}` : String(entry.rank);

                  return (
                    <TableRow
                      key={entry.user.id}
                      className={cn(
                        "border-border/40 transition-colors cursor-pointer",
                        isCurrentUser
                          ? "bg-primary/5 hover:bg-primary/10"
                          : "hover:bg-muted/30",
                      )}
                    >
                      {/* Monospace Rank */}
                      <TableCell className="text-center py-3.5">
                        <Link href={href} className="block w-full h-full">
                          <span
                            className={cn(
                              "font-mono text-xs font-bold",
                              entry.rank === 1
                                ? "text-amber-500 font-extrabold"
                                : entry.rank === 2
                                  ? "text-slate-500 font-bold"
                                  : entry.rank === 3
                                    ? "text-amber-700 font-bold"
                                    : "text-muted-foreground",
                              jetbrainsMono.className,
                            )}
                          >
                            #{formattedRank}
                          </span>
                        </Link>
                      </TableCell>

                      {/* Contributor identity */}
                      <TableCell className="py-3.5">
                        <Link href={href} className="flex items-center gap-3 w-full">
                          <Avatar className="size-8 ring-1 ring-border">
                            <AvatarImage src={entry.user.profileImageUrl} alt={entry.user.fullName} />
                            <AvatarFallback className="bg-primary/10 font-semibold text-xs text-[#082B63]">
                              {getInitials(entry.user.fullName)}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex flex-wrap items-center gap-2 min-w-0">
                            <span className="font-semibold text-sm text-[#082B63] truncate">
                              {entry.user.fullName}
                            </span>
                            <Badge
                              className={cn(
                                "rounded-full border px-2 py-0.5 text-[10px] font-semibold shadow-none whitespace-nowrap",
                                getRoleBadgeClassName(entry.user.role),
                              )}
                            >
                              {entry.roleLabel}
                            </Badge>
                            {isCurrentUser && (
                              <Badge className="rounded-full border-0 bg-primary px-2 py-0.5 text-[9px] text-primary-foreground shadow-none">
                                You
                              </Badge>
                            )}
                          </div>
                        </Link>
                      </TableCell>

                      {/* Monospace Reputation */}
                      <TableCell className="text-right py-3.5">
                        <Link href={href} className="block w-full h-full">
                          <span
                            className={cn(
                              "font-mono font-semibold text-sm text-foreground",
                              jetbrainsMono.className,
                            )}
                          >
                            {entry.reputation.toLocaleString()}
                          </span>
                        </Link>
                      </TableCell>

                      {/* Monospace Answers */}
                      <TableCell className="text-right py-3.5">
                        <Link href={href} className="block w-full h-full">
                          <span
                            className={cn(
                              "font-mono text-xs text-muted-foreground",
                              jetbrainsMono.className,
                            )}
                          >
                            {entry.answersGiven}
                          </span>
                        </Link>
                      </TableCell>

                      {/* Monospace Accepted */}
                      <TableCell className="text-right py-3.5">
                        <Link href={href} className="block w-full h-full">
                          <span
                            className={cn(
                              "font-mono text-xs text-muted-foreground",
                              jetbrainsMono.className,
                            )}
                          >
                            {entry.acceptedAnswers}
                          </span>
                        </Link>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-border bg-muted/20 px-6 py-12 text-center">
            <p className="text-sm font-semibold text-foreground">No contributors found</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Try adjusting your search or active filters.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
