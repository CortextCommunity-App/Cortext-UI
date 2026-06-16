import Link from "next/link";
import {
  ArrowRight,
  ChatsCircle,
  Compass,
  MagnifyingGlass,
  Question,
} from "@phosphor-icons/react/dist/ssr";
import { DotPattern } from "@/components/landing/DotPattern";
import { CortexLogo } from "@/components/shared/CortexLogo";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-[#F8FAFC] px-6 py-10">
      <div className="pointer-events-none absolute right-20 top-20 h-64 w-64 rounded-full bg-[#F58220]/10 blur-3xl" />
      <div className="pointer-events-none absolute bottom-20 left-20 h-72 w-72 rounded-full bg-[#6FA8DC]/20 blur-3xl" />
      <div className="pointer-events-none absolute right-[14%] top-32 hidden h-32 w-36 rounded-[2rem] border border-[#E9EEF5] bg-white/70 shadow-sm rotate-6 lg:block" />
      <DotPattern className="absolute left-[8%] top-24 hidden opacity-80 md:grid" />
      <DotPattern className="absolute bottom-20 right-[8%] hidden opacity-70 md:grid" />

      <div className="pointer-events-none absolute left-[12%] top-[34%] z-0 hidden rotate-[-8deg] items-center gap-2 rounded-2xl border border-[#E9EEF5] bg-white/90 px-4 py-3 text-[#1F2937] shadow-sm backdrop-blur lg:flex">
        <ChatsCircle size={20} weight="fill" className="text-[#1E73BE]" />
        <span className="text-sm font-semibold">Community threads</span>
      </div>
      <div className="pointer-events-none absolute right-[15%] top-[40%] z-0 hidden rotate-[7deg] items-center gap-2 rounded-2xl border border-[#E9EEF5] bg-white/90 px-4 py-3 text-[#1F2937] shadow-sm backdrop-blur lg:flex">
        <Compass size={20} weight="fill" className="text-[#F58220]" />
        <span className="text-sm font-semibold">Find your way</span>
      </div>
      <div className="pointer-events-none absolute right-[22%] top-[58%] z-0 hidden rotate-[-5deg] items-center gap-2 rounded-2xl border border-[#E9EEF5] bg-white/90 px-4 py-3 text-[#1F2937] shadow-sm backdrop-blur xl:flex">
        <MagnifyingGlass size={20} weight="fill" className="text-[#0B3F8C]" />
        <span className="text-sm font-semibold">Search topics</span>
      </div>

      <div className="relative z-10 mx-auto flex min-h-[calc(100vh-5rem)] max-w-6xl flex-col">
        <div className="flex justify-center pt-4">
          <Link href="/" className="flex items-center gap-3">
            <CortexLogo size="md" />
          </Link>
        </div>

        <div className="mx-auto flex flex-1 w-full items-center justify-center py-10">
          <div className="grid w-full max-w-5xl gap-8 lg:grid-cols-[1fr_320px] lg:items-center">
            <section className="rounded-[32px] border border-[#E9EEF5] bg-white/92 px-8 py-10 text-center shadow-[0_24px_80px_rgba(8,43,99,0.08)] backdrop-blur sm:px-12 sm:py-14">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-[#082B63] text-white shadow-sm">
                <Question size={28} weight="fill" />
              </div>
              <p className="mt-8 bg-gradient-to-r from-[#0B3F8C] via-[#1E73BE] to-[#F58220] bg-clip-text text-8xl font-black tracking-tight text-transparent md:text-9xl">
                404
              </p>
              <h1 className="mt-6 text-4xl font-black tracking-[-0.03em] text-[#082B63] md:text-5xl">
                Page not found
              </h1>
              <p className="mx-auto mt-5 max-w-xl text-lg leading-8 text-[#1F2937]/70">
                The page you&apos;re looking for doesn&apos;t exist, has been moved,
                or the question may have been removed.
              </p>

              <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <Button
                  asChild
                  className="rounded-xl bg-[#0B3F8C] px-6 py-3 font-semibold !text-white shadow-sm hover:bg-[#082B63] hover:!text-white"
                >
                  <Link href="/">
                    Go Home
                    <ArrowRight size={18} />
                  </Link>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  className="rounded-xl border border-[#E9EEF5] bg-white px-6 py-3 font-semibold text-[#1F2937] shadow-sm hover:bg-[rgb(233_238_245_/_0.6)]"
                >
                  <Link href="/questions">Browse Questions</Link>
                </Button>
              </div>

              <p className="mt-6 text-sm leading-7 text-[#1F2937]/62">
                Need help? Return to the community and ask a question.
                <Link
                  href="/questions"
                  className="ml-2 font-semibold text-[#0B3F8C] transition hover:text-[#082B63]"
                >
                  Explore the question feed
                </Link>
              </p>
            </section>

            <aside className="hidden rounded-[28px] border border-[#E9EEF5] bg-white/88 p-6 shadow-[0_18px_60px_rgba(8,43,99,0.08)] backdrop-blur lg:block">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F8FAFC] text-[#0B3F8C]">
                <Compass size={22} weight="fill" />
              </div>
              <h2 className="mt-5 text-xl font-black text-[#082B63]">
                Lost in the community?
              </h2>
              <p className="mt-3 text-sm leading-7 text-[#1F2937]/70">
                Try browsing questions, revisiting the homepage, or heading back
                to active community discussions.
              </p>
              <div className="mt-6 space-y-3">
                <div className="rounded-2xl bg-[#F8FAFC] px-4 py-3 text-sm font-medium text-[#1F2937]">
                  Search recent questions
                </div>
                <div className="rounded-2xl bg-[#FFF4EA] px-4 py-3 text-sm font-medium text-[#082B63]">
                  Jump back to the landing page
                </div>
              </div>
            </aside>
          </div>
        </div>
      </div>
    </main>
  );
}
