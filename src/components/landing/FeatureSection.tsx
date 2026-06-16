import {
  ChatCircleDots,
  GraduationCap,
  Lightning,
  UsersThree,
} from "@phosphor-icons/react/dist/ssr";
import { Reveal } from "@/components/landing/Reveal";
import { SectionHeading } from "@/components/landing/SectionHeading";

const features = [
  {
    icon: ChatCircleDots,
    title: "Ask with clarity",
    description:
      "Post questions with context, code, and topics so the right people can jump in quickly.",
  },
  {
    icon: UsersThree,
    title: "Learn socially",
    description:
      "Follow discussions, stay close to classmates and instructors, and keep useful threads within reach.",
  },
  {
    icon: GraduationCap,
    title: "Study in rhythm",
    description:
      "Move between community answers, lessons, and saved topics without breaking your learning flow.",
  },
  {
    icon: Lightning,
    title: "Build momentum",
    description:
      "Earn reputation through consistent progress, helpful replies, and challenge completions over time.",
  },
];

export function FeatureSection() {
  return (
    <Reveal>
      <section id="features" className="scroll-mt-28 px-6 py-20">
      <div className="mx-auto max-w-7xl">
        <SectionHeading
          eyebrow="Accelerate Your Learning Journey"
          title="One platform for asking, practicing, and improving in public."
          description="Students need more than isolated tools. Cortex Community connects your questions, your study habits, and your progress into one system that keeps compounding."
        />

        <div className="mt-12 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          {features.map((feature) => {
            const Icon = feature.icon;

            return (
              <article
                key={feature.title}
                className="rounded-[28px] border border-[#E9EEF5] bg-white p-6 shadow-[0_16px_40px_rgba(8,43,99,0.04)] transition duration-300 hover:-translate-y-1 hover:shadow-xl"
              >
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#0B3F8C] text-white">
                  <Icon size={26} weight="fill" />
                </div>
                <h3 className="mt-6 text-xl font-bold text-[#082B63]">
                  {feature.title}
                </h3>
                <p className="mt-3 text-sm leading-6 text-[#1F2937]/72">
                  {feature.description}
                </p>
              </article>
            );
          })}
        </div>
      </div>
      </section>
    </Reveal>
  );
}
