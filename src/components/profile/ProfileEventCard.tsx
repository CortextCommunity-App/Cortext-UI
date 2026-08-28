import Link from "next/link";
import { CalendarBlank, Trophy } from "@phosphor-icons/react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { ProfileEvent } from "./types";

type ProfileEventCardProps = {
  event: ProfileEvent;
  compact?: boolean;
};

const typeStyles: Record<ProfileEvent["type"], string> = {
  Workshop: "bg-primary/10 text-primary border-primary/20",
  Hackathon: "bg-amber-500/10 text-amber-800 border-amber-500/20",
  "Q&A Session": "bg-blue-50 text-blue-700 border-blue-200/60",
};

const statusStyles: Record<ProfileEvent["status"], string> = {
  Upcoming: "bg-amber-50 text-amber-700 border-amber-200/60",
  Joined: "bg-emerald-50 text-emerald-700 border-emerald-200/60",
};

export function ProfileEventCard({
  event,
  compact = false,
}: ProfileEventCardProps) {
  return (
    <div className={cn(
      "rounded-2xl border border-border/60 bg-white shadow-2xs transition duration-200 hover:-translate-y-0.5 hover:shadow-md hover:border-border",
      compact ? "p-4" : "p-5"
    )}>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2">
            <Badge className={cn("rounded-full border px-2.5 py-0.5 text-xs font-semibold shadow-none", typeStyles[event.type])}>
              {event.type}
            </Badge>
            <Badge className={cn("rounded-full border px-2.5 py-0.5 text-xs font-semibold shadow-none", statusStyles[event.status])}>
              {event.status}
            </Badge>
          </div>

          <div className="space-y-1.5">
            <h3 className={cn("font-semibold text-[#082B63]", compact ? "text-base" : "text-lg")}>
              {event.title}
            </h3>
            <p className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
              <CalendarBlank size={15} />
              <span>{event.date}</span>
            </p>
            <p className="text-xs text-muted-foreground">Organized by {event.organizer}</p>
          </div>
        </div>

        {!compact ? (
          <Button
            asChild
            variant="outline"
            className="h-9 rounded-xl border-border/80 text-xs font-semibold hover:bg-muted self-start shrink-0"
          >
            <Link href="/events">View Event</Link>
          </Button>
        ) : null}
      </div>

      {compact ? (
        <div className="mt-3 inline-flex items-center gap-2 rounded-xl bg-muted/40 px-3 py-2 text-xs font-medium text-primary">
          <Trophy size={15} />
          Keep your schedule ready for this session.
        </div>
      ) : null}
    </div>
  );
}
