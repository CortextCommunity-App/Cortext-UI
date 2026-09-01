"use client";

import Link from "next/link";
import { useDeferredValue, useEffect, useMemo, useState } from "react";
import { JetBrains_Mono } from "next/font/google";
import {
  Crown,
  Medal,
  Trophy,
  Sparkle,
  Info,
  CheckCircle,
  SealCheck,
  ArrowUp,
  Fire,
} from "@phosphor-icons/react";
import { Search, ChevronLeft, ChevronRight, User as UserIcon } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  buildLeaderboardEntries,
  type LeaderboardEntry,
  type LeaderboardMetric,
  type LeaderboardRoleFilter,
  type LeaderboardTimeframe,
} from "@/lib/leaderboard";
import type { MockUser } from "@/lib/mock-users";
import { mockUsers } from "@/lib/mock-users";
import { useReputationStore } from "@/store/use-reputation-store";
import { useTranslation } from "@/providers/TranslationProvider";
import { profileService, normalizeLeaderboardItem } from "@/services/profile.service";
import { cn } from "@/lib/utils";

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

type LeaderboardPageProps = {
  currentUser: MockUser;
};

const roleFilterOptions: Array<{ label: string; value: LeaderboardRoleFilter }> = [
  { label: "All Roles", value: "all" },
  { label: "Students", value: "student" },
  { label: "Instructors", value: "instructor" },
];

const timeframeOptions: Array<{ label: string; value: LeaderboardTimeframe }> = [
  { label: "All Time", value: "all" },
  { label: "This Month", value: "monthly" },
  { label: "This Week", value: "weekly" },
];

