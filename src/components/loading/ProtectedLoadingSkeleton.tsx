import {
  LoadingBackdrop,
  LoadingBar,
  LoadingPanel,
} from "@/components/loading/LoadingPrimitives";

export function ProtectedLoadingSkeleton() {
  return (
    <div className="flex min-h-full w-full flex-col gap-5" aria-busy="true" aria-live="polite">
      <LoadingBackdrop contentClassName="p-5 sm:p-6">
        <div className="space-y-4">
          <LoadingBar className="h-4 w-28" />
          <LoadingBar className="h-10 w-72 max-w-full rounded-2xl" />
          <LoadingBar className="h-4 w-[32rem] max-w-full" />
          <div className="flex flex-wrap gap-3 pt-1">
            <LoadingBar className="h-11 w-36 rounded-2xl" />
            <LoadingBar className="h-11 w-32 rounded-2xl" />
            <LoadingBar className="h-11 w-40 rounded-2xl" />
          </div>
        </div>
      </LoadingBackdrop>

      <div className="grid gap-5 xl:grid-cols-[1fr_340px]">
        <LoadingPanel className="space-y-4">
          <LoadingBar className="h-6 w-40" />
          <LoadingBar className="h-4 w-80 max-w-full" />
          <div className="space-y-4 pt-2">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="rounded-[24px] border border-[#EDF2F8] bg-[linear-gradient(180deg,#FFFFFF_0%,#FBFDFF_100%)] p-5"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-3">
                    <LoadingBar className="h-5 w-52 max-w-full" />
                    <LoadingBar className="h-4 w-80 max-w-full" />
                    <LoadingBar className="h-4 w-64 max-w-full" />
                  </div>
                  <LoadingBar className="hidden h-10 w-24 rounded-2xl sm:block" />
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <LoadingBar className="h-8 w-20 rounded-full" />
                  <LoadingBar className="h-8 w-24 rounded-full" />
                  <LoadingBar className="h-8 w-28 rounded-full" />
                </div>
              </div>
            ))}
          </div>
        </LoadingPanel>

        <div className="space-y-5">
          {Array.from({ length: 3 }).map((_, index) => (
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
        </div>
      </div>
    </div>
  );
}
