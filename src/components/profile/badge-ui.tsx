"use client";

import {
  ChatsCircle,
  Compass,
  Medal,
  Question,
  SealCheck,
  ShieldCheck,
  Sparkle,
  Trophy,
  UserCirclePlus,
  UsersThree,
} from "@phosphor-icons/react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { MockBadge, MockBadgeRarity } from "@/data/mock-badges";
import type { ReputationEvent } from "@/store/use-reputation-store";
import { cn } from "@/lib/utils";

function getBadgeRarityMeta(rarity: MockBadgeRarity) {
  if (rarity === "legendary") {
    return {
      badgeClassName: "bg-[#FFF4E8] text-[#A24B00] border-[#F6D5B5]",
      accentClassName: "from-[#F58220] to-[#F5A24A]",
      label: "Legendary",
    };
  }

  if (rarity === "epic") {
    return {
      badgeClassName: "bg-[#FFF8F1] text-[#AF5C14] border-[#F3E0CC]",
      accentClassName: "from-[#F58220] to-[#F6D5B5]",
      label: "Epic",
    };
  }

  if (rarity === "rare") {
    return {
      badgeClassName: "bg-[#EAF3FF] text-[#0B3F8C] border-[#D7E6FB]",
      accentClassName: "from-[#0B3F8C] to-[#1E73BE]",
      label: "Rare",
    };
  }

  return {
    badgeClassName: "bg-[#F8FAFC] text-[#082B63] border-[#E9EEF5]",
    accentClassName: "from-[#082B63] to-[#6FA8DC]",
    label: "Common",
  };
}

export function getBadgeIcon(icon?: string) {
  switch (icon) {
    case "question":
      return <Question size={18} weight="fill" />;
    case "compass":
      return <Compass size={18} weight="fill" />;
    case "chat":
      return <ChatsCircle size={18} weight="fill" />;
    case "chat-check":
      return <Sparkle size={18} weight="fill" />;
    case "seal-check":
      return <SealCheck size={18} weight="fill" />;
    case "medal":
      return <Medal size={18} weight="fill" />;
    case "trophy":
      return <Trophy size={18} weight="fill" />;
    case "users":
      return <UserCirclePlus size={18} weight="fill" />;
    case "users-three":
      return <UsersThree size={18} weight="fill" />;
    case "shield-check":
      return <ShieldCheck size={18} weight="fill" />;
    default:
      return <Sparkle size={18} weight="fill" />;
  }
}

export function BadgePill({ badge }: { badge: MockBadge }) {
  const rarityMeta = getBadgeRarityMeta(badge.rarity);

  return (
    <Badge
      className={cn(
        "rounded-full border px-3 py-1 text-[11px] font-semibold shadow-none",
        rarityMeta.badgeClassName,
      )}
    >
      {badge.name}
    </Badge>
  );
}

