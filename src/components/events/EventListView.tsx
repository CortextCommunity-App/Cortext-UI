"use client";

/* eslint-disable @next/next/no-img-element */

import * as React from "react";
import { useRouter } from "next/navigation";
import { JetBrains_Mono } from "next/font/google";
import { CalendarBlank, MapPin, Clock } from "@phosphor-icons/react";
import { MoreHorizontal, Pencil, Trash2, Ticket } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { CalendarEvent } from "@/store/use-event-store";
import { cn } from "@/lib/utils";

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

type EventListViewProps = {
  events: CalendarEvent[];
  currentUser?: {
    id?: string;
    role?: string;
  };
  actionLabel?: string;
  onEditEvent?: (event: CalendarEvent) => void;
  onDeleteEvent?: (event: CalendarEvent) => void;
};

export function EventListView({
  events,
  currentUser,
  actionLabel,
  onEditEvent,
  onDeleteEvent,
}: EventListViewProps) {
  const router = useRouter();

  const userRole = (currentUser?.role || "student").toUpperCase();
  const userId = currentUser?.id;

  if (events.length === 0) {
    return (
      <div className="flex h-64 w-full flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-white p-6 text-center">
        <CalendarBlank size={36} className="text-slate-400 animate-pulse" />
        <p className="mt-4 text-base font-semibold text-[#082B63]">No events found</p>
        <p className="mt-1 text-sm text-slate-500">
          Try adjusting your search query or filters.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
      {events.map((event) => {
        const eventType = event.eventType;
        let colorClasses = "bg-blue-50 text-blue-700 border-blue-200/80";
        if (eventType === "Workshop") {
          colorClasses = "bg-amber-50 text-amber-700 border-amber-200/80";
        } else if (eventType === "Tech Talk") {
          colorClasses = "bg-purple-50 text-purple-700 border-purple-200/80";
        } else if (eventType === "Seminar") {
          colorClasses = "bg-emerald-50 text-emerald-700 border-emerald-200/80";
        }

        const startStr = event.startDatetime
          ? new Date(event.startDatetime).toLocaleString([], {
              dateStyle: "medium",
              timeStyle: "short",
            })
          : "";

        const canManage =
          userRole === "ADMIN" ||
          (Boolean(userId) && Boolean(event.organizerId) && userId === event.organizerId);

        return (
          <Card
            key={event.id}
            onClick={() => router.push(`/events/${event.id}`)}
            className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/80 bg-white transition-all duration-200 hover:shadow-md hover:border-blue-300 cursor-pointer shadow-2xs"
          >
            {/* Card Cover Image Header */}
            <div className="relative w-full h-48 bg-gradient-to-br from-[#0B3F8C]/15 to-[#E9EEF5]/60 flex items-center justify-center rounded-t-xl border-b border-slate-100 overflow-visible">
              {event.coverImageUrl ? (
                <img
                  src={event.coverImageUrl}
                  alt={event.title}
                  className="w-full h-48 object-cover rounded-t-xl transition-transform duration-300 group-hover:scale-102"
                />
              ) : (
                <div className="flex flex-col items-center justify-center">
                  <CalendarBlank size={36} className="text-blue-900/30 transition-transform duration-300 group-hover:scale-110" />
                </div>
              )}

              {/* Overlapping Actions Menu (Admin or Organizer Only) */}
              {canManage && (
                <div
                  className="absolute right-3 top-3 z-10"
                  onClick={(e) => e.stopPropagation()}
                >
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 rounded-lg bg-white/90 backdrop-blur-sm hover:bg-white text-slate-700 shadow-xs border border-slate-200/80 transition-colors"
                        aria-label="Event actions"
                      >
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-36 rounded-xl">
                      <DropdownMenuItem
                        onClick={(e) => {
                          e.stopPropagation();
                          onEditEvent?.(event);
                        }}
                        className="cursor-pointer text-xs font-medium"
                      >
                        <Pencil className="mr-2 h-3.5 w-3.5 text-slate-400" />
                        Edit Event
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteEvent?.(event);
                        }}
                        className="cursor-pointer text-xs font-medium text-destructive focus:text-destructive"
                      >
                        <Trash2 className="mr-2 h-3.5 w-3.5 text-destructive" />
                        Delete Event
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              )}

              {/* Overlapping Event Type Badge */}
              <span
                className={cn(
                  "absolute -bottom-3 left-4 z-10 inline-flex items-center rounded-md px-2.5 py-0.5 text-[11px] font-mono font-semibold shadow-xs border bg-white/95 backdrop-blur-sm",
                  colorClasses,
                  jetbrainsMono.className,
                )}
              >
                {eventType}
              </span>
            </div>

            {/* Event Info Content */}
            <div className="p-5 pt-6 flex-1 flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <h3 className="text-base font-bold tracking-tight text-[#082B63] group-hover:text-blue-600 transition-colors line-clamp-2">
                  {event.title}
                </h3>
                <div className="space-y-1.5">
                  <div className="flex items-start gap-2 text-xs text-slate-600">
                    <Clock size={15} className="mt-0.5 shrink-0 text-blue-600" />
                    <span className={cn("font-mono", jetbrainsMono.className)}>{startStr}</span>
                  </div>
                  {event.location && (
                    <div className="flex items-start gap-2 text-xs text-slate-600">
                      <MapPin size={15} className="mt-0.5 shrink-0 text-amber-500" />
                      <span className="line-clamp-2">{event.location}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="pt-2">
                <Button
                  onClick={(e) => {
                    e.stopPropagation();
                    router.push(`/events/${event.id}`);
                  }}
                  variant="outline"
                  className="w-full rounded-xl border-slate-200 text-xs font-semibold text-blue-600 hover:bg-blue-50 hover:border-blue-300 transition-all duration-150 inline-flex items-center justify-center gap-1.5"
                >
                  {actionLabel === "View Ticket" ? (
                    <>
                      <Ticket size={14} className="text-blue-600" />
                      <span>View Ticket</span>
                    </>
                  ) : (
                    actionLabel || "View Details"
                  )}
                </Button>
              </div>
            </div>
          </Card>
        );
      })}
    </div>
  );
}
