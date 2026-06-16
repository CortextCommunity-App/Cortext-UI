import { ArrowUpRight, PuzzlePiece, RocketLaunch } from "@phosphor-icons/react/dist/ssr";
import Link from "next/link";
import { Reveal } from "@/components/landing/Reveal";
import { Button } from "@/components/ui/button";
import { SectionHeading } from "@/components/landing/SectionHeading";

export function BuildSection() {
  return (
    <Reveal>
      <section id="community" className="scroll-mt-28 px-6 py-20">
      <div className="mx-auto max-w-7xl rounded-[36px] border border-[#E9EEF5] bg-[linear-gradient(135deg,#FFF7F0_0%,#FFFFFF_45%,#EEF5FD_100%)] px-8 py-12 lg:px-12">
        <div className="grid gap-8 lg:grid-cols-[1fr_0.9fr] lg:items-center">
          <div>
            <SectionHeading
              eyebrow="Build Something Amazing"
              title="Turn curiosity into projects, portfolio wins, and visible reputation."
              description="Cortex Community is built for learners who want to ask better questions, create better work, and show evidence of progress in public."
            />
            <Button
              asChild
              className="mt-8 rounded-xl bg-[#F58220] px-6 py-3 font-semibold !text-white hover:bg-[#d96f11] hover:!text-white"
            >
              <Link href="/register">
                Start Building
                <ArrowUpRight size={18} />
              </Link>
            </Button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <article className="rounded-[28px] bg-white p-6 shadow-[0_18px_50px_rgba(8,43,99,0.05)] transition duration-300 hover:-translate-y-1 hover:shadow-xl">
              <RocketLaunch size={24} weight="fill" className="text-[#0B3F8C]" />
              <h3 className="mt-5 text-lg font-bold text-[#082B63]">
                Launch ideas faster
              </h3>
              <p className="mt-3 text-sm leading-6 text-[#1F2937]/72">
                Convert answered questions into practical next steps and project milestones.
              </p>
            </article>
            <article className="rounded-[28px] bg-white p-6 shadow-[0_18px_50px_rgba(8,43,99,0.05)] transition duration-300 hover:-translate-y-1 hover:shadow-xl">
              <PuzzlePiece size={24} weight="fill" className="text-[#F58220]" />
              <h3 className="mt-5 text-lg font-bold text-[#082B63]">
                Connect the pieces
              </h3>
              <p className="mt-3 text-sm leading-6 text-[#1F2937]/72">
                Keep your questions, lessons, and coding practice aligned instead of fragmented.
              </p>
            </article>
          </div>
        </div>
      </div>
      </section>
    </Reveal>
  );
}
