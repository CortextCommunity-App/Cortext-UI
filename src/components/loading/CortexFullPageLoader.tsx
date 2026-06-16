import { CortexLogo } from "@/components/shared/CortexLogo";
import { DotPattern } from "@/components/landing/DotPattern";
import { cn } from "@/lib/utils";
import { LoadingStatusText } from "@/components/loading/LoadingStatusText";
import { LoadingDotRow } from "@/components/loading/LoadingPrimitives";

type CortexFullPageLoaderProps = {
  title?: string;
  description?: string;
  className?: string;
};

export function CortexFullPageLoader({
  title = "Preparing your learning space",
  description = "Loading your community dashboard, questions, and messages...",
  className,
}: CortexFullPageLoaderProps) {
  return (
    <div
      className={cn(
        "relative flex min-h-screen items-center justify-center overflow-hidden bg-[radial-gradient(circle_at_top,#EEF5FF_0%,#F8FAFC_42%,#FFFFFF_100%)] px-6 py-16",
        className,
      )}
    >
      <div className="pointer-events-none absolute left-1/2 top-[8%] h-64 w-64 -translate-x-1/2 rounded-full bg-[#6FA8DC]/18 blur-3xl cortex-pulse-soft motion-reduce:animate-none" />
      <div className="pointer-events-none absolute bottom-[12%] left-[8%] h-36 w-36 rounded-full bg-[#F58220]/8 blur-3xl cortex-float cortex-delay-2 motion-reduce:animate-none" />
      <div className="pointer-events-none absolute right-[12%] top-[22%] hidden h-24 w-36 rounded-[30px] border border-white/70 bg-white/45 shadow-[0_18px_40px_rgba(8,43,99,0.04)] lg:block cortex-float motion-reduce:animate-none" />
      <div className="pointer-events-none absolute left-[12%] top-[24%] hidden lg:block cortex-float cortex-delay-3 motion-reduce:animate-none">
        <DotPattern className="opacity-45" />
      </div>
      <div className="pointer-events-none absolute right-[18%] bottom-[22%] hidden h-20 w-20 rounded-3xl bg-[#EAF2FF]/90 lg:block cortex-float cortex-delay-1 motion-reduce:animate-none" />

      <div className="cortex-enter relative z-10 w-full max-w-[640px] motion-reduce:animate-none">
        <div className="relative isolate overflow-hidden rounded-[34px] border border-[#DCE6F4] bg-[linear-gradient(180deg,rgba(255,255,255,0.98)_0%,rgba(248,250,252,0.96)_68%,rgba(238,245,255,0.94)_100%)] px-6 py-10 shadow-[0_28px_70px_rgba(8,43,99,0.09)] sm:px-10 sm:py-12">
          <div className="pointer-events-none absolute -left-12 top-10 h-40 w-40 rounded-full bg-[#6FA8DC]/16 blur-3xl cortex-float motion-reduce:animate-none" />
          <div className="pointer-events-none absolute -right-8 top-14 h-28 w-28 rounded-full bg-[#F58220]/12 blur-3xl cortex-float cortex-delay-2 motion-reduce:animate-none" />
          <div className="pointer-events-none absolute bottom-7 right-8 h-16 w-28 rounded-[24px] bg-[#EAF2FF]/85 cortex-float cortex-delay-4 motion-reduce:animate-none" />
          <div className="pointer-events-none absolute right-8 top-8 hidden rounded-[28px] border border-white/70 bg-white/45 lg:block lg:h-24 lg:w-28 cortex-float cortex-delay-1 motion-reduce:animate-none" />
          <div className="pointer-events-none absolute left-8 top-8 hidden lg:block cortex-float cortex-delay-2 motion-reduce:animate-none">
            <DotPattern className="opacity-50" />
          </div>

          <div className="relative z-10 mx-auto flex max-w-[430px] flex-col items-center text-center">
            <div className="cortex-pop rounded-[30px] border border-[#E1EBF7] bg-white/92 px-7 py-5 shadow-[0_20px_44px_rgba(8,43,99,0.08)] motion-reduce:animate-none">
              <div className="cortex-logo-pulse motion-reduce:animate-none">
                <CortexLogo
                  size="lg"
                  className="justify-center"
                  textClassName="w-[11.875rem] sm:w-[12.5rem]"
                />
              </div>
            </div>

            <div className="mt-8 space-y-3">
              <p className="cortex-text-breathe text-xs font-semibold uppercase tracking-[0.24em] text-[#0B3F8C]/58 motion-reduce:animate-none">
                Cortex Community
              </p>
              <h1 className="cortex-text-breathe text-2xl font-semibold tracking-[-0.04em] text-[#082B63] sm:text-[2rem] motion-reduce:animate-none">
                {title}
              </h1>
              <LoadingStatusText messages={[description, "Loading your community feed...", "Preparing your messages...", "Setting up your learning tools..."]} />
            </div>

            <div className="mt-8 w-full max-w-[320px] space-y-4">
              <div className="relative h-3 overflow-hidden rounded-full bg-[linear-gradient(180deg,#EAF1F8_0%,#E3ECF6_100%)] shadow-[inset_0_1px_2px_rgba(130,155,187,0.18)]">
                <div className="cortex-progress-fill absolute inset-y-0 left-0 w-[58%] rounded-full bg-[linear-gradient(90deg,#0B3F8C_0%,#1E73BE_55%,#6FA8DC_100%)] motion-reduce:animate-none" />
                <div className="cortex-progress-shimmer absolute inset-y-[1px] left-0 w-[32%] rounded-full bg-[linear-gradient(90deg,rgba(255,255,255,0)_0%,rgba(255,255,255,0.58)_45%,rgba(255,255,255,0)_100%)] motion-reduce:animate-none" />
              </div>

              <LoadingDotRow className="cortex-enter-soft motion-reduce:animate-none" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
