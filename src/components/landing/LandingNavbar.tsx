"use client";

import Link from "next/link";
import { CortexLogo } from "@/components/shared/CortexLogo";
import { Button } from "@/components/ui/button";

const navLinks = [
  { label: "Features", href: "/#features" },
  { label: "Questions", href: "/#questions" },
  { label: "Lessons", href: "/#lessons" },
  { label: "Challenges", href: "/#challenges" },
  { label: "Community", href: "/#community" },
];

export function LandingNavbar() {
  return (
    <header className="sticky top-0 z-30 border-b border-[var(--color-light-gray)] bg-white/95 backdrop-blur">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-6 px-6 py-4">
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

        <div className="flex items-center gap-3">
          <Button asChild variant="ghost" className="text-[var(--color-primary-blue)] hover:bg-[var(--color-light-gray)]">
            <Link href="/login">Login</Link>
          </Button>
          <Button
            asChild
            className="rounded-xl bg-[#0B3F8C] px-5 py-2.5 font-semibold !text-white shadow-sm transition hover:bg-[#082B63] hover:!text-white"
          >
            <Link href="/register">Get Started</Link>
          </Button>
        </div>
      </div>
    </header>
  );
}
