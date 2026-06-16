import { ChatTeardropText, SealCheck, ThumbsUp } from "@phosphor-icons/react/dist/ssr";
import { Reveal } from "@/components/landing/Reveal";
import { SectionHeading } from "@/components/landing/SectionHeading";

const answerSignals = [
  "Accepted answers are easy to identify at a glance.",
  "Helpful responses stay structured with code, steps, and follow-up context.",
  "Reputation rewards students who make the whole thread more useful.",
];

export function AnswersShowcaseSection() {
  return (
    <Reveal>
      <section className="px-6 py-20">
      <div className="mx-auto grid max-w-7xl gap-10 rounded-[36px] bg-[#082B63] px-8 py-10 text-white lg:grid-cols-[1fr_0.95fr] lg:px-12 lg:py-14">
        <div>
          <SectionHeading
            eyebrow="Showcase Helpful Answers"
            title="Make quality answers visible, reusable, and worth contributing."
            description="Good communities improve when useful explanations are rewarded and easy to revisit."
          />

          <div className="mt-8 space-y-4">
            {answerSignals.map((signal) => (
              <div
                key={signal}
                className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/6 px-4 py-4"
              >
                <SealCheck size={20} weight="fill" className="mt-0.5 shrink-0 text-[#F5A24A]" />
                <p className="text-sm leading-6 text-white/80">{signal}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-[30px] bg-white p-6 text-[#1F2937] shadow-[0_28px_80px_rgba(0,0,0,0.14)]">
          <div className="flex items-center justify-between gap-4">
            <span className="rounded-full bg-[#EAF2FC] px-3 py-1 text-xs font-bold uppercase tracking-[0.18em] text-[#0B3F8C]">
              Accepted Answer
            </span>
            <span className="inline-flex items-center gap-2 text-sm font-semibold text-[#F58220]">
              <ThumbsUp size={18} weight="fill" />
              124 helpful votes
            </span>
          </div>
          <h3 className="mt-5 text-2xl font-black tracking-[-0.03em] text-[#082B63]">
            Break the problem into state ownership, cache boundaries, and hydration needs.
          </h3>
          <div className="mt-6 rounded-2xl bg-[#F8FAFC] p-5">
            <div className="flex items-center gap-3 text-[#0B3F8C]">
              <ChatTeardropText size={20} weight="fill" />
              <p className="text-sm font-semibold">Instructor-backed explanation</p>
            </div>
            <p className="mt-3 text-sm leading-7 text-[#1F2937]/76">
              Start with the smallest server-rendered boundary you can keep stable,
              then introduce client state only where interaction demands it. That
              keeps your data flow inspectable and your bundle smaller.
            </p>
          </div>
        </div>
      </div>
      </section>
    </Reveal>
  );
}