export function BadgeCard({
  badge,
  earnedAt,
  earned,
}: {
  badge: MockBadge;
  earnedAt?: string;
  earned: boolean;
}) {
  const rarityMeta = getBadgeRarityMeta(badge.rarity);

  return (
    <Card
      className={cn(
        "overflow-hidden rounded-2xl border py-0 shadow-sm ring-0 transition duration-200",
        earned
          ? "border-[#DCE7F5] bg-white hover:-translate-y-0.5 hover:shadow-md"
          : "border-dashed border-[#E7EEF8] bg-[#FCFDFE] opacity-90",
      )}
    >
      <div className={cn("h-1.5 w-full bg-gradient-to-r", rarityMeta.accentClassName)} />
      <CardContent className="space-y-4 px-4 py-4">
        <div className="flex items-start justify-between gap-3">
          <div
            className={cn(
              "flex h-11 w-11 items-center justify-center rounded-2xl",
              earned ? "bg-[#EAF3FF] text-[#0B3F8C]" : "bg-[#F1F5F9] text-[#94A3B8]",
            )}
          >
            {getBadgeIcon(badge.icon)}
          </div>
          <Badge
            className={cn(
              "rounded-full border px-2.5 py-1 text-[10px] font-semibold shadow-none",
              rarityMeta.badgeClassName,
            )}
          >
            {rarityMeta.label}
          </Badge>
        </div>

        <div className="space-y-2">
          <p className="text-sm font-semibold text-[#082B63]">{badge.name}</p>
          <p className="text-xs leading-6 text-[#1F2937]/66">{badge.description}</p>
        </div>

        <div className="flex items-center justify-between gap-3 text-xs">
          <span className="font-medium text-[#0B3F8C]">
            +{badge.pointsReward ?? 0} pts
          </span>
          <span className="text-[#1F2937]/52">
            {earned && earnedAt
              ? `Earned ${new Intl.DateTimeFormat("en-US", {
                  month: "short",
                  day: "numeric",
                }).format(new Date(earnedAt))}`
              : "Not earned yet"}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}

export function ReputationSummaryCard({
  reputation,
  badgeCount,
  questionsAsked,
  answersGiven,
  acceptedAnswers,
  groupsCreated,
  messagesSent,
}: {
  reputation: number;
  badgeCount: number;
  questionsAsked: number;
  answersGiven: number;
  acceptedAnswers: number;
  groupsCreated: number;
  messagesSent: number;
}) {
  return (
    <Card className="rounded-2xl border border-[#E9EEF5] bg-white py-0 shadow-sm ring-0">
      <CardHeader className="border-b border-[#E9EEF5] px-6 py-5">
        <CardTitle className="text-lg font-semibold text-[#082B63]">
          Reputation Summary
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4 px-6 py-5">
        <div className="rounded-3xl border border-[#D7E6FB] bg-[linear-gradient(135deg,#EAF3FF_0%,#FFFFFF_100%)] px-5 py-5">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#0B3F8C]/60">
            Current Reputation
          </p>
          <p className="mt-2 text-4xl font-bold tracking-[-0.05em] text-[#082B63]">
            {reputation.toLocaleString()}
            <span className="ml-2 text-base font-semibold text-[#1E73BE]">pts</span>
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Badge className="rounded-full border-0 bg-white px-3 py-1 text-[#0B3F8C] shadow-sm">
              {badgeCount} badges
            </Badge>
            <Badge className="rounded-full border-0 bg-white px-3 py-1 text-[#0B3F8C] shadow-sm">
              {acceptedAnswers} accepted
            </Badge>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {[
            { label: "Questions", value: questionsAsked },
            { label: "Answers", value: answersGiven },
            { label: "Accepted", value: acceptedAnswers },
            { label: "Groups", value: groupsCreated },
            { label: "Messages", value: messagesSent },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-2xl border border-[#E9EEF5] bg-[#F8FAFC] px-4 py-3"
            >
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#0B3F8C]/55">
                {item.label}
              </p>
              <p className="mt-2 text-xl font-semibold text-[#082B63]">{item.value}</p>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

export function ReputationActivityItem({ event }: { event: ReputationEvent }) {
  const positive = event.points > 0;

  return (
    <div className="flex items-start gap-3 rounded-2xl border border-[#E9EEF5] bg-white px-4 py-4">
      <div
        className={cn(
          "flex h-10 w-10 items-center justify-center rounded-2xl",
          positive ? "bg-[#EAF3FF] text-[#0B3F8C]" : "bg-[#F8FAFC] text-[#64748B]",
        )}
      >
        {positive ? <Sparkle size={18} weight="fill" /> : <ChatsCircle size={18} weight="fill" />}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-3">
          <p className="truncate text-sm font-semibold text-[#082B63]">{event.description}</p>
          <span className="shrink-0 text-sm font-semibold text-[#0B3F8C]">
            {event.points > 0 ? `+${event.points}` : event.points} pts
          </span>
        </div>
        <p className="mt-1 text-xs text-[#1F2937]/52">
          {new Intl.DateTimeFormat("en-US", {
            month: "short",
            day: "numeric",
            hour: "numeric",
            minute: "2-digit",
          }).format(new Date(event.createdAt))}
        </p>
      </div>
    </div>
  );
}
