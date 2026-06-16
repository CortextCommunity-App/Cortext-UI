"use client";

import {
  ChatCircleDots,
  ChatsCircle,
  SealCheck,
  Trophy,
} from "@phosphor-icons/react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function HeroVisual() {
  return (
    <div className="relative mx-auto w-full max-w-[560px]">
      <div className="absolute inset-x-10 top-6 h-72 rounded-full bg-[radial-gradient(circle,rgba(111,168,220,0.35),transparent_65%)] blur-3xl" />
      <div className="relative grid gap-4">
        <Card className="rounded-[30px] border border-[var(--color-light-gray)] bg-white py-0 shadow-[0_30px_60px_rgba(8,43,99,0.10)] ring-0">
          <CardHeader className="flex flex-row items-start justify-between gap-4 px-6 pt-6">
            <div>
              <Badge className="border-0 bg-[color:rgb(11_63_140_/_0.08)] text-[var(--color-primary-blue)]">
                Questions Feed
              </Badge>
              <CardTitle className="mt-4 text-xl text-[var(--color-deep-navy)]">
                Why does database normalization reduce update anomalies?
              </CardTitle>
            </div>
            <div className="rounded-2xl bg-[var(--color-page-background)] p-3 text-[var(--color-primary-blue)]">
              <ChatsCircle size={28} weight="fill" />
            </div>
          </CardHeader>
          <CardContent className="space-y-4 px-6 pb-6 pt-0">
            <p className="text-sm leading-6 text-[var(--color-section-title)]">
              I understand the idea of breaking tables apart, but I want a clearer explanation of how it prevents repeated edits from causing inconsistent records.
            </p>
            <div className="flex flex-wrap gap-2">
              {["JavaScript", "Database", "Networking"].map((topic) => (
                <Badge
                  key={topic}
                  className="border-0 bg-[var(--color-light-gray)] text-[var(--color-primary-blue)]"
                >
                  {topic}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>

        <div className="grid gap-4 md:grid-cols-[1.2fr_0.8fr]">
          <Card className="rounded-[28px] border border-[var(--color-light-gray)] bg-white py-0 shadow-sm ring-0">
            <CardContent className="space-y-4 px-6 py-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 text-[var(--color-deep-navy)]">
                    <SealCheck size={20} weight="fill" className="text-[var(--color-primary-orange)]" />
                    <span className="text-sm font-semibold">Instructor Verified</span>
                  </div>
                  <p className="mt-3 text-sm leading-6 text-[var(--color-section-title)]">
                    Normalize repeated groups into related tables so each fact is edited in one place only. That reduces conflicting updates across duplicated rows.
                  </p>
                </div>
                <div className="rounded-2xl bg-[color:rgb(245_130_32_/_0.10)] p-3 text-[var(--color-primary-orange)]">
                  <ChatCircleDots size={24} weight="fill" />
                </div>
              </div>
              <div className="flex items-center gap-3 rounded-2xl bg-[var(--color-page-background)] px-4 py-3">
                <Trophy size={20} weight="fill" className="text-[var(--color-primary-blue)]" />
                <p className="text-sm font-medium text-[var(--color-deep-navy)]">
                  +35 reputation earned from helpful answers this week
                </p>
              </div>
            </CardContent>
          </Card>

          <div className="grid gap-4">
            <Card className="rounded-[26px] border border-[var(--color-light-gray)] bg-[linear-gradient(180deg,#FFFFFF_0%,#F8FAFC_100%)] py-0 shadow-sm ring-0">
              <CardContent className="px-5 py-5">
                <p className="text-sm font-semibold text-[var(--color-deep-navy)]">
                  Reputation
                </p>
                <p className="mt-2 text-3xl font-semibold tracking-[-0.04em] text-[var(--color-primary-blue)]">
                  1,280
                </p>
              </CardContent>
            </Card>
            <Card className="rounded-[26px] border border-[var(--color-light-gray)] bg-white py-0 shadow-sm ring-0">
              <CardContent className="px-5 py-5">
                <p className="text-sm font-semibold text-[var(--color-deep-navy)]">
                  New Message
                </p>
                <p className="mt-3 text-sm leading-6 text-[var(--color-section-title)]">
                  “I added a simple ERD example for your database question. Check the instructor reply.”
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
