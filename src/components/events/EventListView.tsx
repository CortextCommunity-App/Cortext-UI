"use client";

/* eslint-disable @next/next/no-img-element */

import * as React from "react";
import { useRouter } from "next/navigation";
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
      <div className="flex h-64 w-full flex-col items-center justify-center rounded-2xl border border-dashed border-[#E9EEF5] bg-white p-6 text-center">
        <CalendarBlank size={36} className="text-[#082B63]/40 animate-pulse" />
        <p className="mt-4 text-base font-semibold text-[#082B63]">No events found</p>
        <p className="mt-1 text-sm text-[#1F2937]/60">
          Try adjusting your search query or filters.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
      {events.map((event) => {
        const eventType = event.eventType;
        let colorClasses = "bg-blue-100 text-blue-700 border border-blue-200/50";
        if (eventType === "Workshop") {
          colorClasses = "bg-yellow-100 text-yellow-700 border border-yellow-200/50";
        } else if (eventType === "Tech Talk") {
          colorClasses = "bg-purple-100 text-purple-700 border border-purple-200/50";
        } else if (eventType === "Seminar") {
          colorClasses = "bg-green-100 text-green-700 border border-green-200/50";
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
            className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-[#E9EEF5] bg-white transition hover:shadow-md hover:border-[#0B3F8C]/30 cursor-pointer"
          >
            {/* Card Cover Image Header */}
            <div className="relative w-full h-48 bg-gradient-to-br from-[#0B3F8C]/15 to-[#E9EEF5]/60 flex items-center justify-center rounded-t-xl border-b border-[#E9EEF5]/40 overflow-visible">
              {event.coverImageUrl ? (
                <img
                  src={event.coverImageUrl}
                  alt={event.title}
                  className="w-full h-48 object-cover rounded-t-xl transition-transform duration-300 group-hover:scale-102"
                />
              ) : (
                <div className="flex flex-col items-center justify-center">
                  <CalendarBlank size={36} className="text-[#0B3F8C]/30 transition-transform duration-300 group-hover:scale-110" />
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
                        className="h-8 w-8 rounded-lg bg-background/80 backdrop-blur-sm hover:bg-background text-foreground shadow-xs border border-border/60 transition-colors"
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
                        <Pencil className="mr-2 h-3.5 w-3.5 text-muted-foreground" />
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
              <span className={`absolute -bottom-3 left-4 z-10 inline-flex items-center rounded-full px-3 py-1 text-[11px] font-bold shadow-sm border bg-background/95 backdrop-blur-sm ${colorClasses}`}>
                {eventType}
              </span>
            </div>

            {/* Event Info Content */}
            <div className="p-5 pt-6 flex-1 flex flex-col justify-between space-y-4">
              <div className="space-y-3.5">
                <h3 className="text-base font-bold tracking-tight text-[#082B63] group-hover:text-[#0B3F8C] transition-colors line-clamp-2">
                  {event.title}
                </h3>
                <div className="space-y-2">
                  <div className="flex items-start gap-2 text-sm text-[#1F2937]/70">
                    <Clock size={16} className="mt-0.5 shrink-0 text-[#1E73BE]" />
                    <span>{startStr}</span>
                  </div>
                  {event.location && (
                    <div className="flex items-start gap-2 text-sm text-[#1F2937]/70">
                      <MapPin size={16} className="mt-0.5 shrink-0 text-[#F58220]" />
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
                  className="w-full rounded-xl border-[#E9EEF5] text-xs font-semibold text-[#0B3F8C] hover:bg-[#EAF2FF] hover:border-[#0B3F8C]/30 transition inline-flex items-center justify-center gap-1.5"
                >
                  {actionLabel === "View Ticket" ? (
                    <>
                      <Ticket size={14} className="text-[#0B3F8C]" />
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
