import {
  LoadingBackdrop,
  LoadingBar,
  LoadingPanel,
} from "@/components/loading/LoadingPrimitives";

export function ProfileLoadingSkeleton() {
  return (
    <div className="relative w-full max-w-none space-y-5 overflow-hidden" aria-busy="true" aria-live="polite">
      <div className="pointer-events-none absolute -left-16 top-4 h-72 w-72 rounded-full bg-[#6FA8DC]/18 blur-3xl" />
      <div className="pointer-events-none absolute right-20 top-[18rem] h-28 w-28 rounded-full bg-[#F58220]/12 blur-3xl" />
      <div className="pointer-events-none absolute -left-24 top-36 h-52 w-44 rounded-[36px] bg-[#EAF3FF]" />

      <LoadingPanel className="overflow-hidden rounded-3xl p-0">
        <div className="relative h-48 overflow-hidden bg-gradient-to-r from-[#082B63] via-[#0B3F8C] to-[#1E73BE]">
          <div className="pointer-events-none absolute left-10 top-6 h-36 w-36 rounded-full bg-white/10 blur-3xl" />
          <div className="pointer-events-none absolute right-10 top-10 h-28 w-28 rounded-full bg-[#F58220]/20 blur-3xl" />
        </div>

        <div className="relative px-6 pb-6 pt-0">
          <div className="-mt-16 grid gap-6 xl:grid-cols-[minmax(280px,320px)_minmax(0,1fr)_auto] xl:items-start">
            <LoadingBackdrop className="mx-auto w-full max-w-[320px] rounded-3xl xl:mx-0" contentClassName="p-6">
              <div className="space-y-4 text-center">
                <LoadingBar className="mx-auto h-[104px] w-[104px] rounded-full" />
                <div className="flex justify-center gap-2">
                  <LoadingBar className="h-8 w-24 rounded-full" />
                  <LoadingBar className="h-8 w-28 rounded-full" />
                </div>
                <LoadingBar className="mx-auto h-3.5 w-28" />
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <LoadingBar className="h-20 rounded-2xl" />
                  <LoadingBar className="h-20 rounded-2xl" />
                </div>
              </div>
            </LoadingBackdrop>

            <div className="space-y-4 pt-5 xl:pt-6">
              <div className="space-y-3">
                <div className="flex flex-wrap gap-3">
                  <LoadingBar className="h-8 w-28 rounded-full" />
                  <LoadingBar className="h-3.5 w-32 self-center" />
                </div>
                <LoadingBar className="h-10 w-64 max-w-full rounded-2xl" />
                <LoadingBar className="h-4 w-36" />
                <div className="flex flex-wrap gap-3">
                  <LoadingBar className="h-10 w-56 rounded-full" />
                  <LoadingBar className="h-10 w-40 rounded-full" />
                </div>
              </div>

              <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
                {Array.from({ length: 4 }).map((_, index) => (
                  <LoadingBar key={index} className="h-16 rounded-2xl" />
                ))}
              </div>

              <div className="space-y-2">
                <LoadingBar className="h-4 w-full max-w-[42rem]" />
                <LoadingBar className="h-4 w-[88%]" />
                <LoadingBar className="h-4 w-[72%]" />
              </div>

              <LoadingBackdrop className="rounded-3xl shadow-sm" contentClassName="p-4">
                <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
                  <div className="space-y-2">
                    <LoadingBar className="h-3.5 w-24" />
                    <LoadingBar className="h-4 w-48" />
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <LoadingBar className="h-10 w-24 rounded-xl" />
                    <LoadingBar className="h-10 w-28 rounded-xl" />
                    <LoadingBar className="h-10 w-24 rounded-xl" />
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  <LoadingBar className="h-8 w-20 rounded-full" />
                  <LoadingBar className="h-8 w-24 rounded-full" />
                  <LoadingBar className="h-8 w-20 rounded-full" />
                  <LoadingBar className="h-8 w-28 rounded-full" />
                </div>
              </LoadingBackdrop>

              <div className="flex flex-wrap gap-3">
                <LoadingBar className="h-10 w-28 rounded-xl" />
                <LoadingBar className="h-10 w-28 rounded-xl" />
                <LoadingBar className="h-10 w-28 rounded-xl" />
              </div>
            </div>

            <div className="flex shrink-0 flex-wrap gap-3 pt-0 xl:justify-end xl:pt-6">
              <LoadingPanel className="w-full rounded-3xl p-4 xl:w-[220px]">
                <LoadingBar className="h-3.5 w-28" />
                <div className="mt-3 space-y-3">
                  <LoadingBar className="h-11 w-full rounded-xl" />
                  <LoadingBar className="h-11 w-full rounded-xl" />
                </div>
              </LoadingPanel>
            </div>
          </div>
        </div>
      </LoadingPanel>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <LoadingPanel key={index} className="space-y-3">
            <div className="h-1.5 w-full rounded-full bg-[#EAF2FF]" />
            <LoadingBar className="h-8 w-20" />
            <LoadingBar className="h-4 w-32" />
            <LoadingBar className="h-3.5 w-24" />
          </LoadingPanel>
        ))}
      </div>

      <div className="space-y-5">
        <div className="flex flex-wrap gap-3 rounded-2xl border border-[#E9EEF5] bg-[#F8FAFC] p-2">
          {Array.from({ length: 5 }).map((_, index) => (
            <LoadingBar key={index} className="h-11 w-32 rounded-xl" />
          ))}
        </div>

        <div className="grid gap-5 xl:grid-cols-[1fr_360px]">
          <div className="space-y-5">
            {Array.from({ length: 2 }).map((_, index) => (
              <LoadingPanel key={index} className="space-y-4">
                <LoadingBar className="h-6 w-32" />
                <div className="space-y-3">
                  <LoadingBar className="h-4 w-full" />
                  <LoadingBar className="h-4 w-[85%]" />
                  <LoadingBar className="h-4 w-[72%]" />
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  {Array.from({ length: 6 }).map((__, innerIndex) => (
                    <LoadingBar key={innerIndex} className="h-16 rounded-2xl" />
                  ))}
                </div>
              </LoadingPanel>
            ))}
          </div>

          <div className="space-y-5">
            {Array.from({ length: 4 }).map((_, index) => (
              <LoadingPanel key={index} className="space-y-4">
                <LoadingBar className="h-6 w-36" />
                <div className="space-y-3">
                  {Array.from({ length: 3 }).map((__, innerIndex) => (
                    <LoadingBar key={innerIndex} className="h-14 rounded-2xl" />
                  ))}
                </div>
              </LoadingPanel>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
