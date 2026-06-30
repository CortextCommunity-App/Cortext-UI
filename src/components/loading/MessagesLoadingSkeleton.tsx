import {
  LoadingBackdrop,
  LoadingBar,
  LoadingPanel,
} from "@/components/loading/LoadingPrimitives";

export function MessagesLoadingSkeleton() {
  return (
    <div className="relative flex h-full min-h-0 w-full max-w-none overflow-hidden" aria-busy="true" aria-live="polite">
      <div className="pointer-events-none absolute -right-16 top-0 h-48 w-48 rounded-full bg-[#6FA8DC]/20 blur-3xl" />
      <div className="pointer-events-none absolute left-[40%] top-14 hidden h-28 w-28 rounded-full bg-[#F58220]/10 blur-3xl sm:block" />

      <LoadingPanel className="flex h-full min-h-0 w-full overflow-hidden rounded-[24px] border-[#D7E4F5] bg-[linear-gradient(180deg,#FFFFFF_0%,#F9FBFE_100%)] p-0 sm:rounded-[32px]">
        <div className="grid h-full min-h-0 w-full min-w-0 lg:grid-cols-[minmax(320px,368px)_minmax(0,1fr)]">
          <section className="flex h-full min-h-0 flex-col overflow-hidden border-r border-[#E6EEF8] bg-[linear-gradient(180deg,#FFFFFF_0%,#FBFDFF_100%)]">
            <div className="shrink-0 border-b border-[#E9EEF5] px-5 pb-4 pt-5">
              <LoadingBackdrop className="rounded-[26px] shadow-none" contentClassName="px-4 py-4">
                <LoadingBar className="h-7 w-32 rounded-full" />
                <LoadingBar className="mt-4 h-10 w-40 rounded-2xl" />
                <LoadingBar className="mt-3 h-4 w-full max-w-[18rem]" />
                <LoadingBar className="mt-5 h-12 w-full rounded-full" />
              </LoadingBackdrop>
            </div>

            <div className="scrollbar-hide min-h-0 flex-1 space-y-3 overflow-y-auto px-3 pb-3 pt-2">
              {Array.from({ length: 6 }).map((_, index) => (
                <div
                  key={index}
                  className="rounded-[26px] border border-[#EDF2F8] bg-[linear-gradient(180deg,#FFFFFF_0%,#FCFDFF_100%)] px-4 py-4"
                >
                  <div className="flex items-start gap-3">
                    <LoadingBar className="h-11 w-11 rounded-full" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-3">
                        <div className="space-y-2">
                          <LoadingBar className="h-4 w-32" />
                          <LoadingBar className="h-3.5 w-24" />
                        </div>
                        <LoadingBar className="h-3.5 w-14" />
                      </div>
                      <LoadingBar className="mt-3 h-4 w-full" />
                      <LoadingBar className="mt-2 h-4 w-[82%]" />
                      <div className="mt-3 flex gap-2">
                        <LoadingBar className="h-7 w-20 rounded-full" />
                        <LoadingBar className="h-7 w-24 rounded-full" />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="hidden h-full min-h-0 flex-col overflow-hidden bg-[linear-gradient(180deg,#FFFFFF_0%,#F8FBFF_100%)] lg:flex">
            <div className="shrink-0 border-b border-[#E9EEF5] bg-white/94 px-5 py-4">
              <div className="flex items-start gap-3">
                <LoadingBar className="h-12 w-12 rounded-full" />
                <div className="min-w-0 flex-1 space-y-3">
                  <LoadingBar className="h-6 w-48" />
                  <LoadingBar className="h-4 w-64" />
                  <LoadingBar className="h-8 w-28 rounded-full" />
                </div>
              </div>
            </div>

            <div className="scrollbar-hide min-h-0 flex-1 space-y-5 overflow-y-auto px-5 py-5">
              {Array.from({ length: 5 }).map((_, index) => (
                <div key={index} className={index % 2 === 0 ? "flex justify-start" : "flex justify-end"}>
                  <div className="w-full max-w-[36rem] space-y-2">
                    <LoadingBar className="h-3.5 w-24" />
                    <LoadingBar className="h-24 w-full rounded-[24px]" />
                    <LoadingBar className="h-3.5 w-20" />
                  </div>
                </div>
              ))}
            </div>

            <div className="shrink-0 border-t border-[#E8EEF6] bg-[#FCFDFE] px-5 py-4">
              <LoadingBar className="h-28 w-full rounded-[22px]" />
            </div>
          </section>
        </div>
      </LoadingPanel>
    </div>
  );
}
