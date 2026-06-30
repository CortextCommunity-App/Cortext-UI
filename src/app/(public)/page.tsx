"use client";

import Image from "next/image";
import Link from "next/link";
import { ChatCircleDots, ChatsCircle, Code, SealCheck } from "@phosphor-icons/react";
import { AnswersShowcaseSection } from "@/components/landing/AnswersShowcaseSection";
import { BuildSection } from "@/components/landing/BuildSection";
import { CodingChallengesSection } from "@/components/landing/CodingChallengesSection";
import { DotPattern } from "@/components/landing/DotPattern";
import { FaqSection } from "@/components/landing/FaqSection";
import { FeatureSection } from "@/components/landing/FeatureSection";
import { Footer } from "@/components/landing/Footer";
import { LandingNavbar } from "@/components/landing/LandingNavbar";
import { QuestionsPreviewSection } from "@/components/landing/QuestionsPreviewSection";
import { StatsSection } from "@/components/landing/StatsSection";
import { TeamSection } from "@/components/landing/TeamSection";
import { TestimonialsSection } from "@/components/landing/TestimonialsSection";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      <LandingNavbar />

      <main className="min-h-screen bg-white">
        <section className="px-4 pb-20 pt-12 text-center sm:px-6 sm:pb-24 sm:pt-16">
          <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[40px] px-2 py-2">
            <div className="pointer-events-none absolute left-1/2 top-24 h-44 w-[min(28rem,90vw)] -translate-x-1/2 rounded-full bg-[#F58220]/10 blur-3xl" />
            <div className="pointer-events-none absolute left-[14%] top-28 h-28 w-28 rounded-full bg-[#6FA8DC]/10 blur-3xl" />
            <div className="pointer-events-none absolute right-[12%] top-48 h-32 w-32 rounded-[2rem] border border-[#E9EEF5] bg-white/70 shadow-sm rotate-6" />
            <div className="pointer-events-none absolute right-[19%] top-[16rem] hidden h-28 w-36 rounded-[2rem] border border-[#E9EEF5] bg-white/60 shadow-sm rotate-6 lg:block" />
            <div className="pointer-events-none absolute left-[10%] top-[23rem] h-20 w-20 rounded-3xl bg-[#6FA8DC]/10 rotate-12" />
            <div className="pointer-events-none absolute right-[16%] top-[22rem] flex h-16 w-16 items-center justify-center rounded-3xl border border-[#E9EEF5] bg-[#F8FAFC]/90 text-[#0B3F8C] shadow-sm -rotate-6">
              <ChatsCircle size={24} weight="fill" />
            </div>
            <div className="pointer-events-none absolute left-[18%] top-[11rem] flex h-14 w-14 items-center justify-center rounded-2xl border border-[#E9EEF5] bg-white/85 text-[#1E73BE] shadow-sm rotate-[-8deg]">
              <ChatCircleDots size={20} weight="fill" />
            </div>
            <div className="pointer-events-none absolute right-[24%] top-[10.5rem] flex h-14 w-14 items-center justify-center rounded-2xl border border-[#E9EEF5] bg-white/85 text-[#F58220] shadow-sm rotate-[10deg]">
              <Code size={20} weight="fill" />
            </div>
            <div className="pointer-events-none absolute left-[24%] top-[28rem] flex h-14 w-14 items-center justify-center rounded-2xl border border-[#E9EEF5] bg-white/85 text-[#0B3F8C] shadow-sm rotate-[8deg]">
              <SealCheck size={20} weight="fill" />
            </div>
            <DotPattern className="absolute left-[6%] top-24 opacity-80" />
            <DotPattern className="absolute right-[7%] top-36 opacity-70" />
            <DotPattern className="absolute right-[18%] bottom-20 opacity-70" />

            <div className="relative z-10 mx-auto max-w-4xl">
              <Badge className="border-0 bg-[color:rgb(11_63_140_/_0.08)] px-4 py-1.5 text-[var(--color-primary-blue)]">
                Cortex Community
              </Badge>
              <h1 className="mx-auto mt-8 max-w-5xl text-center text-4xl font-black leading-[0.98] tracking-[-0.04em] text-[#082B63] sm:text-5xl md:text-7xl lg:text-8xl">
                Building your next{" "}
                <span className="bg-gradient-to-r from-[#F58220] to-[#F5A24A] bg-clip-text text-transparent">
                  learning move
                </span>
                .
              </h1>
              <p className="mx-auto mt-6 max-w-3xl text-lg leading-8 text-[#1F2937]/70">
                A student-first community where learners ask questions, get
                trusted answers, follow topics, and grow through lessons and
                coding challenges.
              </p>
              <div className="mt-8 flex flex-col items-center justify-center gap-3 min-[380px]:flex-row min-[380px]:flex-wrap sm:gap-4">
                <Button
                  asChild
                  className="rounded-xl bg-[#0B3F8C] px-7 py-3 font-semibold !text-white shadow-sm transition hover:bg-[#082B63] hover:!text-white"
                >
                  <Link href="/register">Get Started</Link>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  className="rounded-xl border border-[#E9EEF5] bg-white px-7 py-3 font-semibold text-[#1F2937] shadow-sm transition hover:bg-[rgb(233_238_245_/_0.6)] hover:text-[#1F2937]"
                >
                  <Link href="/questions">Browse Questions</Link>
                </Button>
              </div>

              <div className="relative mt-6 flex justify-center">
                <div className="pointer-events-none absolute top-8 h-64 w-64 rounded-full bg-[radial-gradient(circle,rgba(111,168,220,0.26),transparent_70%)] blur-3xl sm:h-80 sm:w-80" />
                <div className="pointer-events-none absolute top-20 h-40 w-[min(28rem,90vw)] rounded-full bg-[radial-gradient(circle,rgba(30,115,190,0.14),transparent_70%)] blur-3xl" />
                <div className="pointer-events-none absolute bottom-12 h-44 w-44 rounded-full bg-[radial-gradient(circle,rgba(245,130,32,0.14),transparent_70%)] blur-2xl sm:h-52 sm:w-52" />
                <div className="pointer-events-none absolute left-[24%] top-10 h-6 w-6 rounded-full bg-[#F6D5B5]/50 blur-sm" />
                <div className="pointer-events-none absolute right-[26%] bottom-16 h-10 w-10 rounded-full bg-[#6FA8DC]/20 blur-md" />
                <div className="pointer-events-none absolute left-[18%] top-[40%] z-0 hidden rotate-[-4deg] items-center gap-2 rounded-2xl border border-[#E9EEF5] bg-white/90 px-4 py-3 text-[#1F2937] shadow-sm backdrop-blur md:flex">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#082B63] text-xs font-bold tracking-[0.12em] text-white">
                    N
                  </span>
                  <span className="text-sm font-semibold">Next.js</span>
                </div>
                <div className="pointer-events-none absolute right-[17%] top-[48%] z-0 hidden rotate-[4deg] items-center gap-2 rounded-2xl border border-[#E9EEF5] bg-white/90 px-4 py-3 text-[#1F2937] shadow-sm backdrop-blur md:flex">
                  <Image
                    src="/Spring_Boot.png"
                    alt="Spring Boot logo"
                    width={26}
                    height={26}
                    className="h-[26px] w-[26px] object-contain"
                  />
                  <span className="text-sm font-semibold">Spring Boot</span>
                </div>
                <div className="pointer-events-none absolute right-[20%] top-[36%] z-0 hidden rotate-[-3deg] items-center gap-2 rounded-2xl border border-[#E9EEF5] bg-white/90 px-4 py-3 text-[#1F2937] shadow-sm backdrop-blur md:flex">
                  <Image
                    src="/Docker-Logo.png"
                    alt="Docker logo"
                    width={30}
                    height={30}
                    className="h-[30px] w-[30px] object-contain"
                  />
                  <span className="text-sm font-semibold">Docker</span>
                </div>
                <Image
                  src="/person_stand-landingpage.png"
                  alt="Cortex Community learner"
                  width={420}
                  height={520}
                  priority
                  className="relative h-[360px] w-auto object-contain md:h-[420px]"
                />
              </div>
            </div>
          </div>
        </section>

        <StatsSection />
        <FeatureSection />
        <QuestionsPreviewSection />
        <AnswersShowcaseSection />
        <CodingChallengesSection />
        <BuildSection />
        <TestimonialsSection />
        <TeamSection />
        <FaqSection />
      </main>

      <Footer />
    </div>
  );
}
