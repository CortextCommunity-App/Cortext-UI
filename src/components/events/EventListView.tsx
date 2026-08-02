"use client";

/* eslint-disable @next/next/no-img-element */

import * as React from "react";
import { CalendarBlank, MapPin, Clock } from "@phosphor-icons/react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { CalendarEvent } from "@/store/use-event-store";

type EventListViewProps = {
  events: CalendarEvent[];
  onEventClick: (event: CalendarEvent) => void;
};

export function EventListView({ events, onEventClick }: EventListViewProps) {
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

        return (
          <Card
            key={event.id}
            onClick={() => onEventClick(event)}
            className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-[#E9EEF5] bg-white transition hover:shadow-md hover:border-[#0B3F8C]/30 cursor-pointer"
          >
            {/* Card Cover Image Header */}
            <div className="relative w-full h-40 bg-gradient-to-br from-[#0B3F8C]/15 to-[#E9EEF5]/60 flex items-center justify-center rounded-t-2xl border-b border-[#E9EEF5]/40">
              {event.coverImageUrl ? (
                <img
                  src={event.coverImageUrl}
                  alt={event.title}
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-103"
                />
              ) : (
                <CalendarBlank size={36} className="text-[#0B3F8C]/30 transition-transform duration-300 group-hover:scale-110" />
              )}
              {/* Overlapping Event Type Badge */}
              <span className={`absolute -bottom-3 left-4 z-10 inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-bold shadow-xs border ${colorClasses}`}>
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
                  variant="outline"
                  className="w-full rounded-xl border-[#E9EEF5] text-xs font-semibold text-[#0B3F8C] hover:bg-[#EAF2FF] hover:border-[#0B3F8C]/30 transition"
                >
                  View Details
                </Button>
              </div>
            </div>
          </Card>
        );
      })}
    </div>
  );
}
