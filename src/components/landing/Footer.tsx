"use client";

import Link from "next/link";
import { CortexLogo } from "@/components/shared/CortexLogo";
import { useTranslation } from "@/providers/TranslationProvider";

export function Footer() {
  const { dict } = useTranslation();

  const platformLinks = [
    { label: dict.nav.questions, href: "/questions" },
    { label: dict.nav.messages, href: "/messages" },
    { label: dict.nav.leaderboard, href: "/leaderboard" },
    { label: "Topics", href: "/topics" },
  ];

  const learningLinks = [
    { label: dict.nav.events, href: "/events" },
    { label: "Badges", href: "#badges" },
    { label: "Reputation", href: "#reputation" },
  ];

  const accountLinks = [
    { label: dict.nav.login, href: "/login" },
    { label: dict.auth.register, href: "/register" },
  ];

  return (
    <footer className="relative overflow-hidden bg-[#082B63] text-white">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#F58220] to-transparent" />
      <div className="pointer-events-none absolute left-1/2 top-0 h-24 w-[min(32rem,90vw)] -translate-x-1/2 bg-[radial-gradient(circle,rgba(11,63,140,0.4),transparent_70%)] blur-3xl" />

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="grid gap-10 lg:grid-cols-[1.3fr_0.7fr_0.7fr_0.6fr_1fr]">
          <div className="max-w-sm">
            <CortexLogo theme="light" size="sm" />
            <h2 className="mt-4 text-2xl font-black tracking-[-0.03em] text-white sm:text-3xl">
              Learn in public with a student-first community.
            </h2>
            <p className="mt-4 text-sm leading-7 text-white/70">
              A student-first Q&amp;A and learning community for asking
              questions, sharing answers, and improving skills.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-bold uppercase tracking-[0.2em] text-white">
              Platform
            </h3>
            <nav className="mt-5 space-y-3">
              {platformLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="block text-sm text-white/70 transition hover:text-white"
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>

          <div>
            <h3 className="text-sm font-bold uppercase tracking-[0.2em] text-white">
              {dict.nav.learning}
            </h3>
            <nav className="mt-5 space-y-3">
              {learningLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="block text-sm text-white/70 transition hover:text-white"
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>

          <div>
            <h3 className="text-sm font-bold uppercase tracking-[0.2em] text-white">
              Account
            </h3>
            <nav className="mt-5 space-y-3">
              {accountLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="block text-sm text-white/70 transition hover:text-white"
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>

          <div>
            <h3 className="text-sm font-bold uppercase tracking-[0.2em] text-white">
              Get Learning Updates
            </h3>
            <p className="mt-5 text-sm leading-7 text-white/70">
              Short updates on new lessons, challenges, and community features.
            </p>
            <form className="mt-5 flex flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
              <input
                type="email"
                placeholder="Enter your email"
                className="h-11 min-w-0 rounded-xl border border-white/10 bg-white/8 px-4 text-sm text-white placeholder:text-white/45 focus:border-[#F58220] focus:outline-none"
              />
              <button
                type="button"
                className="h-11 rounded-xl bg-[#F58220] px-5 text-sm font-semibold text-white transition hover:bg-[#d96f11]"
              >
                Subscribe
              </button>
            </form>
          </div>
        </div>

        <div className="mt-12 border-t border-white/10 pt-6 text-sm text-white/60">
          © 2026 Cortex Community. Built for students who learn by asking, sharing, and shipping.
        </div>
      </div>
    </footer>
  );
}
