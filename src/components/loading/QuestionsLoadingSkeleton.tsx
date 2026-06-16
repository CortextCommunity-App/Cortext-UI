import {
  LoadingBackdrop,
  LoadingBar,
  LoadingPanel,
} from "@/components/loading/LoadingPrimitives";

export function QuestionsLoadingSkeleton() {
  return (
    <div className="relative w-full max-w-none space-y-4 overflow-hidden" aria-busy="true" aria-live="polite">
      <div className="pointer-events-none absolute -right-16 top-4 h-48 w-48 rounded-full bg-[#6FA8DC]/20 blur-3xl" />
      <div className="pointer-events-none absolute left-[38%] top-52 h-28 w-28 rounded-full bg-[#F58220]/12 blur-3xl" />

      <LoadingBackdrop contentClassName="p-5">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-3">
            <LoadingBar className="h-8 w-32 rounded-xl" />
            <LoadingBar className="h-10 w-48 rounded-2xl" />
            <LoadingBar className="h-4 w-[30rem] max-w-full" />
            <LoadingBar className="h-4 w-[22rem] max-w-full" />
          </div>
          <div className="space-y-3 lg:min-w-[420px]">
            <LoadingBar className="h-12 w-full rounded-xl" />
            <div className="flex flex-wrap gap-3">
              <LoadingBar className="h-11 w-36 rounded-xl" />
              <LoadingBar className="h-11 w-36 rounded-xl" />
              <LoadingBar className="h-11 w-40 rounded-xl" />
            </div>
          </div>
        </div>
      </LoadingBackdrop>

      <LoadingPanel className="p-5">
        <LoadingBar className="h-20 w-full rounded-[24px]" />
      </LoadingPanel>

      <div className="grid gap-5 xl:grid-cols-[1fr_340px]">
        <main className="space-y-5">
          <LoadingPanel className="space-y-4">
            <LoadingBar className="h-6 w-44" />
            <LoadingBar className="h-4 w-80 max-w-full" />
            <div className="flex flex-wrap gap-3">
              <LoadingBar className="h-10 w-28 rounded-full" />
              <LoadingBar className="h-10 w-32 rounded-full" />
              <LoadingBar className="h-10 w-28 rounded-full" />
              <LoadingBar className="h-10 w-24 rounded-full" />
            </div>
            <div className="flex flex-wrap gap-2">
              <LoadingBar className="h-8 w-20 rounded-full" />
              <LoadingBar className="h-8 w-24 rounded-full" />
              <LoadingBar className="h-8 w-28 rounded-full" />
              <LoadingBar className="h-8 w-24 rounded-full" />
            </div>
          </LoadingPanel>

          {Array.from({ length: 4 }).map((_, index) => (
            <LoadingPanel key={index} className="space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-3">
                  <LoadingBar className="h-5 w-56 max-w-full" />
                  <LoadingBar className="h-4 w-full max-w-[36rem]" />
                  <LoadingBar className="h-4 w-[70%]" />
                </div>
                <LoadingBar className="hidden h-10 w-20 rounded-xl sm:block" />
              </div>
              <div className="flex flex-wrap gap-2">
                <LoadingBar className="h-8 w-20 rounded-full" />
                <LoadingBar className="h-8 w-28 rounded-full" />
                <LoadingBar className="h-8 w-24 rounded-full" />
              </div>
              <div className="grid gap-3 sm:grid-cols-4">
                <LoadingBar className="h-14 rounded-2xl" />
                <LoadingBar className="h-14 rounded-2xl" />
                <LoadingBar className="h-14 rounded-2xl" />
                <LoadingBar className="h-14 rounded-2xl" />
              </div>
            </LoadingPanel>
          ))}
        </main>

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
                    <LoadingBar className="h-4 w-36" />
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
