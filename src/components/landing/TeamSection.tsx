import { GithubLogo, GlobeHemisphereWest, Lightning } from "@phosphor-icons/react/dist/ssr";
import { Reveal } from "@/components/landing/Reveal";
import { SectionHeading } from "@/components/landing/SectionHeading";

const teamMembers = [
  {
    name: "Product Builders",
    detail: "Designing the student-first experience from onboarding to reputation growth.",
    icon: GlobeHemisphereWest,
  },
  {
    name: "Frontend Engineers",
    detail: "Shaping the community interface with a focus on clarity, speed, and responsive flows.",
    icon: Lightning,
  },
  {
    name: "Platform Contributors",
    detail: "Creating the systems that connect lessons, discussions, and coding practice.",
    icon: GithubLogo,
  },
];

export function TeamSection() {
  return (
    <Reveal>
      <section className="px-6 py-20">
      <div className="mx-auto max-w-7xl rounded-[36px] bg-[#F8FAFC] px-8 py-12 lg:px-12">
        <SectionHeading
          eyebrow="Meet Our Development Team"
          title="A product team focused on useful learning tools, not empty activity."
          description="We are building Cortex Community to feel like a disciplined workspace for curious students and supportive instructors."
        />

        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {teamMembers.map((member) => {
            const Icon = member.icon;

            return (
              <article
                key={member.name}
                className="rounded-[28px] bg-white p-6 transition duration-300 hover:-translate-y-1 hover:shadow-xl"
              >
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#082B63] text-white">
                  <Icon size={24} weight="fill" />
                </div>
                <h3 className="mt-6 text-xl font-bold text-[#082B63]">
                  {member.name}
                </h3>
                <p className="mt-3 text-sm leading-6 text-[#1F2937]/72">
                  {member.detail}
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
