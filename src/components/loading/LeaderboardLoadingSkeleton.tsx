import {
  LoadingBackdrop,
  LoadingBar,
  LoadingPanel,
} from "@/components/loading/LoadingPrimitives";

export function LeaderboardLoadingSkeleton() {
  return (
    <div className="relative w-full max-w-none space-y-5 overflow-hidden" aria-busy="true" aria-live="polite">
      <div className="pointer-events-none absolute -left-10 top-8 h-56 w-56 rounded-full bg-[#6FA8DC]/18 blur-3xl" />
      <div className="pointer-events-none absolute right-12 top-28 h-32 w-32 rounded-full bg-[#F58220]/10 blur-3xl" />

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-5">
          <LoadingBackdrop contentClassName="p-5 sm:p-6">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
              <div className="space-y-3">
                <LoadingBar className="h-8 w-40 rounded-xl" />
                <LoadingBar className="h-10 w-56 rounded-2xl" />
                <LoadingBar className="h-4 w-[34rem] max-w-full" />
                <LoadingBar className="h-4 w-[26rem] max-w-full" />
              </div>
              <div className="rounded-[24px] border border-[#E3ECF8] bg-white/80 px-5 py-4 shadow-sm">
                <LoadingBar className="h-3.5 w-24" />
                <LoadingBar className="mt-3 h-9 w-24" />
                <LoadingBar className="mt-3 h-3.5 w-48" />
              </div>
            </div>
          </LoadingBackdrop>

          <LoadingPanel className="space-y-4">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
              <div className="space-y-3">
                <div className="flex flex-wrap gap-2">
                  <LoadingBar className="h-10 w-20 rounded-xl" />
                  <LoadingBar className="h-10 w-24 rounded-xl" />
                  <LoadingBar className="h-10 w-28 rounded-xl" />
                </div>
                <LoadingBar className="h-4 w-72 max-w-full" />
              </div>
              <div className="grid gap-3 sm:grid-cols-3 lg:min-w-[620px]">
                <LoadingBar className="h-12 rounded-2xl" />
                <LoadingBar className="h-12 rounded-2xl" />
                <LoadingBar className="h-12 rounded-2xl" />
              </div>
            </div>
            <LoadingBar className="h-14 w-full rounded-2xl" />
          </LoadingPanel>

          <div className="grid gap-4 lg:grid-cols-3 lg:items-end">
            {Array.from({ length: 3 }).map((_, index) => (
              <LoadingPanel key={index} className="space-y-4 rounded-[30px]">
                <div className="flex items-center justify-between">
                  <LoadingBar className="h-8 w-16 rounded-full" />
                  <LoadingBar className="h-4 w-20" />
                </div>
                <div className="flex items-center gap-4">
                  <LoadingBar className="h-16 w-16 rounded-full" />
                  <div className="space-y-2">
                    <LoadingBar className="h-5 w-40" />
                    <LoadingBar className="h-4 w-28" />
                    <LoadingBar className="h-6 w-20 rounded-full" />
                  </div>
                </div>
                <div className="grid gap-3 sm:grid-cols-3">
                  <LoadingBar className="h-16 rounded-2xl" />
                  <LoadingBar className="h-16 rounded-2xl" />
                  <LoadingBar className="h-16 rounded-2xl" />
                </div>
              </LoadingPanel>
            ))}
          </div>

          <LoadingPanel className="space-y-4">
            <LoadingBar className="h-6 w-52" />
            <LoadingBar className="h-4 w-96 max-w-full" />
            {Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className="rounded-[28px] border border-[#E9EEF5] bg-white px-4 py-4 shadow-sm"
              >
                <div className="flex flex-col gap-4 lg:grid lg:grid-cols-[54px_minmax(0,1.8fr)_repeat(5,minmax(0,0.8fr))_minmax(0,0.9fr)] lg:items-center">
                  <LoadingBar className="h-10 w-10 rounded-2xl" />
                  <div className="flex items-center gap-3">
                    <LoadingBar className="h-12 w-12 rounded-full" />
                    <div className="space-y-2">
                      <LoadingBar className="h-4 w-40" />
                      <LoadingBar className="h-3.5 w-28" />
                    </div>
                  </div>
                  {Array.from({ length: 6 }).map((__, innerIndex) => (
                    <div key={innerIndex} className="space-y-2">
                      <LoadingBar className="h-3.5 w-20" />
                      <LoadingBar className="h-4 w-16" />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </LoadingPanel>
        </div>

        <aside className="space-y-5">
          {Array.from({ length: 4 }).map((_, index) => (
            <LoadingPanel key={index}>
              <LoadingBar className="h-5 w-40" />
              <div className="mt-4 space-y-3">
                {Array.from({ length: 3 }).map((__, innerIndex) => (
                  <div
                    key={innerIndex}
                    className="rounded-[22px] border border-[#EEF3F8] bg-[#FBFDFF] p-4"
                  >
                    <LoadingBar className="h-4 w-32" />
                    <LoadingBar className="mt-3 h-3.5 w-full" />
                    <LoadingBar className="mt-2 h-3.5 w-4/5" />
                  </div>
                ))}
              </div>
            </LoadingPanel>
          ))}
        </aside>
      </div>
    </div>
  );
}

