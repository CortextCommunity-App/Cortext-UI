import { Reveal } from "@/components/landing/Reveal";

const stats = [
  { value: "12k+", label: "questions explored every month" },
  { value: "94%", label: "learners finding accepted answers faster" },
  { value: "350+", label: "video lessons and challenge prompts" },
  { value: "48h", label: "average time to earn your first reputation boost" },
];

export function StatsSection() {
  return (
    <Reveal>
      <section
        id="lessons"
        className="scroll-mt-28 px-6 py-16"
        aria-labelledby="stats-title"
      >
      <div className="mx-auto max-w-7xl rounded-[32px] border border-[#E9EEF5] bg-[#F8FAFC] px-8 py-10">
        <div className="flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p
              id="stats-title"
              className="text-sm font-bold uppercase tracking-[0.24em] text-[#F58220]"
            >
              Learner Success Metrics
            </p>
            <h2 className="mt-4 text-3xl font-black tracking-[-0.03em] text-[#082B63] md:text-4xl">
              Momentum you can feel from the first question to the next win.
            </h2>
          </div>
          <p className="max-w-xl text-base leading-7 text-[#1F2937]/72">
            Cortex Community is designed to keep students moving with trusted
            answers, clear progress, and the social energy of a real learning
            network.
          </p>
        </div>

        <div className="mt-10 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => (
            <article
              key={stat.label}
              className="rounded-[24px] bg-white px-6 py-7 shadow-[0_16px_40px_rgba(8,43,99,0.06)] transition duration-300 hover:-translate-y-1 hover:shadow-xl"
            >
              <p className="text-4xl font-black tracking-[-0.04em] text-[#0B3F8C]">
                {stat.value}
              </p>
              <p className="mt-3 text-sm leading-6 text-[#1F2937]/72">
                {stat.label}
              </p>
            </article>
          ))}
        </div>
      </div>
      </section>
    </Reveal>
  );
}
