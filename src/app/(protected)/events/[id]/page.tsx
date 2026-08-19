"use client";

/* eslint-disable @next/next/no-img-element */

import * as React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { useParams } from "next/navigation";
import { ChevronLeft, Calendar, Clock, MapPin, User } from "lucide-react";
import { CalendarBlank } from "@phosphor-icons/react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useEventStore } from "@/store/use-event-store";

function getEventTypeBadgeClasses(eventType: string): string {
  switch (eventType) {
    case "Workshop":
      return "bg-yellow-100 text-yellow-700 border border-yellow-200/60";
    case "Tech Talk":
      return "bg-purple-100 text-purple-700 border border-purple-200/60";
    case "Seminar":
      return "bg-green-100 text-green-700 border border-green-200/60";
    default:
      return "bg-blue-100 text-blue-700 border border-blue-200/60";
  }
}

function getDefaultOrganizer(eventType: string): string {
  switch (eventType) {
    case "Workshop":
      return "Cortex Learning Team";
    case "Tech Talk":
      return "Cortex Speaker Series";
    case "Seminar":
      return "Cortex Academic Committee";
    default:
      return "Cortex Community";
  }
}

function buildDescriptionParagraphs(title: string, eventType: string): string[] {
  return [
    `Join us for <strong>${title}</strong>, an exciting ${eventType} hosted by Cortex Community.`,
    "This event is designed to bring students and instructors together to learn, collaborate, and grow. Whether you are a seasoned developer or just starting out, there is something here for everyone.",
    "__list__",
    "Spots are limited — RSVP today to secure your place!",
  ];
}

const LIST_ITEMS = [
  "Engaging sessions led by experienced practitioners",
  "Hands-on activities and group challenges",
  "Networking opportunities with peers and instructors",
  "Q&A with speakers and community mentors",
];

export default function EventDetailPage() {
  const params = useParams<{ id: string }>();
  const eventId = params.id;

  const events = useEventStore((state) => state.events);
  const hasHydrated = useEventStore((state) => state.hasHydrated);

  React.useEffect(() => {
    useEventStore.persist.rehydrate();
  }, []);

  if (!hasHydrated) {
    return (
      <div className="flex h-96 w-full items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#0B3F8C] border-t-transparent" />
          <p className="text-sm font-medium text-[#082B63]">Loading event...</p>
        </div>
      </div>
    );
  }

  const event = events.find((e) => e.id === eventId);

  if (!event) {
    notFound();
  }

  const badgeClasses = getEventTypeBadgeClasses(event.eventType);
  const organizer = getDefaultOrganizer(event.eventType);
  const paragraphs = buildDescriptionParagraphs(event.title, event.eventType);

  const formattedDate = new Date(event.startDatetime).toLocaleDateString([], {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const formattedTime = new Date(event.startDatetime).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });

  const formattedEndTime = event.endDatetime
    ? new Date(event.endDatetime).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      })
    : null;

  return (
    <div className="w-full max-w-none min-w-0 px-4 sm:px-5 lg:px-6 py-4 sm:py-5">
      {/* Back Link */}
      <Link
        href="/events"
        className="mb-6 inline-flex items-center gap-1 text-sm font-semibold text-[#0B3F8C] hover:text-[#082B63] transition-colors"
      >
        <ChevronLeft className="h-4 w-4" />
        Back to Events
      </Link>

      {/* Hero Banner */}
      <div className="relative mb-8 w-full h-64 md:h-80 rounded-xl overflow-hidden">
        {event.coverImageUrl ? (
          <img
            src={event.coverImageUrl}
            alt={event.title}
            className="absolute inset-0 h-full w-full object-cover"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-muted flex items-center justify-center">
            <CalendarBlank size={64} className="text-[#0B3F8C]/30" />
          </div>
        )}
        {/* Scrim */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
        {/* Event Type Badge */}
        <div className="absolute bottom-4 left-4">
          <Badge className={`rounded-full px-3 py-1 text-xs font-bold shadow-sm ${badgeClasses}`}>
            {event.eventType}
          </Badge>
        </div>
      </div>

      {/* Two-Column Layout */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Left Column */}
        <div className="md:col-span-2 min-w-0">
          <h1 className="text-3xl font-bold mb-4 text-[#082B63] leading-snug">
            {event.title}
          </h1>
          <Separator className="mb-6" />
          <section>
            <h2 className="text-base font-semibold text-[#082B63] mb-3 uppercase tracking-wider">
              About this Event
            </h2>
            <div className="space-y-3 text-sm leading-relaxed text-[#1F2937]/80">
              {event.description ? (
                /* Render user-authored description — split on blank lines */
                event.description.split("\n\n").map((para, i) => (
                  <p key={i} className="whitespace-pre-line">
                    {para}
                  </p>
                ))
              ) : (
                /* Fallback static content for seed events without a description */
                paragraphs.map((para, i) => {
                  if (para === "__list__") {
                    return (
                      <div key={i}>
                        <p className="mb-1 font-semibold text-[#082B63]">What to expect:</p>
                        <ul className="list-disc list-inside space-y-1 pl-1">
                          {LIST_ITEMS.map((item, j) => (
                            <li key={j}>{item}</li>
                          ))}
                        </ul>
                      </div>
                    );
                  }
                  return <p key={i} dangerouslySetInnerHTML={{ __html: para }} />;
                })
              )}
            </div>
          </section>
        </div>

        {/* Right Column — Sticky Sidebar */}
        <div className="md:col-span-1">
          <Card className="sticky top-6 rounded-2xl border border-[#E9EEF5] bg-white shadow-xs">
            <CardContent className="p-6 space-y-5">
              <h3 className="text-sm font-bold uppercase tracking-wider text-[#082B63]/70">
                Event Details
              </h3>

              <div className="flex items-start gap-3">
                <Calendar className="mt-0.5 h-5 w-5 shrink-0 text-[#0B3F8C]" />
                <div>
                  <p className="text-xs font-semibold text-[#082B63]">Date</p>
                  <p className="text-sm text-[#1F2937]/80 mt-0.5">{formattedDate}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[#0B3F8C]" />
                <div>
                  <p className="text-xs font-semibold text-[#082B63]">Time</p>
                  <p className="text-sm text-[#1F2937]/80 mt-0.5">
                    {formattedEndTime
                      ? `${formattedTime} – ${formattedEndTime}`
                      : formattedTime}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#F58220]" />
                <div>
                  <p className="text-xs font-semibold text-[#082B63]">Location</p>
                  <p className="text-sm text-[#1F2937]/80 mt-0.5">
                    {event.location ?? "To be announced"}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <User className="mt-0.5 h-5 w-5 shrink-0 text-[#1E73BE]" />
                <div>
                  <p className="text-xs font-semibold text-[#082B63]">Organizer</p>
                  <p className="text-sm text-[#1F2937]/80 mt-0.5">{organizer}</p>
                </div>
              </div>

              <Separator />

              <Button
                size="lg"
                className="w-full rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 font-semibold tracking-wide"
              >
                RSVP to Event
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}