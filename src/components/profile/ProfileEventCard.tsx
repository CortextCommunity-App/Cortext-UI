import Link from "next/link";
import { JetBrains_Mono } from "next/font/google";
import { CalendarBlank, MapPin, Ticket, CheckCircle, ArrowRight } from "@phosphor-icons/react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { ProfileEvent } from "./types";

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

type ProfileEventCardProps = {
  event: ProfileEvent;
  compact?: boolean;
};

export function ProfileEventCard({
  event,
  compact = false,
}: ProfileEventCardProps) {
  const isCheckedIn = Boolean(event.checkedIn);
  const targetHref = event.id ? `/events/${event.id}` : "/events";

  return (
    <div className={cn(
      "rounded-2xl border border-slate-200/80 bg-white shadow-xs transition duration-200 hover:-translate-y-0.5 hover:shadow-md hover:border-slate-300 flex flex-col justify-between",
      compact ? "p-4" : "p-5"
    )}>
      <div className="space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {event.type && (
              <Badge className="rounded-full border border-blue-200/60 bg-blue-50/80 px-2.5 py-0.5 text-xs font-semibold text-blue-700 shadow-none">
                {event.type}
              </Badge>
            )}
            {isCheckedIn ? (
              <Badge className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 shadow-none flex items-center gap-1">
                <CheckCircle size={13} weight="fill" className="text-emerald-600" />
                <span>✓ Checked In</span>
              </Badge>
            ) : (
              <Badge className="rounded-full border border-sky-200 bg-sky-50 px-2.5 py-0.5 text-xs font-semibold text-sky-700 shadow-none">
                Registered
              </Badge>
            )}
          </div>

          {event.ticketCode && (
            <div className={cn("inline-flex items-center gap-1 rounded-md bg-slate-100/90 border border-slate-200 px-2 py-0.5 text-[11px] font-mono font-medium text-slate-700", jetbrainsMono.className)}>
              <Ticket size={12} className="text-slate-500" />
              <span>{event.ticketCode.length > 14 ? `${event.ticketCode.slice(0, 14)}...` : event.ticketCode}</span>
            </div>
          )}
        </div>

        <div className="space-y-1.5">
          <Link href={targetHref} className="group">
            <h3 className={cn("font-bold text-[#082B63] group-hover:text-blue-600 transition-colors leading-snug", compact ? "text-sm" : "text-base")}>
              {event.title}
            </h3>
          </Link>
          
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1">
              <CalendarBlank size={14} className="text-slate-400" />
              <span>{event.date}</span>
            </span>
            {event.location && (
              <span className="inline-flex items-center gap-1">
                <MapPin size={14} className="text-slate-400" />
                <span className="truncate max-w-[180px]">{event.location}</span>
              </span>
            )}
          </div>

          {event.organizer && (
            <p className="text-[11px] text-slate-400 font-mono">Organized by {event.organizer}</p>
          )}
        </div>
      </div>

      {!compact && (
        <div className="pt-4 mt-2 border-t border-slate-100 flex items-center justify-end">
          <Button
            asChild
            variant="ghost"
            size="sm"
            className="h-8 rounded-xl text-xs font-semibold text-[#0B3F8C] hover:bg-blue-50/80 gap-1"
          >
            <Link href={targetHref}>
              <span>View Event Details</span>
              <ArrowRight size={13} />
            </Link>
          </Button>
        </div>
      )}
    </div>
  );
}
