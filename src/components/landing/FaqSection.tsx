"use client";

import { JetBrains_Mono } from "next/font/google";
import { Reveal } from "@/components/landing/Reveal";
import { useTranslation } from "@/providers/TranslationProvider";
import { cn } from "@/lib/utils";

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export function FaqSection() {
  const { dict } = useTranslation();

  const faqs = [
    {
      question: dict.faq.q1,
      answer: dict.faq.a1,
    },
    {
      question: dict.faq.q2,
      answer: dict.faq.a2,
    },
    {
      question: dict.faq.q3,
      answer: dict.faq.a3,
    },
  ];

  return (
    <Reveal>
      <section id="faq" className="scroll-mt-28 px-6 py-24 sm:py-32">
        <div className="mx-auto max-w-7xl">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            {/* Left Column: Instructions / FAQ */}
            <div className="text-left">
              <p className="font-mono text-sm font-bold tracking-widest text-[#0B3F8C] uppercase">
                {dict.faq.eyebrow}
              </p>
              <h2 className="mt-4 text-3xl sm:text-4xl font-black tracking-[-0.03em] text-[#082B63]">
                {dict.faq.title}
              </h2>
              <p className="mt-4 text-base leading-relaxed text-slate-600 max-w-xl">
                {dict.faq.description}
              </p>

              <div className="mt-8 space-y-4">
                {faqs.map((faq) => (
                  <article
                    key={faq.question}
                    className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-xs transition duration-200 hover:border-slate-300 hover:shadow-md"
                  >
                    <h3 className="text-base sm:text-lg font-bold text-[#082B63]">
                      {faq.question}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      {faq.answer}
                    </p>
                  </article>
                ))}
              </div>
            </div>

            {/* Right Column: Premium Light-Theme Code IDE Mockup with JetBrains Mono */}
            <div className="w-full">
              <div
                className={cn(
                  "rounded-2xl border border-slate-200 bg-white shadow-xl shadow-slate-200/50 overflow-hidden",
                  jetbrainsMono.className,
                )}
              >
                {/* Mac-Style Window Header */}
                <div className="flex h-11 items-center justify-between border-b border-slate-200/80 bg-slate-50/70 px-4">
                  {/* Window Controls with Softened Opacity */}
                  <div className="flex items-center gap-2">
                    <span className="h-3 w-3 rounded-full bg-rose-400/50 border border-rose-300/40" />
                    <span className="h-3 w-3 rounded-full bg-amber-400/50 border border-amber-300/40" />
                    <span className="h-3 w-3 rounded-full bg-emerald-400/50 border border-emerald-300/40" />
                  </div>

                  {/* Refined File Tab */}
                  <div className="flex items-center">
                    <div className="inline-flex items-center gap-2 rounded-t-lg border-b-2 border-indigo-600 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-800 shadow-2xs">
                      <span className="rounded bg-indigo-100/70 px-1 py-0.5 text-[10px] font-bold text-indigo-700">
                        TS
                      </span>
                      <span>use-cortex.ts</span>
                    </div>
                  </div>

                  {/* Environment Indicator */}
                  <div className="text-[11px] text-slate-400 font-medium">
                    TypeScript
                  </div>
                </div>

                {/* Editor Content Area (Soft off-white background) */}
                <div className="bg-[#FAFAFA] p-4 sm:p-5 text-xs sm:text-[13px] leading-relaxed overflow-x-auto">
                  <div className="flex">
                    {/* Line numbers in subtle muted gray */}
                    <div
                      className="select-none pr-4 text-right text-xs text-slate-300 space-y-0.5 border-r border-slate-200/80"
                      aria-hidden="true"
                    >
                      <div>01</div>
                      <div>02</div>
                      <div>03</div>
                      <div>04</div>
                      <div>05</div>
                      <div>06</div>
                      <div>07</div>
                      <div>08</div>
                      <div>09</div>
                      <div>10</div>
                      <div>11</div>
                      <div>12</div>
                      <div>13</div>
                      <div>14</div>
                      <div>15</div>
                      <div>16</div>
                    </div>

                    {/* Premium Light Syntax Highlighting */}
                    <div className="pl-4 space-y-0.5 whitespace-pre text-slate-800">
                      <div>
                        <span className="text-purple-600 font-medium">import</span>{" "}
                        <span className="text-slate-400">{"{"}</span>{" "}
                        <span className="text-indigo-600 font-semibold">useQuery</span>{" "}
                        <span className="text-slate-400">{"}"}</span>{" "}
                        <span className="text-purple-600 font-medium">from</span>{" "}
                        <span className="text-amber-600">{"\"@tanstack/react-query\""}</span>
                        <span className="text-slate-400">;</span>
                      </div>
                      <div>
                        <span className="text-purple-600 font-medium">import</span>{" "}
                        <span className="text-slate-400">{"{"}</span>{" "}
                        <span className="text-indigo-600 font-semibold">Cortex</span>{" "}
                        <span className="text-slate-400">{"}"}</span>{" "}
                        <span className="text-purple-600 font-medium">from</span>{" "}
                        <span className="text-amber-600">{"\"@cortex/sdk\""}</span>
                        <span className="text-slate-400">;</span>
                      </div>
                      <div className="text-slate-400"> </div>
                      <div>
                        <span className="text-slate-400 italic">
                          {"// Fetch verified answers with instructor endorsement"}
                        </span>
                      </div>
                      <div>
                        <span className="text-purple-600 font-medium">export function</span>{" "}
                        <span className="text-indigo-600 font-semibold">useCortexQuestion</span>
                        <span className="text-slate-400">(</span>
                        <span className="text-slate-800">questionId</span>
                        <span className="text-slate-400">: </span>
                        <span className="text-teal-600 font-medium">string</span>
                        <span className="text-slate-400">) {"{"}</span>
                      </div>
                      <div>
                        {"  "}
                        <span className="text-purple-600 font-medium">const</span>{" "}
                        <span className="text-slate-800">cortex</span>{" "}
                        <span className="text-slate-400">=</span>{" "}
                        <span className="text-purple-600 font-medium">new</span>{" "}
                        <span className="text-indigo-600 font-semibold">Cortex</span>
                        <span className="text-slate-400">({"{"} </span>
                        <span className="text-slate-700">client</span>
                        <span className="text-slate-400">: </span>
                        <span className="text-amber-600">{"\"community\""}</span>
                        <span className="text-slate-400"> {"}"});</span>
                      </div>
                      <div className="text-slate-400"> </div>
                      <div>
                        {"  "}
                        <span className="text-purple-600 font-medium">return</span>{" "}
                        <span className="text-indigo-600 font-semibold">useQuery</span>
                        <span className="text-slate-400">({"{"}</span>
                      </div>
                      <div>
                        {"    "}
                        <span className="text-slate-700">queryKey</span>
                        <span className="text-slate-400">: [</span>
                        <span className="text-amber-600">{"\"question\""}</span>
                        <span className="text-slate-400">, </span>
                        <span className="text-slate-800">questionId</span>
                        <span className="text-slate-400">],</span>
                      </div>
                      <div>
                        {"    "}
                        <span className="text-slate-700">queryFn</span>
                        <span className="text-slate-400">: </span>
                        <span className="text-purple-600 font-medium">async</span>{" "}
                        <span className="text-slate-400">() =&gt; {"{"}</span>
                      </div>
                      <div>
                        {"      "}
                        <span className="text-purple-600 font-medium">const</span>{" "}
                        <span className="text-slate-800">thread</span>{" "}
                        <span className="text-slate-400">=</span>{" "}
                        <span className="text-purple-600 font-medium">await</span>{" "}
                        <span className="text-slate-800">cortex</span>
                        <span className="text-slate-400">.</span>
                        <span className="text-slate-800">questions</span>
                        <span className="text-slate-400">.</span>
                        <span className="text-indigo-600 font-semibold">getById</span>
                        <span className="text-slate-400">({"{"}</span>
                      </div>
                      <div>
                        {"        "}
                        <span className="text-slate-700">id</span>
                        <span className="text-slate-400">: </span>
                        <span className="text-slate-800">questionId</span>
                        <span className="text-slate-400">,</span>
                      </div>
                      <div>
                        {"        "}
                        <span className="text-slate-700">includeAccepted</span>
                        <span className="text-slate-400">: </span>
                        <span className="text-amber-600">true</span>
                        <span className="text-slate-400">,</span>
                      </div>
                      <div>
                        {"      "}
                        <span className="text-slate-400">{"}"});</span>
                      </div>
                      <div>
                        {"      "}
                        <span className="text-purple-600 font-medium">return</span>{" "}
                        <span className="text-slate-800">thread</span>
                        <span className="text-slate-400">.</span>
                        <span className="text-indigo-600">acceptedAnswer</span>
                        <span className="text-slate-400">;</span>
                      </div>
                      <div>
                        {"    "}
                        <span className="text-slate-400">{"}"},</span>
                      </div>
                      <div>
                        {"  "}
                        <span className="text-slate-400">{"}"});</span>
                      </div>
                      <div>
                        <span className="text-slate-400">{"}"}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Editor Footer Status Bar */}
                <div className="flex items-center justify-between border-t border-slate-200/70 bg-slate-50/80 px-4 py-2 text-xs text-slate-400">
                  <div className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    <span className="text-slate-600 font-medium">Cortex SDK v1.4 (Active)</span>
                  </div>
                  <div className="flex items-center gap-3 text-slate-400">
                    <span>UTF-8</span>
                    <span>Spaces: 2</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </Reveal>
  );
}
