import { Bell, X } from "@phosphor-icons/react/dist/ssr";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

export function PinnedAnnouncement() {
  return (
    <Card className="rounded-2xl border border-[#E9EEF5] border-l-4 border-l-[#F58220] bg-white py-0 shadow-sm ring-0 transition-all duration-200 ease-out motion-reduce:transition-none">
      <CardContent className="px-5 py-4">
        <div className="flex items-start justify-between gap-4">
          <div className="flex min-w-0 items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F58220]/10 text-[#F58220]">
              <Bell size={18} weight="fill" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <Badge className="rounded-xl bg-[#FFF4E8] px-3 py-1 text-[#F58220] hover:bg-[#FFF4E8]">
                  Announcement
                </Badge>
                <h2 className="text-sm font-semibold text-[#082B63]">
                  Community Guidelines
                </h2>
              </div>
              <p className="mt-2 text-sm leading-6 text-[#1F2937]/72">
                Ask clear questions, add helpful tags, and mark useful answers.
              </p>
            </div>
          </div>

          <button
            type="button"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#E9EEF5] bg-white text-[#1F2937]/50 transition hover:bg-[#F8FAFC] hover:text-[#082B63]"
            aria-label="Dismiss announcement"
          >
            <X size={16} />
          </button>
        </div>
      </CardContent>
    </Card>
  );
}
