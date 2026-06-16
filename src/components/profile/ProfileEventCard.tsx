import Link from "next/link";
import { CalendarBlank, Trophy } from "@phosphor-icons/react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { ProfileEvent } from "./types";

type ProfileEventCardProps = {
  event: ProfileEvent;
  compact?: boolean;
};

const typeStyles: Record<ProfileEvent["type"], string> = {
  Workshop: "bg-[#0B3F8C]/8 text-[#0B3F8C]",
  Hackathon: "bg-[#F5A24A]/18 text-[#9A4F08]",
  "Q&A Session": "bg-[#EAF3FF] text-[#1E73BE]",
};

const statusStyles: Record<ProfileEvent["status"], string> = {
  Upcoming: "bg-[#FFF4E8] text-[#F58220]",
  Joined: "bg-[#E8F7EE] text-[#177245]",
};

export function ProfileEventCard({
  event,
  compact = false,
}: ProfileEventCardProps) {
  return (
    <Card className="rounded-2xl border border-[#E9EEF5] bg-white py-0 shadow-sm ring-0 transition duration-200 hover:-translate-y-0.5 hover:shadow-lg">
      <CardContent className={`space-y-4 ${compact ? "px-4 py-4" : "px-5 py-5"}`}>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2">
              <Badge className={`rounded-full px-3 py-1 text-xs font-semibold ${typeStyles[event.type]}`}>
                {event.type}
              </Badge>
              <Badge className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[event.status]}`}>
                {event.status}
              </Badge>
            </div>

            <div className="space-y-1.5">
              <h3 className={`${compact ? "text-base" : "text-lg"} font-semibold text-[#082B63]`}>
                {event.title}
              </h3>
              <p className="inline-flex items-center gap-2 text-sm text-[#1F2937]/70">
                <CalendarBlank size={16} />
                {event.date}
              </p>
              <p className="text-sm text-[#1F2937]/68">Organized by {event.organizer}</p>
            </div>
          </div>

          {!compact ? (
            <Button
              asChild
              variant="outline"
              className="h-10 rounded-xl border-[#E9EEF5] px-4 text-[#082B63] hover:bg-[#E9EEF5]/60"
            >
              <Link href="/events">View Event</Link>
            </Button>
          ) : null}
        </div>

        {compact ? (
          <div className="inline-flex items-center gap-2 rounded-xl bg-[#F8FAFC] px-3 py-2 text-sm font-medium text-[#0B3F8C]">
            <Trophy size={16} />
            Keep your schedule ready for this session.
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}
