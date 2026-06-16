'use client'

import {
  ChatCircleDots,
  Question,
  Star,
  Trophy,
} from "@phosphor-icons/react/dist/ssr";
import { Card, CardContent } from "@/components/ui/card";
import type { ProfileStat } from "./types";
import { useEffect } from "react";
import { useReputationStore } from "@/store/use-reputation-store";

type ProfileStatsProps = {
  stats: ProfileStat[];
  userId?: string;
};

const statIcons = [Question, ChatCircleDots, Star, Trophy];

export function ProfileStats({ stats, userId }: ProfileStatsProps) {
  const hasHydrated = useReputationStore((state) => state.hasHydrated);
  useReputationStore((state) => (userId ? state.userStates[userId] : undefined));

  useEffect(() => {
    useReputationStore.persist.rehydrate();
  }, []);

  const dynamicStats =
    userId && hasHydrated ? useReputationStore.getState().getUserStats(userId) : null;
  const displayStats =
    !dynamicStats
      ? stats
      : stats.map((stat) => {
          if (stat.label === "Questions Asked") {
            return { ...stat, value: String(dynamicStats.questionsAsked) };
          }

          if (stat.label === "Answers Given") {
            return { ...stat, value: String(dynamicStats.answersGiven) };
          }

          if (stat.label === "Reputation") {
            return { ...stat, value: String(dynamicStats.reputation) };
          }

          if (stat.label === "Badges Earned") {
            return { ...stat, value: String(dynamicStats.badgesEarned) };
          }

          return stat;
        });

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {displayStats.map((stat, index) => {
        const Icon = statIcons[index] ?? Star;
        const accent =
          index === 0
            ? "from-[#0B3F8C] to-[#1E73BE]"
            : index === 1
              ? "from-[#1E73BE] to-[#6FA8DC]"
              : index === 2
                ? "from-[#082B63] to-[#0B3F8C]"
                : "from-[#F58220] to-[#F5A24A]";

        return (
          <Card
            key={stat.label}
            className="group overflow-hidden rounded-2xl border border-[#E9EEF5] bg-white py-0 shadow-sm ring-0 transition-all duration-200 ease-out hover:-translate-y-1 hover:shadow-lg motion-reduce:transition-none motion-reduce:hover:transform-none"
          >
            <div className={`h-1.5 w-full bg-gradient-to-r ${accent}`} />
            <CardContent className="flex items-start justify-between px-5 py-5">
              <div className="space-y-2">
                <p className="text-3xl font-bold tracking-[-0.04em] text-[#082B63]">
                  {stat.value}
                </p>
                <p className="text-sm font-medium text-[#1F2937]/68">{stat.label}</p>
                <p className="text-xs uppercase tracking-[0.18em] text-[#0B3F8C]/45">
                  Cortex metric
                </p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EAF3FF] text-[#0B3F8C] shadow-sm transition-transform duration-200 ease-out group-hover:scale-105">
                <Icon size={22} weight="duotone" />
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
