"use client";

import {
  ChatsCircle,
  Code,
  Lightning,
  SealCheck,
  Star,
  UsersThree,
} from "@phosphor-icons/react";
import Link from "next/link";
import { DotPattern } from "@/components/landing/DotPattern";
import { CortexLogo } from "@/components/shared/CortexLogo";

const supportItems = [
  {
    title: "Trusted Answers",
    description: "Verified instructor guidance inside active student discussions.",
    icon: SealCheck,
  },
  {
    title: "Structured Growth",
    description: "Lessons, challenges, and reputation built into one learning flow.",
    icon: Lightning,
  },
  {
    title: "Community Support",
    description: "Ask questions, follow topics, and learn with classmates.",
    icon: UsersThree,
  },
];

const feedItems = [
  {
    title: "How do I structure a better question?",
    meta: "Community Feed",
    icon: ChatsCircle,
    accent: "text-[#1E73BE]",
  },
  {
    title: "Accepted answer with instructor notes",
    meta: "Trusted Answers",
    icon: SealCheck,
    accent: "text-[#F58220]",
  },
  {
    title: "Challenge streak updated",
    meta: "Learning Progress",
    icon: Star,
    accent: "text-[#6FA8DC]",
  },
];

export function AuthBrandPanel() {
  return (
    <aside className="relative hidden h-screen overflow-hidden bg-[linear-gradient(160deg,#082B63_0%,#0B3F8C_52%,#1E73BE_100%)] text-white lg:flex lg:flex-col">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(245,162,74,0.24),transparent_26%),radial-gradient(circle_at_bottom_left,rgba(111,168,220,0.2),transparent_30%)]" />
      <div className="pointer-events-none absolute left-12 top-16 h-40 w-40 rounded-full bg-white/8 blur-3xl" />
      <div className="pointer-events-none absolute bottom-16 right-16 h-56 w-56 rounded-full bg-[#F58220]/12 blur-3xl" />
      <div className="pointer-events-none absolute right-[10%] top-[18%] h-28 w-36 rounded-[2rem] border border-white/14 bg-white/8 rotate-6" />
      <div className="pointer-events-none absolute left-[9%] top-[24%] h-20 w-20 rounded-3xl bg-white/8 rotate-12" />
      <div className="pointer-events-none absolute left-[14%] top-[22%] flex h-14 w-14 items-center justify-center rounded-2xl border border-white/14 bg-white/10 text-white/90 shadow-sm rotate-[-8deg]">
        <ChatsCircle size={22} weight="fill" />
      </div>
      <div className="pointer-events-none absolute right-[18%] top-[40%] flex h-14 w-14 items-center justify-center rounded-2xl border border-white/14 bg-white/10 text-white/90 shadow-sm rotate-[10deg]">
        <Code size={22} weight="fill" />
      </div>
      <DotPattern className="absolute left-12 top-14 opacity-70" />
      <DotPattern className="absolute bottom-14 right-14 opacity-55" />

      <div className="relative z-10 flex h-full w-full flex-col px-12 pt-10 pb-14 xl:px-16 xl:pt-12 xl:pb-16">
        <div className="shrink-0">
          <Link href="/" className="inline-flex items-center gap-3">
            <CortexLogo variant="auth" theme="light" size="md" />
          </Link>
        </div>

        <div className="relative mx-auto flex w-full max-w-[32rem] flex-1 items-center justify-center py-6">
          <div className="pointer-events-none absolute inset-x-14 top-1/2 h-56 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.14),transparent_72%)] blur-3xl" />
          <div className="relative w-full max-w-[26rem] rounded-[2rem] border border-white/14 bg-white/10 p-4 shadow-[0_30px_80px_rgba(0,0,0,0.16)] backdrop-blur">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-white/90">
                  Cortex Community
                </p>
                <p className="mt-1 text-xs uppercase tracking-[0.18em] text-white/55">
                  Student Feed
                </p>
              </div>
              <div className="flex items-center gap-2 rounded-full border border-white/14 bg-white/10 px-3 py-1 text-xs font-semibold text-white/82">
                <Lightning size={14} weight="fill" />
                Live
              </div>
            </div>

            <div className="mt-4 space-y-2.5">
              {feedItems.map((item) => {
                const Icon = item.icon;

                return (
                  <div
                    key={item.title}
                    className="rounded-2xl border border-white/12 bg-white/10 p-3.5"
                  >
                    <div className="flex items-start gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-white/12">
                        <Icon size={20} weight="fill" className={item.accent} />
                      </div>
                      <div>
                        <p className="text-xs font-bold uppercase tracking-[0.18em] text-white/55">
                          {item.meta}
                        </p>
                        <p className="mt-2 text-sm font-semibold text-white">
                          {item.title}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="pointer-events-none absolute left-0 top-[24%] hidden rotate-[-6deg] items-center gap-2 rounded-2xl border border-white/14 bg-white/12 px-4 py-2.5 text-white/90 shadow-sm backdrop-blur xl:flex">
            <SealCheck size={18} weight="fill" />
            <span className="text-sm font-semibold">Instructor-backed</span>
          </div>
          <div className="pointer-events-none absolute right-0 bottom-[20%] hidden rotate-[6deg] items-center gap-2 rounded-2xl border border-white/14 bg-white/12 px-4 py-2.5 text-white/90 shadow-sm backdrop-blur xl:flex">
            <UsersThree size={18} weight="fill" />
            <span className="text-sm font-semibold">Student-first</span>
          </div>
        </div>

        <div className="shrink-0 w-full max-w-[680px] space-y-5 pb-8">
          <h1 className="max-w-[34rem] text-4xl font-black leading-tight tracking-tight text-white xl:text-5xl">
            Learn together,
            <br />
            <span className="bg-gradient-to-r from-[#F58220] to-[#F5A24A] bg-clip-text text-transparent">
              grow faster.
            </span>
          </h1>
          <p className="mt-4 max-w-[38rem] text-sm leading-7 text-white/80 xl:text-base">
            Everything you need to ask better questions, get trusted answers,
            and build real skills with a focused learning community.
          </p>

          <div className="grid w-full max-w-[680px] gap-4 pb-6 lg:grid-cols-3">
            {supportItems.map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur"
                >
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-white/14">
                      <Icon size={18} weight="fill" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold">{item.title}</p>
                      <p className="mt-1.5 text-xs leading-5 text-white/72 xl:text-sm xl:leading-6">
                        {item.description}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </aside>
  );
}
