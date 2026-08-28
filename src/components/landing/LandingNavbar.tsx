"use client";

import Link from "next/link";
import { CortexLogo } from "@/components/shared/CortexLogo";
import { Button } from "@/components/ui/button";
import { LanguageSwitcher } from "@/components/ui/LanguageSwitcher";
import { useTranslation } from "@/store/use-language-store";

export function LandingNavbar() {
  const { dict } = useTranslation();

  const navLinks = [
    { label: dict.nav.questions, href: "/#questions" },
    { label: dict.nav.faq, href: "/#faq" },
    { label: dict.nav.leaderboard, href: "/leaderboard" },
    { label: dict.nav.events, href: "/events" },
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-[var(--color-light-gray)] bg-white/95 backdrop-blur">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-3 px-4 py-4 sm:gap-6 sm:px-6">
        <Link href="/" className="flex items-center gap-3">
          <CortexLogo size="md" className="shrink-0" />
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-[14px] font-medium text-[#1F2937] transition hover:text-[#0B3F8C]"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-3">
          <LanguageSwitcher />
          <Button asChild variant="ghost" className="px-2 text-[var(--color-primary-blue)] hover:bg-[var(--color-light-gray)] sm:px-4">
            <Link href="/login">{dict.nav.login}</Link>
          </Button>
          <Button
            asChild
            className="rounded-xl bg-[#0B3F8C] px-3 py-2.5 font-semibold !text-white shadow-sm transition hover:bg-[#082B63] hover:!text-white sm:px-5"
          >
            <Link href="/register">
              <span className="hidden min-[380px]:inline">{dict.nav.get_started}</span>
              <span className="min-[380px]:hidden">{dict.nav.start}</span>
            </Link>
          </Button>
        </div>
      </div>
    </header>
  );
}
