"use client";

import Link from "next/link";
import { ArrowRight, CheckCircle2, Award, ThumbsUp, MessageSquare, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-white via-slate-50/50 to-white pt-16 pb-24 sm:pt-20 sm:pb-32">
      {/* Subtle Background Glow */}
      <div
        className="pointer-events-none absolute left-1/2 top-12 h-[380px] w-[min(760px,95vw)] -translate-x-1/2 rounded-full bg-gradient-to-tr from-blue-100/50 via-sky-50/40 to-orange-50/30 blur-3xl"
        aria-hidden="true"
      />

      {/* Main Content Container */}
      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 text-center">
        {/* Eyebrow Pill */}
        <div className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50/80 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-[#0B3F8C] shadow-2xs">
          <span className="h-2 w-2 rounded-full bg-[#0B3F8C]" />
          <span>Cortex Community</span>
        </div>

        {/* Centered H1 Headline */}
        <h1 className="mx-auto mt-6 max-w-4xl text-balance text-4xl font-black leading-[1.05] tracking-[-0.03em] text-[#082B63] sm:text-5xl md:text-6xl lg:text-7xl">
          Building your next{" "}
          <span className="bg-gradient-to-r from-[#F58220] to-[#F5A24A] bg-clip-text text-transparent">
            learning move
          </span>
          .
        </h1>

        {/* Centered Subtitle */}
        <p className="mx-auto mt-6 max-w-2xl text-balance text-base leading-relaxed text-slate-600 sm:text-lg">
          A student-first community where learners ask questions, get trusted answers, follow topics, and grow together.
        </p>

        {/* Centered CTA Buttons */}
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-4">
          <Button
            asChild
            className="h-11 rounded-xl bg-[#0B3F8C] px-7 font-semibold !text-white shadow-sm transition hover:bg-[#082B63] hover:!text-white"
          >
            <Link href="/register" className="inline-flex items-center gap-2">
              <span>Get Started</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
          <Button
            asChild
            variant="outline"
            className="h-11 rounded-xl border border-slate-200 bg-white px-7 font-semibold text-slate-700 shadow-xs transition hover:bg-slate-50 hover:text-slate-900"
          >
            <Link href="/questions">Browse Questions</Link>
          </Button>
        </div>

        {/* Task 1: Clean Static Preview of the Cortex UI */}
        <div className="relative mx-auto mt-14 sm:mt-16 w-full max-w-4xl text-left">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-3 sm:p-5 shadow-xl shadow-slate-200/50">
            {/* Top Window Header Bar */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full bg-rose-400/80" />
                <span className="h-3 w-3 rounded-full bg-amber-400/80" />
                <span className="h-3 w-3 rounded-full bg-emerald-400/80" />
                <span className="ml-2 font-mono text-xs text-slate-400">cortex.community/feed</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 border border-emerald-200/60">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Live Community Feed
                </span>
              </div>
            </div>

            {/* Question Card Component Preview */}
            <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-4 sm:p-6 transition hover:border-slate-200">
              {/* Question Header: Author + Meta */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#0B3F8C] text-sm font-bold text-white shadow-xs">
                    SK
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-slate-900 text-sm sm:text-base">Sarah Kim</span>
                      <span className="rounded-full bg-slate-200/80 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                        Student
                      </span>
                    </div>
                    <p className="text-xs text-slate-500">asked 2 hours ago in Architecture</p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-[#0B3F8C] border border-blue-100">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#0B3F8C]" />
                  Instructor Verified
                </span>
              </div>

              {/* Question Title & Snippet */}
              <h3 className="mt-4 text-lg sm:text-xl font-bold text-[#082B63]">
                Why does database normalization reduce update anomalies in microservices?
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                When decomposing monolithic databases into service boundaries, I want to understand how third normal form (3NF) minimizes redundant write anomalies across event-driven systems...
              </p>

              {/* Tags Row */}
              <div className="mt-4 flex flex-wrap gap-2">
                <span className="rounded-lg bg-white px-2.5 py-1 text-xs font-medium text-slate-600 border border-slate-200/60 shadow-2xs">
                  Database
                </span>
                <span className="rounded-lg bg-white px-2.5 py-1 text-xs font-medium text-slate-600 border border-slate-200/60 shadow-2xs">
                  Microservices
                </span>
                <span className="rounded-lg bg-white px-2.5 py-1 text-xs font-medium text-slate-600 border border-slate-200/60 shadow-2xs">
                  PostgreSQL
                </span>
                <span className="rounded-lg bg-white px-2.5 py-1 text-xs font-medium text-slate-600 border border-slate-200/60 shadow-2xs">
                  Spring Boot
                </span>
              </div>

              {/* Nested Accepted Instructor Solution Preview */}
              <div className="mt-5 rounded-xl border border-blue-100 bg-white p-4 shadow-2xs">
                <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-orange-500 text-xs font-bold text-white">
                      DR
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-bold text-slate-900">Dr. Alex Vance</span>
                        <span className="rounded bg-orange-50 px-1.5 py-0.5 text-[10px] font-semibold text-orange-600">
                          Instructor
                        </span>
                      </div>
                      <span className="text-[11px] text-slate-500">Accepted solution • 45m ago</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 text-xs font-semibold text-[#0B3F8C]">
                    <Award className="h-4 w-4 text-orange-500" />
                    <span>+35 Rep</span>
                  </div>
                </div>

                <p className="mt-3 text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Normalize repeated groups into dedicated aggregate roots. This guarantees that each business invariant is modified in a single transaction boundary, eliminating stale replicas.
                </p>

                {/* Lightweight Code Snippet inside Solution */}
                <div className="mt-3 overflow-x-auto rounded-lg bg-slate-900 p-3 font-mono text-xs text-slate-200">
                  <span className="text-purple-400">const</span>{" "}
                  <span className="text-sky-300">aggregate</span> ={" "}
                  <span className="text-purple-400">await</span>{" "}
                  <span className="text-emerald-300">cortex.domains.normalize</span>
                  <span className="text-slate-300">({"{"} </span>
                  <span className="text-amber-300">level</span>: <span className="text-emerald-300">{"\"3NF\""}</span>
                  <span className="text-slate-300"> {"}"});</span>
                </div>
              </div>

              {/* Engagement & Footer Stats Row */}
              <div className="mt-4 flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-100">
                <div className="flex items-center gap-4 sm:gap-6">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-[#0B3F8C]">
                    <ThumbsUp className="h-3.5 w-3.5" />
                    42 upvotes
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-slate-600">
                    <MessageSquare className="h-3.5 w-3.5" />
                    8 answers
                  </span>
                  <span className="hidden sm:inline-flex items-center gap-1.5 text-slate-500">
                    <Eye className="h-3.5 w-3.5" />
                    1.4k views
                  </span>
                </div>
                <span className="text-[11px] text-slate-400">Updated just now</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
