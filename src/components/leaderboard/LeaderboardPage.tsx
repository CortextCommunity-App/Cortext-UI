"use client";

import Link from "next/link";
import { useDeferredValue, useEffect, useMemo, useState } from "react";
import {
  MagnifyingGlass,
  Star,
} from "@phosphor-icons/react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  buildLeaderboardEntries,
  getMetricLabel,
  type LeaderboardMetric,
  type LeaderboardRoleFilter,
  type LeaderboardTimeframe,
} from "@/lib/leaderboard";
import type { MockUser } from "@/lib/mock-users";
import { mockUsers } from "@/lib/mock-users";
import { useReputationStore } from "@/store/use-reputation-store";
import { cn } from "@/lib/utils";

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
    return "border-[#D7E6FB] bg-[#EAF3FF] text-[#0B3F8C]";
  }

  if (role === "admin") {
    return "border-[#F6D5B5] bg-[#FFF4EA] text-[#A35512]";
  }

  return "border-[#E9EEF5] bg-[#F8FAFC] text-[#082B63]";
}

export function LeaderboardPage({ currentUser }: LeaderboardPageProps) {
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
    <div className="relative w-full max-w-none space-y-5 overflow-hidden">
      <div className="pointer-events-none absolute -left-10 top-10 h-52 w-52 rounded-full bg-[#6FA8DC]/18 blur-3xl" />
      <div className="pointer-events-none absolute right-12 top-24 h-28 w-28 rounded-full bg-[#F58220]/10 blur-3xl" />
      <div className="pointer-events-none absolute left-8 top-16 grid grid-cols-4 gap-2 opacity-25">
        {Array.from({ length: 12 }).map((_, index) => (
          <span key={index} className="h-1.5 w-1.5 rounded-full bg-[#1E73BE]" />
        ))}
      </div>

      <div className="relative z-10 space-y-5">
        {/* Page Header */}
        <Card className="overflow-hidden rounded-[28px] border border-[#E9EEF5] bg-white py-0 shadow-sm ring-0">
          <CardContent className="relative px-5 py-6 sm:px-6 sm:py-7">
            <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(135deg,#FFFFFF_0%,#F8FAFC_65%,#EEF5FF_100%)]" />
            <div className="pointer-events-none absolute bottom-6 right-24 h-12 w-24 rounded-[24px] bg-[#F58220]/10" />
            <div className="relative space-y-3">
              <div className="inline-flex items-center rounded-xl bg-[#EAF3FF] px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-[#0B3F8C]">
                Community Ranking
              </div>
              <div>
                <h1 className="text-3xl font-semibold tracking-[-0.04em] text-[#082B63] sm:text-[2.2rem]">
                  Leaderboard
                </h1>
                <p className="mt-2 max-w-3xl text-sm leading-7 text-[#1F2937]/70 sm:text-base">
                  Recognizing the top contributors in Cortex Community.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Simplified Top 3 Podium Row */}
        <div className="rounded-[32px] border border-[#E9EEF5] bg-white px-4 py-5 shadow-sm sm:px-5 sm:py-6">
          {topThreeEntries.length > 0 ? (
            <div className="flex flex-col md:flex-row items-center justify-around gap-6 py-4">
              {topThreeEntries
                .slice()
                .sort((left, right) => left.rank - right.rank)
                .map((entry) => {
                  const href = entry.user.id === currentUser.id ? "/profile" : `/users/${entry.user.username}`;
                  const isFirst = entry.rank === 1;
                  return (
                    <Link
                      key={entry.user.id}
                      href={href}
                      className={cn(
                        "flex flex-col items-center text-center p-5 rounded-2xl border border-[#E9EEF5] bg-white shadow-xs transition hover:shadow-md w-full max-w-[240px]",
                        entry.user.id === currentUser.id ? "ring-2 ring-[#0B3F8C]/20 border-[#0B3F8C]/30" : ""
                      )}
                    >
                      <div className="relative">
                        <Avatar size="lg" className="size-16 ring-4 ring-[#EAF3FF] ring-offset-2 ring-offset-white">
                          <AvatarImage src={entry.user.profileImageUrl} alt={entry.user.fullName} />
                          <AvatarFallback className="bg-[#EAF3FF] font-semibold text-[#082B63]">
                            {getInitials(entry.user.fullName)}
                          </AvatarFallback>
                        </Avatar>
                        <span className="absolute -top-2.5 -right-2.5 flex h-7 w-7 items-center justify-center rounded-full bg-white text-xs font-bold shadow-xs border border-[#E9EEF5]">
                          {isFirst ? "👑" : `#${entry.rank}`}
                        </span>
                      </div>
                      <div className="mt-4 space-y-1">
                        <p className="font-bold text-[#082B63] text-base">{entry.user.fullName}</p>
                        <p className="text-xs font-semibold text-[#1F2937]/50 capitalize">{entry.roleLabel}</p>
                        <div className="mt-2 inline-flex items-center gap-1 rounded-full bg-[#EAF3FF] px-2.5 py-0.5 text-xs font-semibold text-[#0B3F8C]">
                          {entry.reputation.toLocaleString()} pts
                        </div>
                      </div>
                    </Link>
                  );
                })}
            </div>
          ) : (
            <div className="rounded-[24px] border border-dashed border-[#D7E6FB] bg-[#F8FBFF] px-6 py-10 text-center">
              <p className="text-base font-semibold text-[#082B63]">No contributors found</p>
              <p className="mt-2 text-sm leading-7 text-[#1F2937]/66">
                Try changing filters or searching another name.
              </p>
            </div>
          )}
        </div>

        {/* Search and Filters Control bar */}
        <Card className="rounded-[28px] border border-[#E9EEF5] bg-white py-0 shadow-sm ring-0">
          <CardContent className="px-5 py-5 sm:px-6">
            <div className="rounded-[24px] border border-[#EAF0F7] bg-[#FCFDFF] p-4 sm:p-5">
              <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
                <div className="space-y-3 xl:min-w-[320px]">
                  <div className="flex flex-wrap gap-2">
                    {roleFilterOptions.map((option) => (
                      <Button
                        key={option.value}
                        type="button"
                        variant={roleFilter === option.value ? "default" : "outline"}
                        onClick={() => setRoleFilter(option.value)}
                        className={
                          roleFilter === option.value
                            ? "h-10 rounded-xl bg-[#0B3F8C] px-4 text-white hover:bg-[#082B63]"
                            : "h-10 rounded-xl border-[#E9EEF5] bg-white px-4 text-[#082B63] hover:bg-[#E9EEF5]/60"
                        }
                      >
                        {option.label}
                      </Button>
                    ))}
                  </div>
                  <p className="text-sm text-[#1F2937]/62">
                    Sorted by{" "}
                    <span className="font-semibold text-[#082B63]">
                      {getMetricLabel(metric)}
                    </span>
                  </p>
                </div>

                <div className="grid gap-3 sm:grid-cols-2 xl:min-w-[700px] xl:grid-cols-[minmax(0,280px)_200px_200px] xl:items-end">
                  <div className="sm:col-span-2 xl:col-span-1">
                    <label
                      htmlFor="leaderboard-search"
                      className="mb-2 block text-xs font-semibold uppercase tracking-[0.16em] text-[#0B3F8C]/56"
                    >
                      Search
                    </label>
                    <div className="relative">
                      <MagnifyingGlass
                        size={18}
                        className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#6FA8DC]"
                      />
                      <Input
                        id="leaderboard-search"
                        value={searchQuery}
                        onChange={(event) => setSearchQuery(event.target.value)}
                        placeholder="Search name, username, title, skill"
                        className="h-11 rounded-xl border-[#E1EAF5] bg-white pl-11"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-2 block text-xs font-semibold uppercase tracking-[0.16em] text-[#0B3F8C]/56">
                      Sort By
                    </label>
                    <Select value={metric} onValueChange={(value) => setMetric(value as LeaderboardMetric)}>
                      <SelectTrigger className="h-11 rounded-xl border-[#E1EAF5] bg-white">
                        <SelectValue placeholder="Select metric" />
                      </SelectTrigger>
                      <SelectContent>
                        {metricOptions.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <label className="mb-2 block text-xs font-semibold uppercase tracking-[0.16em] text-[#0B3F8C]/56">
                      Timeframe
                    </label>
                    <Select
                      value={timeframe}
                      onValueChange={(value) => setTimeframe(value as LeaderboardTimeframe)}
                    >
                      <SelectTrigger className="h-11 rounded-xl border-[#E1EAF5] bg-white">
                        <SelectValue placeholder="Select timeframe" />
                      </SelectTrigger>
                      <SelectContent>
                        {timeframeOptions.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Clean shadcn Table Community Ranking */}
        <Card className="rounded-[28px] border border-[#E9EEF5] bg-white py-0 shadow-sm ring-0">
          <CardHeader className="border-b border-[#E9EEF5] px-5 py-5 sm:px-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <CardTitle className="text-xl font-semibold text-[#082B63]">
                  Community Ranking
                </CardTitle>
                <p className="text-sm leading-7 text-[#1F2937]/64">
                  Ranking contributors by {getMetricLabel(metric).toLowerCase()} with consistent Cortex activity tie-breakers.
                </p>
              </div>
              <div className="hidden items-center gap-2 rounded-full bg-[#F8FAFC] px-3 py-1.5 text-xs font-semibold text-[#0B3F8C] sm:inline-flex">
                <Star size={14} weight="fill" />
                {visibleEntries.length} ranked contributors
              </div>
            </div>
          </CardHeader>
          <CardContent className="px-5 py-5 sm:px-6">
            {visibleEntries.length > 0 ? (
              <div className="rounded-2xl border border-[#E9EEF5] overflow-hidden bg-white shadow-xs">
                <Table>
                  <TableHeader className="bg-[#F8FAFC]">
                    <TableRow>
                      <TableHead className="w-16 text-center font-bold">Rank</TableHead>
                      <TableHead className="min-w-[200px]">Contributor</TableHead>
                      <TableHead className="text-right">Reputation</TableHead>
                      <TableHead className="text-right">Answers</TableHead>
                      <TableHead className="text-right">Accepted</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {visibleEntries.map((entry) => {
                      const isCurrentUser = entry.user.id === currentUser.id;
                      const href = isCurrentUser ? "/profile" : `/users/${entry.user.username}`;
                      return (
                        <TableRow
                          key={entry.user.id}
                          className={cn(
                            "cursor-pointer transition-colors",
                            isCurrentUser ? "bg-[#EAF2FF]/50 hover:bg-[#EAF2FF]/70" : "hover:bg-[#F8FAFC]/50"
                          )}
                        >
                          <TableCell className="text-center font-bold text-[#082B63]">
                            <Link href={href} className="block w-full h-full py-1">
                              #{entry.rank}
                            </Link>
                          </TableCell>
                          <TableCell>
                            <Link href={href} className="flex items-center gap-3 w-full">
                              <Avatar size="sm" className="size-8 after:border-[#E9EEF5]">
                                <AvatarImage src={entry.user.profileImageUrl} alt={entry.user.fullName} />
                                <AvatarFallback className="bg-[#EAF3FF] font-semibold text-xs text-[#082B63]">
                                  {getInitials(entry.user.fullName)}
                                </AvatarFallback>
                              </Avatar>
                              <div className="flex flex-wrap items-center gap-2 min-w-0">
                                <span className="font-semibold text-[#082B63] truncate">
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
                                  <Badge className="rounded-full border-0 bg-[#0B3F8C] px-2 py-0.5 text-[9px] text-white shadow-none">
                                    You
                                  </Badge>
                                )}
                              </div>
                            </Link>
                          </TableCell>
                          <TableCell className="text-right font-semibold text-[#082B63]">
                            <Link href={href} className="block w-full h-full py-1">
                              {entry.reputation.toLocaleString()}
                            </Link>
                          </TableCell>
                          <TableCell className="text-right text-[#1F2937]/75">
                            <Link href={href} className="block w-full h-full py-1">
                              {entry.answersGiven}
                            </Link>
                          </TableCell>
                          <TableCell className="text-right text-[#1F2937]/75">
                            <Link href={href} className="block w-full h-full py-1">
                              {entry.acceptedAnswers}
                            </Link>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            ) : (
              <div className="rounded-[24px] border border-dashed border-[#D7E6FB] bg-[#F8FBFF] px-6 py-10 text-center">
                <p className="text-base font-semibold text-[#082B63]">No contributors found</p>
                <p className="mt-2 text-sm leading-7 text-[#1F2937]/66">
                  Try changing filters or searching another name.
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