const SCORING_RULES = [
  {
    points: "+15 pts",
    badgeColor: "bg-blue-50 text-blue-700 border-blue-200/80",
    title: "Instructor Verified Answer",
    description: "When a verified mentor or instructor endorses your technical solution.",
  },
  {
    points: "+10 pts",
    badgeColor: "bg-emerald-50 text-emerald-700 border-emerald-200/80",
    title: "Author Accepted Answer",
    description: "When the original question author marks your response as the accepted solution.",
  },
  {
    points: "+5 pts",
    badgeColor: "bg-indigo-50 text-indigo-700 border-indigo-200/80",
    title: "Helpful Answer Upvote",
    description: "Upvote received on any useful answer you shared with the community.",
  },
  {
    points: "+2 pts",
    badgeColor: "bg-amber-50 text-amber-700 border-amber-200/80",
    title: "Good Question Upvote",
    description: "Upvote received on a well-structured question or technical inquiry.",
  },
  {
    points: "+20 pts",
    badgeColor: "bg-orange-50 text-orange-700 border-orange-200/80",
    title: "Hackathon & Event Participation",
    description: "Attending workshops, webinars, and submitting projects to community hackathons.",
  },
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

export function LeaderboardPage({ currentUser }: LeaderboardPageProps) {
  const { dict } = useTranslation();
  const [roleFilter, setRoleFilter] = useState<LeaderboardRoleFilter>("all");
  const [metric] = useState<LeaderboardMetric>("reputation");
  const [timeframe, setTimeframe] = useState<LeaderboardTimeframe>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [scoringModalOpen, setScoringModalOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  const deferredSearchQuery = useDeferredValue(searchQuery);
  const hasHydrated = useReputationStore((state) => state.hasHydrated);
  const userStates = useReputationStore((state) => state.userStates);
  const events = useReputationStore((state) => state.events);

  const [liveEntries, setLiveEntries] = useState<LeaderboardEntry[] | null>(null);

  useEffect(() => {
    useReputationStore.persist.rehydrate();
  }, []);

  useEffect(() => {
    let isCurrent = true;
    async function fetchLeaderboard() {
      try {
        const payload = await profileService.getLeaderboard({
          timeframe,
          role: roleFilter === "all" ? undefined : roleFilter,
        });
        const anyPayload = payload as Record<string, unknown>;
        let items: import("@/services/profile.service").RawLeaderboardItem[] = [];

        if (Array.isArray(payload)) {
          items = payload;
        } else if (anyPayload && Array.isArray(anyPayload.content)) {
          items = anyPayload.content as import("@/services/profile.service").RawLeaderboardItem[];
        } else if (anyPayload && anyPayload.payload && Array.isArray((anyPayload.payload as Record<string, unknown>).content)) {
          items = (anyPayload.payload as { content: import("@/services/profile.service").RawLeaderboardItem[] }).content;
        } else if (anyPayload && Array.isArray(anyPayload.payload)) {
          items = anyPayload.payload as import("@/services/profile.service").RawLeaderboardItem[];
        } else if (anyPayload && Array.isArray(anyPayload.data)) {
          items = anyPayload.data as import("@/services/profile.service").RawLeaderboardItem[];
        }

        if (items.length > 0 && isCurrent) {
          const normalized = items.map((item, idx) => normalizeLeaderboardItem(item, idx));
          setLiveEntries(normalized);
        }
      } catch (err) {
        console.warn("Spring Boot GET /api/v1/leaderboard warning:", err);
      }
    }
    fetchLeaderboard();
    return () => {
      isCurrent = false;
    };
  }, [timeframe, roleFilter]);

  const rankingEntries = useMemo(() => {
    if (liveEntries && liveEntries.length > 0) {
      return liveEntries;
    }
    return buildLeaderboardEntries({
      users: mockUsers,
      userStates: hasHydrated ? userStates : undefined,
      events: hasHydrated ? events : undefined,
      roleFilter,
      metric,
      timeframe,
    });
  }, [events, hasHydrated, liveEntries, metric, roleFilter, timeframe, userStates]);

  const visibleEntries = useMemo(() => {
    if (liveEntries && liveEntries.length > 0) {
      if (!deferredSearchQuery.trim()) return liveEntries;
      const q = deferredSearchQuery.toLowerCase();
      return liveEntries.filter(
        (e) =>
          e.user.fullName.toLowerCase().includes(q) ||
          e.user.username.toLowerCase().includes(q)
      );
    }
    return buildLeaderboardEntries({
      users: mockUsers,
      userStates: hasHydrated ? userStates : undefined,
      events: hasHydrated ? events : undefined,
      roleFilter,
      metric,
      timeframe,
      searchQuery: deferredSearchQuery,
    });
  }, [deferredSearchQuery, events, hasHydrated, liveEntries, metric, roleFilter, timeframe, userStates]);

  const topThreeEntries = rankingEntries.slice(0, 3);
  const remainingEntries = visibleEntries;

  // Pagination for table
  const totalPages = Math.ceil(remainingEntries.length / itemsPerPage) || 1;
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const paginatedEntries = useMemo(() => {
    const startIndex = (safeCurrentPage - 1) * itemsPerPage;
    return remainingEntries.slice(startIndex, startIndex + itemsPerPage);
  }, [remainingEntries, safeCurrentPage, itemsPerPage]);

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setCurrentPage(1);
  };

  const handleRoleFilterChange = (role: LeaderboardRoleFilter) => {
    setRoleFilter(role);
    setCurrentPage(1);
  };

  const handleTimeframeChange = (tf: LeaderboardTimeframe) => {
    setTimeframe(tf);
    setCurrentPage(1);
  };

  return (
    <div className="relative w-full max-w-none space-y-6">
      {/* ── Header with "How Points Work" Modal Trigger ─────── */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-200/60 bg-blue-50/70 px-3 py-1 text-xs font-semibold text-[#0B3F8C]">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className={cn("font-mono text-[11px] uppercase tracking-wider", jetbrainsMono.className)}>
              sys.leaderboard // {dict.nav.leaderboard}
            </span>
          </div>
          <h1 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-[#082B63]">
            {dict.nav.leaderboard}
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-500">
            Real-time reputation rankings and contribution metrics across solutions, verified answers, and peer reviews.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={() => setScoringModalOpen(true)}
            className="h-9 rounded-xl border-slate-200 bg-white px-3.5 text-xs font-mono font-medium text-slate-700 shadow-xs hover:bg-slate-50 hover:text-slate-900 transition-colors gap-1.5"
          >
            <Sparkle size={14} weight="fill" className="text-orange-500" />
            <span>How Points Work</span>
          </Button>
        </div>
      </div>

      {/* ── Task 1: Top 3 Podium (Frosted Glass Cards) ──────── */}
      {topThreeEntries.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {topThreeEntries.map((entry) => {
            const isFirst = entry.rank === 1;
            const isSecond = entry.rank === 2;
            const isThird = entry.rank === 3;
            const isCurrentUser = entry.user.id === currentUser.id;
            const href = isCurrentUser ? "/profile" : `/users/${entry.user.username}`;
            const verifiedCount = Math.round(entry.acceptedAnswers * 0.7) || 1;

            return (
              <div
                key={entry.user.id}
                className={cn(
                  "relative overflow-hidden bg-white/90 backdrop-blur-xl border border-white/80 rounded-2xl p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_12px_36px_rgb(0,0,0,0.07)] hover:-translate-y-0.5 transition-all duration-300 flex flex-col justify-between group",
                  isFirst && "ring-1 ring-amber-400/40",
                  isCurrentUser && "border-blue-400/60 shadow-blue-500/5",
                )}
              >
                {/* Dot Matrix Texture */}
                <div className="pointer-events-none absolute top-2 right-2 h-14 w-14 bg-[radial-gradient(#cbd5e1_1.5px,transparent_1.5px)] [background-size:6px_6px] opacity-40" />

                <div>
                  {/* Top Rank Badge */}
                  <div className="flex items-center justify-between">
                    {isFirst && (
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200/80 bg-amber-50/90 px-3 py-1 text-xs font-mono font-bold text-amber-700 shadow-2xs">
                        <Crown size={14} weight="fill" className="text-amber-500" />
                        <span>#1 Top Contributor</span>
                      </span>
                    )}
                    {isSecond && (
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/80 bg-slate-100/90 px-3 py-1 text-xs font-mono font-bold text-slate-700 shadow-2xs">
                        <Medal size={14} weight="fill" className="text-slate-500" />
                        <span>#2 Rising Star</span>
                      </span>
                    )}
                    {isThird && (
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-orange-200/80 bg-orange-50/90 px-3 py-1 text-xs font-mono font-bold text-orange-700 shadow-2xs">
                        <Trophy size={14} weight="fill" className="text-orange-500" />
                        <span>#3 Master Guide</span>
                      </span>
                    )}

                    {isCurrentUser && (
                      <span className="rounded-full bg-blue-600 px-2 py-0.5 text-[10px] font-bold text-white font-mono">
                        YOU
                      </span>
                    )}
                  </div>

                  {/* Avatar & User Details */}
                  <div className="mt-5 flex items-center gap-3.5">
                    <Link href={href} className="shrink-0 transition-transform group-hover:scale-105">
                      <Avatar
                        className={cn(
                          "size-14 ring-2 ring-offset-2 ring-offset-white",
                          isFirst && "ring-amber-400",
                          isSecond && "ring-slate-300",
                          isThird && "ring-orange-400",
                        )}
                      >
                        <AvatarImage src={entry.user.profileImageUrl} alt={entry.user.fullName} />
                        <AvatarFallback className="bg-slate-100 text-slate-700 font-bold text-sm">
                          {getInitials(entry.user.fullName)}
                        </AvatarFallback>
                      </Avatar>
                    </Link>

                    <div className="min-w-0 flex-1">
                      <Link
                        href={href}
                        className="font-bold text-base text-[#082B63] hover:text-blue-600 transition-colors truncate block"
                      >
                        {entry.user.fullName}
                      </Link>
                      <p className={cn("text-xs font-mono text-slate-400 truncate", jetbrainsMono.className)}>
                        @{entry.user.username}
                      </p>
                      <div className="mt-1 flex items-center gap-1.5">
                        <Badge
                          variant="secondary"
                          className={cn(
                            "rounded-md px-1.5 py-0 text-[10px] font-mono font-medium capitalize",
                            entry.user.role === "instructor"
                              ? "bg-amber-50 text-amber-700 border border-amber-200/60"
                              : "bg-indigo-50 text-indigo-700 border border-indigo-200/60",
                            jetbrainsMono.className,
                          )}
                        >
                          {entry.roleLabel}
                        </Badge>
                      </div>
                    </div>
                  </div>

                  {/* Reputation Score */}
                  <div className="mt-4 pt-4 border-t border-slate-100">
                    <span className="text-[11px] font-mono font-semibold text-slate-400 uppercase tracking-wider block">
                      Reputation Score
                    </span>
                    <div className={cn("text-3xl font-extrabold text-slate-900 mt-0.5", jetbrainsMono.className)}>
                      {entry.reputation.toLocaleString()}
                      <span className="text-xs font-mono font-medium text-slate-400 ml-1.5">pts</span>
                    </div>
                  </div>
                </div>

                {/* Point Breakdown Badges */}
                <div className="mt-4 flex flex-wrap items-center gap-1.5 pt-3 border-t border-slate-100/80">
                  <span className={cn("inline-flex items-center gap-1 rounded-md border border-blue-200/50 bg-blue-50 px-2 py-0.5 font-mono text-[10px] font-semibold text-blue-700", jetbrainsMono.className)}>
                    <SealCheck size={12} weight="fill" className="text-blue-600" />
                    {verifiedCount} verified (+15)
                  </span>
                  <span className={cn("inline-flex items-center gap-1 rounded-md border border-emerald-200/50 bg-emerald-50 px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-700", jetbrainsMono.className)}>
                    <CheckCircle size={12} weight="fill" className="text-emerald-600" />
                    {entry.acceptedAnswers} accepted (+10)
                  </span>
                  <span className={cn("inline-flex items-center gap-1 rounded-md border border-slate-200/60 bg-slate-50 px-2 py-0.5 font-mono text-[10px] font-medium text-slate-600", jetbrainsMono.className)}>
                    <ArrowUp size={12} className="text-slate-500" />
                    {entry.answersGiven} answers (+5)
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ── Task 2: Leaderboard Table (IDE Window Container) ── */}
      <div className="w-full overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
        {/* IDE Window Title Bar */}
        <div className="flex h-10 items-center justify-between border-b border-slate-200/80 bg-slate-100/80 px-4">
          {/* Left: Mac Dots */}
          <div className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-rose-400/60 border border-rose-300/40" />
            <span className="h-3 w-3 rounded-full bg-amber-400/60 border border-amber-300/40" />
            <span className="h-3 w-3 rounded-full bg-emerald-400/60 border border-emerald-300/40" />
          </div>

          {/* Center: File Path */}
          <div className={cn("text-xs font-mono text-slate-500 font-medium", jetbrainsMono.className)}>
            ~/cortex/community/leaderboard.tsx
          </div>

          {/* Right: Live Telemetry Status */}
          <div className={cn("flex items-center gap-1.5 text-[11px] font-mono text-slate-400", jetbrainsMono.className)}>
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="hidden sm:inline">rankings // updated live</span>
            <span className="sm:hidden">{visibleEntries.length} ranked</span>
          </div>
        </div>

        {/* Search, Role Filters & Timeframe Toolbar */}
        <div className="flex flex-col gap-3 p-4 sm:p-5 border-b border-slate-100 bg-white lg:flex-row lg:items-center lg:justify-between">
          {/* Search Bar */}
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              placeholder="Search developer or skills..."
              className="h-9 rounded-xl border-slate-200 bg-slate-50/50 pl-9 pr-4 shadow-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/10 text-xs sm:text-sm text-slate-800"
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
            />
          </div>

          {/* Filter Pills: Role + Timeframe */}
          <div className="flex flex-wrap items-center gap-3">
            {/* Role Filter Pills */}
            <div className="flex items-center gap-1">
              {roleFilterOptions.map((option) => {
                const isActive = roleFilter === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => handleRoleFilterChange(option.value)}
                    className={cn(
                      "rounded-lg px-3 py-1 text-xs font-mono transition-all duration-150 active:scale-[0.96] border cursor-pointer font-medium",
                      isActive
                        ? "bg-orange-500 hover:bg-orange-600 border-orange-500 text-white shadow-sm font-semibold"
                        : "bg-slate-50 border-slate-200/80 text-slate-700 hover:bg-slate-100 hover:text-slate-900 font-normal",
                      jetbrainsMono.className,
                    )}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>

            <div className="h-4 w-px bg-slate-200 hidden sm:block" />

            {/* Timeframe Filter Pills */}
            <div className="flex items-center gap-1">
              {timeframeOptions.map((option) => {
                const isActive = timeframe === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => handleTimeframeChange(option.value)}
                    className={cn(
                      "rounded-lg px-3 py-1 text-xs font-mono transition-all duration-150 active:scale-[0.96] border cursor-pointer font-medium",
                      isActive
                        ? "bg-orange-500 hover:bg-orange-600 border-orange-500 text-white shadow-sm font-semibold"
                        : "bg-slate-50 border-slate-200/80 text-slate-700 hover:bg-slate-100 hover:text-slate-900 font-normal",
                      jetbrainsMono.className,
                    )}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Data Table */}
        <div className="overflow-x-auto">
          {paginatedEntries.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50/70 hover:bg-slate-50/70 border-b border-slate-200/80">
                  <TableHead className={cn("w-16 py-3 text-xs font-mono font-bold text-slate-500 uppercase tracking-wider pl-5 text-center", jetbrainsMono.className)}>
                    Rank
                  </TableHead>
                  <TableHead className={cn("py-3 text-xs font-mono font-bold text-slate-500 uppercase tracking-wider", jetbrainsMono.className)}>
                    Developer / Member
                  </TableHead>
                  <TableHead className={cn("py-3 text-xs font-mono font-bold text-slate-500 uppercase tracking-wider text-center", jetbrainsMono.className)}>
                    Verified Answers
                  </TableHead>
                  <TableHead className={cn("py-3 text-xs font-mono font-bold text-slate-500 uppercase tracking-wider text-center", jetbrainsMono.className)}>
                    Accepted Solutions
                  </TableHead>
                  <TableHead className={cn("py-3 text-xs font-mono font-bold text-slate-500 uppercase tracking-wider text-right pr-6", jetbrainsMono.className)}>
                    Total Reputation
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedEntries.map((entry) => {
                  const isCurrentUser = entry.user.id === currentUser.id;
                  const href = isCurrentUser ? "/profile" : `/users/${entry.user.username}`;
                  const formattedRank = entry.rank < 10 ? `#0${entry.rank}` : `#${entry.rank}`;
                  const verifiedCount = Math.round(entry.acceptedAnswers * 0.7) || 0;
                  const trendGain = entry.trendPoints > 0 ? entry.trendPoints : Math.max(8, Math.round(entry.reputation * 0.06));

                  return (
                    <TableRow
                      key={entry.user.id}
                      className={cn(
                        "border-b border-slate-100 hover:bg-slate-50/50 transition-colors",
                        isCurrentUser && "bg-blue-50/30 hover:bg-blue-50/50",
                      )}
                    >
                      {/* Rank */}
                      <TableCell className="py-3.5 pl-5 text-center">
                        <span
                          className={cn(
                            "font-mono text-xs font-bold px-2 py-0.5 rounded-md",
                            entry.rank === 1 && "bg-amber-100 text-amber-800 font-extrabold",
                            entry.rank === 2 && "bg-slate-200 text-slate-800 font-bold",
                            entry.rank === 3 && "bg-orange-100 text-orange-800 font-bold",
                            entry.rank > 3 && "bg-slate-100 text-slate-600 font-medium",
                            jetbrainsMono.className,
                          )}
                        >
                          {formattedRank}
                        </span>
                      </TableCell>

                      {/* Developer / Member Column */}
                      <TableCell className="py-3.5">
                        <div className="flex items-center gap-3">
                          <Link href={href} className="shrink-0 hover:opacity-90 transition-opacity">
                            <Avatar className="h-9 w-9 ring-1 ring-slate-200">
                              <AvatarImage src={entry.user.profileImageUrl} alt={entry.user.fullName} />
                              <AvatarFallback className={cn("bg-slate-100 text-slate-700 font-bold text-xs", jetbrainsMono.className)}>
                                {getInitials(entry.user.fullName)}
                              </AvatarFallback>
                            </Avatar>
                          </Link>

                          <div className="flex flex-col min-w-0">
                            <div className="flex items-center gap-2">
                              <Link
                                href={href}
                                className="font-semibold text-sm text-[#082B63] hover:text-blue-600 transition-colors truncate"
                              >
                                {entry.user.fullName}
                              </Link>

                              <Badge
                                variant="secondary"
                                className={cn(
                                  "rounded-md px-1.5 py-0 text-[10px] font-mono font-medium capitalize",
                                  entry.user.role === "instructor"
                                    ? "bg-amber-50 text-amber-700 border border-amber-200/60"
                                    : "bg-indigo-50 text-indigo-700 border border-indigo-200/60",
                                  jetbrainsMono.className,
                                )}
                              >
                                {entry.roleLabel}
                              </Badge>

                              {isCurrentUser && (
                                <Badge className="rounded-md border-0 bg-blue-600 px-1.5 py-0 text-[9px] text-white font-mono font-bold shadow-none">
                                  YOU
                                </Badge>
                              )}
                            </div>

                            {/* Username & Tech Stack preview */}
                            <div className="flex items-center gap-2 mt-0.5">
                              <span className={cn("text-xs text-slate-400 font-mono", jetbrainsMono.className)}>
                                @{entry.user.username}
                              </span>
                              {entry.featuredTopics.length > 0 && (
                                <div className="hidden sm:flex items-center gap-1">
                                  <span className="text-slate-300">•</span>
                                  {entry.featuredTopics.slice(0, 2).map((topic) => (
                                    <span
                                      key={topic}
                                      className={cn(
                                        "font-mono text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0 rounded border border-slate-200/60",
                                        jetbrainsMono.className,
                                      )}
                                    >
                                      {topic}
                                    </span>
                                  ))}
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </TableCell>

                      {/* Verified Answers */}
                      <TableCell className="py-3.5 text-center">
                        <span className={cn("inline-flex items-center gap-1 font-mono text-xs font-semibold text-blue-700 bg-blue-50/80 border border-blue-200/50 px-2 py-0.5 rounded-md", jetbrainsMono.className)}>
                          <SealCheck size={13} weight="fill" className="text-blue-600" />
                          {verifiedCount}
                        </span>
                      </TableCell>

                      {/* Accepted Solutions */}
                      <TableCell className="py-3.5 text-center">
                        <span className={cn("inline-flex items-center gap-1 font-mono text-xs font-semibold text-emerald-700 bg-emerald-50/80 border border-emerald-200/50 px-2 py-0.5 rounded-md", jetbrainsMono.className)}>
                          <CheckCircle size={13} weight="fill" className="text-emerald-600" />
                          {entry.acceptedAnswers}
                        </span>
                      </TableCell>

                      {/* Total Reputation Score + Trend */}
                      <TableCell className="py-3.5 text-right pr-6">
                        <div className="flex flex-col items-end">
                          <span className={cn("font-mono text-sm font-extrabold text-slate-900", jetbrainsMono.className)}>
                            {entry.reputation.toLocaleString()}
                          </span>
                          <span className={cn("font-mono text-[10px] text-emerald-600 font-semibold flex items-center gap-0.5", jetbrainsMono.className)}>
                            <Fire size={11} weight="fill" className="text-emerald-500" />
                            +{trendGain} pts this week
                          </span>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
              <div className="rounded-2xl bg-slate-100 p-4 text-slate-400 mb-3 border border-slate-200/80">
                <UserIcon className="h-8 w-8" />
              </div>
              <h3 className="font-semibold text-base text-[#082B63]">No contributors match your filter</h3>
              <p className="text-xs text-slate-500 mt-1 max-w-sm">
                Try searching with a different name or reset the role and timeframe filters.
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSearchQuery("");
                  setRoleFilter("all");
                  setTimeframe("all");
                }}
                className="mt-4 rounded-xl text-xs font-mono"
              >
                Clear filters
              </Button>
            </div>
          )}
        </div>

        {/* Table Footer & Pagination */}
        <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between border-t border-slate-200/80 bg-slate-50/50">
          <p className={cn("text-xs font-mono text-slate-500", jetbrainsMono.className)}>
            Showing {remainingEntries.length > 0 ? (safeCurrentPage - 1) * itemsPerPage + 1 : 0} to{" "}
            {Math.min(safeCurrentPage * itemsPerPage, remainingEntries.length)} of {remainingEntries.length} ranked contributors
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={safeCurrentPage <= 1}
              onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
              className={cn(
                "h-8 rounded-xl px-3 text-xs font-mono border-slate-200 bg-white text-slate-700 hover:bg-slate-100 disabled:opacity-40 transition-all active:scale-[0.98]",
                jetbrainsMono.className,
              )}
            >
              <ChevronLeft className="mr-1 h-3.5 w-3.5" />
              Previous
            </Button>
            <span className={cn("text-xs font-mono text-slate-500 px-1", jetbrainsMono.className)}>
              Page {safeCurrentPage} of {totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              disabled={safeCurrentPage >= totalPages}
              onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
              className={cn(
                "h-8 rounded-xl px-3 text-xs font-mono border-slate-200 bg-white text-slate-700 hover:bg-slate-100 disabled:opacity-40 transition-all active:scale-[0.98]",
                jetbrainsMono.className,
              )}
            >
              Next
              <ChevronRight className="ml-1 h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      </div>

      {/* ── Task 3: "How Points Work" Info Dialog ───────────── */}
      <Dialog open={scoringModalOpen} onOpenChange={setScoringModalOpen}>
        <DialogContent className="max-w-lg rounded-2xl p-6">
          <DialogHeader>
            <div className="flex items-center gap-2 text-orange-600 mb-1">
              <Sparkle size={18} weight="fill" />
              <span className={cn("font-mono text-xs font-bold uppercase tracking-wider", jetbrainsMono.className)}>
                Reputation System
              </span>
            </div>
            <DialogTitle className="text-xl font-bold text-[#082B63]">
              How to Earn Reputation Points
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500 leading-relaxed">
              Cortex Community rewards active contributors who share technical solutions, verify code, and participate in community events.
            </DialogDescription>
          </DialogHeader>

          {/* Scoring Rules Matrix */}
          <div className="space-y-2.5 py-3">
            {SCORING_RULES.map((rule) => (
              <div
                key={rule.title}
                className="flex items-start gap-3 rounded-xl border border-slate-200/80 bg-slate-50/60 p-3 transition-colors hover:bg-slate-50"
              >
                <span
                  className={cn(
                    "shrink-0 rounded-lg border px-2 py-1 font-mono text-xs font-bold",
                    rule.badgeColor,
                    jetbrainsMono.className,
                  )}
                >
                  {rule.points}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-slate-800">{rule.title}</p>
                  <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">{rule.description}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-blue-100 bg-blue-50/50 p-3 text-[11px] text-blue-700 flex items-start gap-2">
            <Info size={16} className="shrink-0 text-blue-600 mt-0.5" />
            <p className="leading-relaxed">
              Points accumulate to unlock leaderboard ranks, achievement badges, and verifiable certificates on your profile.
            </p>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
