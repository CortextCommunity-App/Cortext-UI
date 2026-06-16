import { Card, CardContent, CardHeader } from "@/components/ui/card";

function SkeletonBlock({ className }: { className: string }) {
  return <div className={`animate-pulse rounded-2xl bg-[#E9EEF5] ${className}`} />;
}

export function PublicUserProfileSkeleton() {
  return (
    <div className="w-full max-w-none space-y-5">
      <Card className="overflow-hidden rounded-3xl border border-[#E9EEF5] bg-white py-0 shadow-sm ring-0">
        <div className="h-48 bg-[#EAF3FF]" />
        <CardContent className="px-6 pb-6 pt-0">
          <div className="-mt-16 grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
            <div className="space-y-5">
              <div className="grid gap-5 lg:grid-cols-[280px_minmax(0,1fr)]">
                <SkeletonBlock className="h-[260px] w-full" />
                <div className="space-y-4 pt-5 lg:pt-6">
                  <SkeletonBlock className="h-6 w-32" />
                  <SkeletonBlock className="h-10 w-64" />
                  <SkeletonBlock className="h-5 w-40" />
                  <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
                    {Array.from({ length: 4 }).map((_, index) => (
                      <SkeletonBlock key={index} className="h-16 w-full" />
                    ))}
                  </div>
                  <SkeletonBlock className="h-20 w-full" />
                  <SkeletonBlock className="h-24 w-full" />
                </div>
              </div>
            </div>
            <div className="space-y-5 pt-6 xl:pt-8">
              <SkeletonBlock className="h-36 w-full" />
              <SkeletonBlock className="h-[360px] w-full" />
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-5">
          {Array.from({ length: 3 }).map((_, index) => (
            <Card
              key={index}
              className="rounded-3xl border border-[#E9EEF5] bg-white py-0 shadow-sm ring-0"
            >
              <CardHeader className="border-b border-[#E9EEF5] px-6 py-5">
                <SkeletonBlock className="h-6 w-40" />
              </CardHeader>
              <CardContent className="space-y-4 px-6 py-5">
                {Array.from({ length: 3 }).map((__, itemIndex) => (
                  <SkeletonBlock key={itemIndex} className="h-28 w-full" />
                ))}
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="space-y-5">
          {Array.from({ length: 4 }).map((_, index) => (
            <Card
              key={index}
              className="rounded-3xl border border-[#E9EEF5] bg-white py-0 shadow-sm ring-0"
            >
              <CardHeader className="border-b border-[#E9EEF5] px-6 py-5">
                <SkeletonBlock className="h-6 w-32" />
              </CardHeader>
              <CardContent className="space-y-3 px-6 py-5">
                {Array.from({ length: 3 }).map((__, itemIndex) => (
                  <SkeletonBlock key={itemIndex} className="h-20 w-full" />
                ))}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}

