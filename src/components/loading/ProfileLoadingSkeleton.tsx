import { cn } from "@/lib/utils";

function SkeletonBlock({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn("animate-pulse rounded-xl bg-slate-200/70", className)}
      {...props}
    />
  );
}

export function ProfileLoadingSkeleton() {
  return (
    <div
      className="relative w-full max-w-none space-y-6 overflow-hidden animate-in fade-in duration-200"
      aria-busy="true"
      aria-live="polite"
    >
      {/* IDE Header Window Frame Skeleton */}
      <div className="w-full overflow-hidden rounded-2xl sm:rounded-3xl border border-slate-200 bg-white shadow-2xs">
        {/* Title Bar with Muted Traffic-Light Dots */}
        <div className="flex h-10 items-center justify-between border-b border-slate-200/80 bg-slate-100/80 px-4">
          <div className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-rose-400/60 border border-rose-300/40" />
            <span className="h-3 w-3 rounded-full bg-amber-400/60 border border-amber-300/40" />
            <span className="h-3 w-3 rounded-full bg-emerald-400/60 border border-emerald-300/40" />
          </div>
          <div className="text-xs font-mono text-slate-400">~/cortex/users/profile.ts</div>
          <div className="h-2 w-12 rounded bg-slate-200 animate-pulse hidden sm:block" />
        </div>

        {/* CLI Header Area */}
        <div className="p-5 sm:p-7 space-y-5 bg-gradient-to-br from-white via-slate-50/40 to-primary/5">
          <div className="flex flex-col sm:flex-row items-start gap-5">
            <SkeletonBlock className="size-20 sm:size-24 rounded-2xl shrink-0" />

            <div className="flex-1 min-w-0 space-y-3 w-full">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <SkeletonBlock className="h-8 w-48 rounded-xl" />
                  <SkeletonBlock className="h-6 w-20 rounded-full" />
                </div>
                <SkeletonBlock className="h-8 w-28 rounded-xl" />
              </div>

              {/* Terminal CLI Metadata Skeleton */}
              <SkeletonBlock className="h-14 w-full rounded-xl" />
              <SkeletonBlock className="h-4 w-3/4 rounded" />
            </div>
          </div>

          {/* Terminal Status Bar Row Skeleton */}
          <div className="border-t border-slate-200/80 pt-4">
            <SkeletonBlock className="h-10 w-full rounded-xl" />
          </div>
        </div>
      </div>

      {/* Tabs & Split-Pane Content Area Skeleton */}
      <div className="space-y-6">
        <div className="border-b border-slate-200 px-2 pb-2">
          <div className="flex gap-2">
            <SkeletonBlock className="h-8 w-28 rounded-t-xl" />
            <SkeletonBlock className="h-8 w-28 rounded-t-xl" />
            <SkeletonBlock className="h-8 w-28 rounded-t-xl" />
            <SkeletonBlock className="h-8 w-28 rounded-t-xl" />
          </div>
        </div>

        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
          {/* Left Pane (Activity Logs) */}
          <div className="space-y-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
              <SkeletonBlock className="h-5 w-36 rounded" />
              <div className="space-y-3">
                <SkeletonBlock className="h-14 w-full rounded-xl" />
                <SkeletonBlock className="h-14 w-full rounded-xl" />
                <SkeletonBlock className="h-14 w-full rounded-xl" />
              </div>
            </div>
          </div>

          {/* Right Pane (Badges & Skills) */}
          <div className="space-y-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
              <SkeletonBlock className="h-4 w-28 rounded" />
              <div className="flex flex-wrap gap-2">
                <SkeletonBlock className="h-7 w-20 rounded-lg" />
                <SkeletonBlock className="h-7 w-24 rounded-lg" />
                <SkeletonBlock className="h-7 w-20 rounded-lg" />
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
              <SkeletonBlock className="h-4 w-28 rounded" />
              <div className="flex flex-wrap gap-2">
                <SkeletonBlock className="h-7 w-24 rounded-lg" />
                <SkeletonBlock className="h-7 w-20 rounded-lg" />
                <SkeletonBlock className="h-7 w-28 rounded-lg" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
