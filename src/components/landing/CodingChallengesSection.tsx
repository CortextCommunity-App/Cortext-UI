import { Code, Trophy } from "@phosphor-icons/react/dist/ssr";
import Link from "next/link";
import { Reveal } from "@/components/landing/Reveal";
import { Button } from "@/components/ui/button";
import { SectionHeading } from "@/components/landing/SectionHeading";

const challengeTracks = [
  "Frontend fundamentals",
  "Data structures and logic",
  "Backend API workflows",
  "Interview-style coding drills",
];

export function CodingChallengesSection() {
  return (
    <Reveal>
      <section id="challenges" className="scroll-mt-28 px-6 py-20">
      <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[1fr_1fr] lg:items-center">
        <div className="rounded-[32px] border border-[#E9EEF5] bg-[#F8FAFC] p-8">
          <div className="grid gap-4 sm:grid-cols-2">
            {challengeTracks.map((track) => (
              <div
                key={track}
                className="rounded-[24px] bg-white p-5 shadow-[0_16px_40px_rgba(8,43,99,0.05)] transition duration-300 hover:-translate-y-1 hover:shadow-xl"
              >
                <Code size={22} weight="fill" className="text-[#0B3F8C]" />
                <p className="mt-4 text-base font-bold text-[#082B63]">{track}</p>
              </div>
            ))}
          </div>
        </div>

        <div>
          <SectionHeading
            eyebrow="Test Your Skills"
            title="Practice in short bursts that turn into real confidence."
            description="Challenge tracks help students reinforce lesson concepts, sharpen problem solving, and earn visible progress in the community."
          />
          <div className="mt-8 flex items-center gap-3 text-sm font-semibold text-[#0B3F8C]">
            <Trophy size={18} weight="fill" />
            <span>Challenge streaks and progress checkpoints built in</span>
          </div>
          <Button
            asChild
            className="mt-8 rounded-xl bg-[#0B3F8C] px-6 py-3 font-semibold !text-white hover:bg-[#082B63] hover:!text-white"
          >
            <Link href="/coding-challenges">Explore Challenges</Link>
          </Button>
        </div>
      </div>
      </section>
    </Reveal>
  );
}
