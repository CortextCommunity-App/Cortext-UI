import { Quotes } from "@phosphor-icons/react/dist/ssr";
import { Reveal } from "@/components/landing/Reveal";
import { SectionHeading } from "@/components/landing/SectionHeading";

const testimonials = [
  {
    quote:
      "I stopped losing context between class, YouTube, and random notes. The answer threads actually helped me study better.",
    name: "Ava",
    role: "Computer Science Student",
  },
  {
    quote:
      "The challenge flow made it easier to see which concepts my students understood and where they were stalling.",
    name: "Noah",
    role: "Instructor",
  },
  {
    quote:
      "Reputation felt meaningful because it reflected useful explanations, not just activity for activity's sake.",
    name: "Mia",
    role: "Frontend Learner",
  },
];

export function TestimonialsSection() {
  return (
    <Reveal>
      <section className="px-6 py-20">
      <div className="mx-auto max-w-7xl">
        <SectionHeading
          eyebrow="What Our Users Say"
          title="Students and instructors use the platform to keep learning visible."
          description="The best signal is whether people return to learn, contribute, and build on each other’s progress."
          align="center"
        />

        <div className="mt-12 grid gap-5 lg:grid-cols-3">
          {testimonials.map((testimonial) => (
            <article
              key={testimonial.name}
              className="rounded-[28px] border border-[#E9EEF5] bg-white p-6 shadow-[0_16px_40px_rgba(8,43,99,0.04)] transition duration-300 hover:-translate-y-1 hover:shadow-xl"
            >
              <Quotes size={24} weight="fill" className="text-[#F58220]" />
              <p className="mt-5 text-base leading-7 text-[#1F2937]/76">
                {testimonial.quote}
              </p>
              <p className="mt-6 text-base font-bold text-[#082B63]">
                {testimonial.name}
              </p>
              <p className="mt-1 text-sm text-[#1F2937]/60">{testimonial.role}</p>
            </article>
          ))}
        </div>
      </div>
      </section>
    </Reveal>
  );
}
