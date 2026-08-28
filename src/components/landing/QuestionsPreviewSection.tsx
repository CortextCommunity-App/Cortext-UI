"use client";

import { ArrowRight, ClockCountdown, Hash, Sparkle } from "@phosphor-icons/react/dist/ssr";
import Link from "next/link";
import { Reveal } from "@/components/landing/Reveal";
import { Button } from "@/components/ui/button";
import { SectionHeading } from "@/components/landing/SectionHeading";
import { useTranslation } from "@/store/use-language-store";

const questions = [
  {
    title: "How do I reason about React Server Components versus client state?",
    meta: "Frontend Architecture",
    tag: "Hot topic",
  },
  {
    title: "What is the cleanest way to model OTP verification in a mock auth flow?",
    meta: "Authentication",
    tag: "New answer",
  },
  {
    title: "Why does TypeScript narrow inside discriminated unions but not generic wrappers?",
    meta: "TypeScript",
    tag: "Most saved",
  },
];

export function QuestionsPreviewSection() {
  const { dict } = useTranslation();

  return (
    <Reveal>
      <section id="questions" className="scroll-mt-28 px-6 py-20">
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
          <div>
            <SectionHeading
              eyebrow={dict.questions_preview.eyebrow}
              title={dict.questions_preview.title}
              description={dict.questions_preview.description}
            />

            <div className="mt-8 flex items-center gap-3 text-sm font-semibold text-[#0B3F8C]">
              <ClockCountdown size={18} weight="fill" />
              <span>{dict.questions_preview.feed_badge}</span>
            </div>

            <Button
              asChild
              variant="outline"
              className="mt-8 rounded-xl border-[#D8E1EE] px-5 py-3 text-[#082B63]"
            >
              <Link href="/questions">
                {dict.questions_preview.browse_cta}
                <ArrowRight size={18} />
              </Link>
            </Button>
          </div>

          <div className="space-y-4">
            {questions.map((question, index) => (
              <article
                key={question.title}
                className="rounded-[28px] border border-[#E9EEF5] bg-white p-6 shadow-[0_18px_48px_rgba(8,43,99,0.05)] transition duration-300 hover:-translate-y-1 hover:shadow-xl"
              >
                <div className="flex items-center justify-between gap-4">
                  <span className="inline-flex items-center gap-2 rounded-full bg-[#F8FAFC] px-3 py-1 text-xs font-bold uppercase tracking-[0.18em] text-[#0B3F8C]">
                    <Hash size={14} weight="fill" />
                    {question.meta}
                  </span>
                  <span className="inline-flex items-center gap-2 rounded-full bg-[#FFF4EA] px-3 py-1 text-xs font-bold text-[#F58220]">
                    <Sparkle size={14} weight="fill" />
                    {question.tag}
                  </span>
                </div>
                <h3 className="mt-5 text-xl font-bold leading-8 text-[#082B63]">
                  {index + 1}. {question.title}
                </h3>
              </article>
            ))}
          </div>
        </div>
      </section>
    </Reveal>
  );
}
