"use client";

import Link from "next/link";
import { useDeferredValue, useEffect, useMemo, useState } from "react";
import {
  Crown,
  MagnifyingGlass,
  Medal,
  Star,
  TrendUp,
  Trophy,
} from "@phosphor-icons/react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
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
  type LeaderboardEntry,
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

const rewardTiers = [
  {
    rank: "1st place",
    reward: "Top contributor spotlight",
    accent: "bg-[#F58220]",
    iconWrap: "bg-[#FFF1E5] text-[#F58220]",
    icon: Crown,
  },
  {
    rank: "2nd place",
    reward: "Mentor recognition badge",
    accent: "bg-[#0B3F8C]",
    iconWrap: "bg-[#EAF3FF] text-[#0B3F8C]",
    icon: Medal,
  },
  {
    rank: "3rd place",
    reward: "Community highlight card",
    accent: "bg-[#6FA8DC]",
    iconWrap: "bg-[#EFF6FD] text-[#1E73BE]",
    icon: Trophy,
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

function getRoleBadgeClassName(role: MockUser["role"]) {
  if (role === "instructor") {
    return "border-[#D7E6FB] bg-[#EAF3FF] text-[#0B3F8C]";
  }

  if (role === "admin") {
    return "border-[#F6D5B5] bg-[#FFF4EA] text-[#A35512]";
  }

  return "border-[#E9EEF5] bg-[#F8FAFC] text-[#082B63]";
}

function getContributionLabel(entry: LeaderboardEntry) {
  const topics = entry.featuredTopics.map((topic) => topic.toLowerCase());
  const title = entry.title.toLowerCase();

  if (entry.user.role === "instructor" && entry.rank === 1) {
    return "Top Mentor";
  }

  if (topics.some((topic) => topic.includes("backend") || topic.includes("spring boot")) || title.includes("backend")) {
    return "Backend Helper";
  }

  if (topics.some((topic) => topic.includes("database") || topic.includes("sql")) || title.includes("database")) {
    return "Database Guide";
  }

  if (topics.some((topic) => topic.includes("community")) || entry.badgesEarned >= 10) {
    return "Community Builder";
  }

  if (entry.acceptedAnswers >= 20) {
    return "Trusted Contributor";
  }

  return "Rising Contributor";
}

function getPodiumCardStyles(rank: number) {
  if (rank === 1) {
    return {
      shell:
        "border-[#F6D5B5] bg-[linear-gradient(180deg,#FFF8F0_0%,#FFFFFF_100%)] shadow-[0_26px_60px_rgba(245,130,32,0.14)]",
      accent: "from-[#F58220] to-[#F5A24A]",
      badge: "bg-[#F58220] text-white",
      block: "bg-[#F58220]",
      blockPanel: "border-[#F6B981] bg-[#F58220] text-white",
      avatarRing: "ring-[#F6D5B5]",
      crown: true,
      skillChip: "border-[#F6D5B5] bg-[#FFF1E5] text-[#A35512]",
    };
  }

  if (rank === 2) {
    return {
      shell:
        "border-[#DCE7F5] bg-[linear-gradient(180deg,#F8FBFF_0%,#FFFFFF_100%)] shadow-[0_18px_44px_rgba(8,43,99,0.08)]",
      accent: "from-[#0B3F8C] to-[#1E73BE]",
      badge: "bg-[#0B3F8C] text-white",
      block: "bg-[#0B3F8C]",
      blockPanel: "border-[#2A5CA7] bg-[#0B3F8C] text-white",
      avatarRing: "ring-[#DCE7F5]",
      crown: false,
      skillChip: "border-[#DCE7F5] bg-[#F2F7FF] text-[#0B3F8C]",
    };
  }

  return {
    shell:
      "border-[#E4ECF7] bg-[linear-gradient(180deg,#FBFDFF_0%,#FFFFFF_100%)] shadow-[0_18px_40px_rgba(8,43,99,0.06)]",
    accent: "from-[#6FA8DC] to-[#DCE7F5]",
    badge: "bg-[#6FA8DC] text-[#082B63]",
    block: "bg-[#6FA8DC]",
    blockPanel: "border-[#97C0E5] bg-[#6FA8DC] text-[#082B63]",
    avatarRing: "ring-[#E4ECF7]",
    crown: false,
    skillChip: "border-[#BFD8EF] bg-[#EFF6FD] text-[#0B3F8C]",
  };
}

function PodiumCard({
  entry,
  currentUserId,
}: {
  entry: LeaderboardEntry;
  currentUserId: string;
}) {
  const styles = getPodiumCardStyles(entry.rank);
  const contributionLabel = getContributionLabel(entry);
  const href =
    entry.user.id === currentUserId ? "/profile" : `/users/${entry.user.username}`;

  return (
    <Link
      href={href}
      className={cn(
        "group relative overflow-hidden rounded-[28px] border p-4 text-left transition duration-200 hover:-translate-y-1 hover:shadow-lg focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[color:rgb(11_63_140_/_0.14)] sm:p-5",
        styles.shell,
        entry.user.id === currentUserId ? "ring-2 ring-[#0B3F8C]/18" : "ring-0",
        entry.rank === 1
          ? "order-2 lg:-mt-8 lg:pb-2"
          : entry.rank === 2
            ? "order-1 lg:scale-[0.97]"
            : "order-3 lg:scale-[0.97]",
      )}
    >
      <div className={cn("absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r", styles.accent)} />

      <div className="relative flex flex-col items-center text-center">
        <div className="flex w-full items-start justify-between">
          <Badge className={cn("rounded-full border-0 px-3 py-1 text-[11px] font-semibold shadow-none", styles.badge)}>
            #{entry.rank}
          </Badge>
          {styles.crown ? (
            <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-[#FFF1E5] text-[#F58220]">
              <Crown size={18} weight="fill" />
            </div>
          ) : (
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-2xl bg-white/80 text-[#0B3F8C]">
              <Trophy size={16} weight="fill" />
            </span>
          )}
        </div>

        <Avatar
          size="lg"
          className={cn(
            "mt-4 size-16 ring-4 ring-offset-2 ring-offset-white after:border-0 sm:size-20",
            styles.avatarRing,
          )}
        >
          <AvatarImage src={entry.user.profileImageUrl} alt={entry.user.fullName} />
          <AvatarFallback className="bg-[#EAF3FF] font-semibold text-[#082B63]">
            {getInitials(entry.user.fullName)}
          </AvatarFallback>
        </Avatar>

        <div className="mt-4 space-y-2">
          <p className="text-lg font-semibold text-[#082B63]">{entry.user.fullName}</p>
          <Badge
            className={cn(
              "rounded-full border px-2.5 py-1 text-[10px] font-semibold shadow-none",
              getRoleBadgeClassName(entry.user.role),
            )}
          >
            {entry.roleLabel}
          </Badge>
          <p className="text-sm font-medium text-[#1F2937]/64">{contributionLabel}</p>
        </div>

        <div className="mt-4 rounded-[24px] border border-[#E9EEF5] bg-white/88 px-4 py-3 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#0B3F8C]/55">
            Reputation
          </p>
          <p className="mt-2 text-2xl font-semibold tracking-[-0.04em] text-[#082B63]">
            {entry.reputation.toLocaleString()}
          </p>
        </div>

        <div className="mt-4 flex flex-wrap justify-center gap-2">
          {entry.featuredTopics.slice(0, 3).map((topic) => (
            <Badge
              key={`${entry.user.id}-${topic}`}
              className={cn(
                "rounded-full border px-3 py-1 text-[10px] font-medium shadow-none",
                entry.rank === 1
                  ? "border-[#F6D5B5] bg-white/90 text-[#A35512]"
                  : "border-[#E9EEF5] bg-white/90 text-[#0B3F8C]",
              )}
            >
              {topic}
            </Badge>
          ))}
        </div>

        <div
          className={cn(
            "mt-5 w-full rounded-[24px] border px-4 py-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.22)]",
            styles.block,
            styles.blockPanel,
          )}
        >
          <div className="grid grid-cols-3 gap-3 text-left">
            {[
              { label: "Answers", value: entry.answersGiven },
              { label: "Accepted", value: entry.acceptedAnswers },
              { label: "Badges", value: entry.badgesEarned },
            ].map((item) => (
              <div
                key={`${entry.user.id}-${item.label}`}
                className="rounded-2xl bg-white/12 px-3 py-3 backdrop-blur-[1px]"
              >
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] opacity-80">
                  {item.label}
                </p>
                <p className="mt-2 text-lg font-semibold tracking-[-0.03em]">
                  {item.value}
                </p>
              </div>
            ))}
          </div>
          <div className="mt-3 flex items-center justify-between gap-3 rounded-2xl bg-white/10 px-3 py-2.5">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] opacity-80">
                Focus
              </p>
              <p className="mt-1 text-sm font-semibold">
                {entry.featuredTopics[0] ?? "Community"}
              </p>
            </div>
            <Badge
              className={cn(
                "rounded-full border px-3 py-1 text-[10px] font-semibold shadow-none",
                styles.skillChip,
              )}
            >
              {contributionLabel}
            </Badge>
          </div>
        </div>
      </div>
    </Link>
  );
}

function RankListRow({
  entry,
  currentUserId,
  metric,
}: {
  entry: LeaderboardEntry;
  currentUserId: string;
  metric: LeaderboardMetric;
}) {
  const href =
    entry.user.id === currentUserId ? "/profile" : `/users/${entry.user.username}`;

  return (
    <Link
      href={href}
      className={cn(
        "w-full rounded-[24px] border px-4 py-4 text-left transition duration-200 hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[color:rgb(11_63_140_/_0.14)] sm:px-5",
        entry.user.id === currentUserId
          ? "border-[#D7E6FB] bg-[linear-gradient(135deg,#F8FBFF_0%,#FFFFFF_100%)] shadow-[0_16px_36px_rgba(11,63,140,0.08)]"
          : "border-[#E9EEF5] bg-white shadow-sm",
      )}
    >
      <div className="flex flex-col gap-4 lg:grid lg:grid-cols-[56px_minmax(0,1.45fr)_repeat(5,minmax(0,0.72fr))] lg:items-center">
        <div className="flex items-center gap-3">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-[#F8FAFC] text-sm font-semibold text-[#082B63]">
            #{entry.rank}
          </span>
          {entry.user.id === currentUserId ? (
            <Badge className="rounded-full border-0 bg-[#0B3F8C] px-3 py-1 text-[10px] text-white shadow-none lg:hidden">
              You
            </Badge>
          ) : null}
        </div>

        <div className="flex min-w-0 items-center gap-3">
          <Avatar size="lg" className="size-12 after:border-[#E9EEF5]">
            <AvatarImage src={entry.user.profileImageUrl} alt={entry.user.fullName} />
            <AvatarFallback className="bg-[#EAF3FF] font-semibold text-[#082B63]">
              {getInitials(entry.user.fullName)}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <p className="truncate text-sm font-semibold text-[#082B63] sm:text-base">
                {entry.user.fullName}
              </p>
              <Badge
                className={cn(
                  "rounded-full border px-2.5 py-1 text-[10px] font-semibold shadow-none",
                  getRoleBadgeClassName(entry.user.role),
                )}
              >
                {entry.roleLabel}
              </Badge>
              {entry.user.id === currentUserId ? (
                <Badge className="hidden rounded-full border-0 bg-[#0B3F8C] px-3 py-1 text-[10px] text-white shadow-none lg:inline-flex">
                  You
                </Badge>
              ) : null}
            </div>
            <p className="mt-1 truncate text-sm text-[#1F2937]/64">{entry.title}</p>
          </div>
        </div>

        {[
          { label: metric === "reputation" ? "Points" : "Reputation", value: entry.reputation.toLocaleString() },
          { label: "Answers", value: String(entry.answersGiven) },
          { label: "Accepted", value: String(entry.acceptedAnswers) },
          { label: "Badges", value: String(entry.badgesEarned) },
          { label: "Questions", value: String(entry.questionsAsked) },
        ].map((item) => (
          <div key={`${entry.user.id}-${item.label}`} className="grid grid-cols-2 items-center gap-3 lg:block">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#0B3F8C]/55 lg:mb-1">
              {item.label}
            </p>
            <p className="text-sm font-semibold text-[#082B63] sm:text-base">{item.value}</p>
          </div>
        ))}
      </div>
    </Link>
  );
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
  const currentUserEntry =
    rankingEntries.find((entry) => entry.user.id === currentUser.id) ?? null;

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

        <section className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_320px] xl:items-start">
          <div className="rounded-[32px] border border-[#E9EEF5] bg-white px-4 py-5 shadow-sm sm:px-5 sm:py-6">
            {topThreeEntries.length > 0 ? (
              <div className="grid gap-4 lg:grid-cols-3 lg:items-end">
                {topThreeEntries
                  .slice()
                  .sort((left, right) => {
                    const order = { 2: 0, 1: 1, 3: 2 } as const;
                    return order[left.rank as 1 | 2 | 3] - order[right.rank as 1 | 2 | 3];
                  })
                  .map((entry) => (
                    <PodiumCard
                      key={entry.user.id}
                      entry={entry}
                      currentUserId={currentUser.id}
                    />
                  ))}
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

          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-1">
            <Card className="rounded-[28px] border border-[#E9EEF5] bg-white py-0 shadow-sm ring-0">
              <CardHeader className="border-b border-[#E9EEF5] px-5 py-5">
                <CardTitle className="text-lg font-semibold text-[#082B63]">Rewards</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 px-5 py-5">
                {rewardTiers.map((tier) => (
                  <div
                    key={tier.rank}
                    className="flex items-center gap-3 rounded-2xl border border-[#E9EEF5] bg-[#F8FAFC] px-4 py-3.5"
                  >
                    <span className={cn("h-9 w-2 rounded-full", tier.accent)} />
                    <span
                      className={cn(
                        "flex h-10 w-10 items-center justify-center rounded-2xl",
                        tier.iconWrap,
                      )}
                    >
                      <tier.icon size={18} weight="fill" />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-[#082B63]">{tier.rank}</p>
                      <p className="mt-1 text-sm text-[#1F2937]/66">{tier.reward}</p>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card className="rounded-[28px] border border-[#E9EEF5] bg-white py-0 shadow-sm ring-0">
              <CardHeader className="border-b border-[#E9EEF5] px-5 py-5">
                <CardTitle className="text-lg font-semibold text-[#082B63]">My Status</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 px-5 py-5">
                {currentUserEntry ? (
                  <>
                    <div className="flex items-center gap-3 rounded-[24px] border border-[#D7E6FB] bg-[linear-gradient(135deg,#F8FBFF_0%,#FFFFFF_100%)] px-4 py-4">
                      <Avatar size="lg" className="size-14 after:border-[#D7E6FB]">
                        <AvatarImage src={currentUser.profileImageUrl} alt={currentUser.fullName} />
                        <AvatarFallback className="bg-[#EAF3FF] font-semibold text-[#082B63]">
                          {getInitials(currentUser.fullName)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-[#082B63]">
                          {currentUser.fullName}
                        </p>
                        <p className="mt-1 text-sm text-[#1F2937]/64">#{currentUserEntry.rank} in community</p>
                        <div className="mt-2 inline-flex items-center gap-2 rounded-full bg-[#EAF3FF] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#0B3F8C]">
                          <TrendUp size={12} weight="bold" />
                          {currentUserEntry.trendPoints >= 0 ? "+" : ""}
                          {currentUserEntry.trendPoints} recent points
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      {[
                        { label: "Points", value: currentUserEntry.reputation.toLocaleString() },
                        { label: "Answers", value: String(currentUserEntry.answersGiven) },
                        { label: "Accepted", value: String(currentUserEntry.acceptedAnswers) },
                        { label: "Badges", value: String(currentUserEntry.badgesEarned) },
                      ].map((item) => (
                        <div
                          key={item.label}
                          className="rounded-2xl border border-[#E9EEF5] bg-[#F8FAFC] px-4 py-3"
                        >
                          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#0B3F8C]/56">
                            {item.label}
                          </p>
                          <p className="mt-2 text-lg font-semibold text-[#082B63]">{item.value}</p>
                        </div>
                      ))}
                    </div>
                    <div className="rounded-2xl border border-[#E9EEF5] bg-[#F8FAFC] px-4 py-3.5">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#0B3F8C]/56">
                        Progress Hint
                      </p>
                      <p className="mt-2 text-sm leading-6 text-[#1F2937]/70">
                        Earn more accepted answers to climb the ranking.
                      </p>
                    </div>
                  </>
                ) : (
                  <p className="text-sm leading-7 text-[#1F2937]/66">
                    Join more conversations to start climbing the leaderboard.
                  </p>
                )}
              </CardContent>
            </Card>
          </div>
        </section>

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
          <CardContent className="space-y-4 px-5 py-5 sm:px-6">
            {visibleEntries.length > 0 ? (
              visibleEntries.map((entry) => (
                <RankListRow
                  key={entry.user.id}
                  entry={entry}
                  currentUserId={currentUser.id}
                  metric={metric}
                />
              ))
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
