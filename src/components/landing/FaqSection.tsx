import { Reveal } from "@/components/landing/Reveal";
import { SectionHeading } from "@/components/landing/SectionHeading";

const faqs = [
  {
    question: "Who is Cortex Community for?",
    answer:
      "It is designed for students who want a structured place to ask questions, learn from peers and instructors, and keep progress visible over time.",
  },
  {
    question: "Can instructors participate without taking over the space?",
    answer:
      "Yes. Instructors can guide threads, post announcements, and support students while the platform remains student-first.",
  },
  {
    question: "What can I do beyond asking questions?",
    answer:
      "You can follow topics, watch video lessons, complete coding challenges, and build reputation through helpful contributions.",
  },
];

export function FaqSection() {
  return (
    <Reveal>
      <section className="px-6 py-20">
      <div className="mx-auto max-w-7xl">
        <SectionHeading
          eyebrow="FAQ"
          title="A few practical questions before you join."
          description="The platform is still growing, but the core product direction is already clear."
        />

        <div className="mt-10 space-y-4">
          {faqs.map((faq) => (
            <article
              key={faq.question}
              className="rounded-[24px] border border-[#E9EEF5] bg-white px-6 py-5 transition duration-300 hover:-translate-y-1 hover:shadow-xl"
            >
              <h3 className="text-lg font-bold text-[#082B63]">{faq.question}</h3>
              <p className="mt-3 max-w-4xl text-sm leading-7 text-[#1F2937]/72">
                {faq.answer}
              </p>
            </article>
          ))}
        </div>
      </div>
      </section>
    </Reveal>
  );
}
