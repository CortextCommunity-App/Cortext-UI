"use client";

/* eslint-disable @next/next/no-img-element */

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  startOfMonth,
  startOfWeek,
} from "date-fns";
import {
  CalendarBlank,
  Check,
  MapPin,
  MagnifyingGlass,
  Plus,
  Users,
  Ticket,
} from "@phosphor-icons/react";
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  CheckCircle2,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CreateEventModal } from "@/components/events/CreateEventModal";
import { EventTicketModal } from "@/components/events/EventTicketModal";
import { eventService, type RawBackendEvent } from "@/services/event.service";
import { apiClient } from "@/lib/api-client";
import { useAuthStore } from "@/store/useAuthStore";
import { sileo } from "sileo";

const categoryPills = [
  { label: "All", type: undefined },
  { label: "Hackathon", type: "HACKATHON" },
  { label: "Workshop", type: "WORKSHOP" },
  { label: "Tech Talk", type: "TECH_TALK" },
  { label: "Seminar", type: "SEMINAR" },
] as const;

function displayType(value?: string) {
  return (value || "WORKSHOP").replaceAll("_", " ");
}

function formatDate(value?: string) {
  return value
    ? new Date(value).toLocaleString([], {
        dateStyle: "medium",
        timeStyle: "short",
      })
    : "Date to be announced";
}

function eventBadgeClass(eventType?: string) {
  const t = (eventType || "").toUpperCase();
  if (t.includes("HACKATHON")) return "border-blue-200/60 bg-blue-50 text-blue-700";
  if (t.includes("WORKSHOP")) return "border-amber-200/60 bg-amber-100 text-amber-800";
  if (t.includes("SEMINAR")) return "border-emerald-200/60 bg-emerald-100 text-emerald-800";
  return "border-purple-200/60 bg-purple-100 text-purple-800";
}

export function EventsOverview() {
  const router = useRouter();
  const authUser = useAuthStore((state) => state.user);

  const [activeMainTab, setActiveMainTab] = useState<"browse" | "registrations">("browse");
  const [events, setEvents] = useState<RawBackendEvent[]>([]);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | undefined>();
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);

  const [viewMode, setViewMode] = useState<"grid" | "calendar">("grid");
  const [calendarMonth, setCalendarMonth] = useState(() => startOfMonth(new Date()));

  const [selectedTicketEvent, setSelectedTicketEvent] = useState<RawBackendEvent | null>(null);
  const [ticketData, setTicketData] = useState<{
    ticketCode?: string;
    fullName?: string;
    email?: string;
    userId?: string;
  } | null>(null);

  async function handleViewTicket(evt: RawBackendEvent) {
    setSelectedTicketEvent(evt);
    try {
      const res = await apiClient.get<Record<string, unknown>>(`/events/${evt.id}/ticket`);
      const payload = (res?.payload ?? res?.data ?? res) as Record<string, unknown>;
      if (payload && (payload.ticketCode || payload.ticket_code)) {
        setTicketData({
          ticketCode: (payload.ticketCode ?? payload.ticket_code) as string,
          fullName: (payload.fullName ?? payload.full_name) as string,
          email: payload.email as string,
          userId: (payload.userId ?? payload.user_id) as string,
        });
      }
    } catch {
      sileo.info({
        title: "Ticket Details",
        description: "Your entrance pass is ready. Please check your registered email for additional copy!",
      });
    }
  }

  const userRole = (authUser?.role || "STUDENT").toUpperCase();
  const isAdmin = userRole === "ADMIN" || userRole === "PLATFORM_ADMIN";
  const canCreate = isAdmin || userRole === "INSTRUCTOR";

  async function loadEvents(type = selectedCategory, query = search) {
    setLoading(true);
    try {
      const page = await eventService.getEvents({ type, search: query, size: 40 });
      const items = Array.isArray(page?.content) ? page.content : [];
      setEvents(items);
    } catch (err) {
      console.error("Failed to load events from DB:", err);
      setEvents([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadEvents();
  }, []);

  async function handleCreated(created: RawBackendEvent) {
    if (!created.id) {
      setCreating(false);
      await loadEvents();
      return;
    }

    const createdEvent: RawBackendEvent = {
      ...created,
      id: created.id,
      title: created.title || "Untitled Event",
      organizerId: created.organizerId || authUser?.id,
      isRegistered: true,
      isCurrentUserRegistered: true,
      registrationCount: created.registrationCount ?? 1,
    };
    setEvents((current) => [
      createdEvent,
      ...current.filter((item) => String(item.id) !== String(createdEvent.id)),
    ]);
    setCreating(false);
    await loadEvents();
  }

  const uniqueEvents = useMemo(() => {
    return Array.from(new Map(events.map((event) => [String(event.id), event])).values());
  }, [events]);

  // Registered events for "My Registrations" tab
  const myRegisteredEvents = useMemo(() => {
    return uniqueEvents.filter((e) => Boolean(e.isRegistered ?? e.isCurrentUserRegistered));
  }, [uniqueEvents]);

  // Calendar days
  const calendarDays = useMemo(
    () =>
      eachDayOfInterval({
        start: startOfWeek(startOfMonth(calendarMonth)),
        end: endOfWeek(endOfMonth(calendarMonth)),
      }),
    [calendarMonth]
  );

  const eventsForDay = (day: Date) =>
    Array.from(
      new Map(
        uniqueEvents
          .filter((event) => {
            const start = event.startDatetime || event.startDate;
            return (
              start &&
              !Number.isNaN(new Date(start).getTime()) &&
              isSameDay(new Date(start), day)
            );
          })
          .map((event) => [String(event.id), event])
      ).values()
    );

  const displayedEvents = activeMainTab === "registrations" ? myRegisteredEvents : uniqueEvents;

  return (
    <div className="relative min-h-full overflow-hidden px-2 py-4 sm:px-4">
      {/* Decorative Glows */}
      <div className="pointer-events-none absolute -left-24 -top-20 h-80 w-80 rounded-full bg-[#6FA8DC]/20 blur-3xl" />
      <div className="pointer-events-none absolute right-0 top-72 h-56 w-56 rounded-full bg-[#F58220]/10 blur-3xl" />

      <section className="relative mx-auto max-w-7xl space-y-6">
        {/* Top Header: Title & Create Event Button */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#F58220]">
              COMMUNITY EVENTS &amp; SESSIONS
            </p>
            <h1 className="mt-1 text-3xl font-black tracking-tight text-[#082B63] sm:text-4xl">
              Events &amp; Hackathons
            </h1>
            <p className="mt-1.5 text-sm text-slate-600 max-w-xl">
              Discover workshops, hackathons, and technical masterclasses from industry practitioners.
            </p>
          </div>

          {canCreate && (
            <Button
              onClick={() => setCreating(true)}
              className="h-11 rounded-2xl bg-[#0B3F8C] hover:bg-[#082B63] px-5 font-bold text-white shadow-xs"
            >
              <Plus size={18} weight="bold" className="mr-1.5" />
              Create Event
            </Button>
          )}
        </div>

        {/* Top Segmented Tabs: Browse Events vs My Registrations */}
        <div className="flex items-center gap-2 border-b border-slate-200/80 pb-3">
          <button
            type="button"
            onClick={() => setActiveMainTab("browse")}
            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition-all ${
              activeMainTab === "browse"
                ? "bg-[#082B63] text-white shadow-xs"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200/80"
            }`}
          >
            <CalendarBlank size={17} weight="bold" />
            <span>Browse Events</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveMainTab("registrations")}
            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition-all ${
              activeMainTab === "registrations"
                ? "bg-[#082B63] text-white shadow-xs"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200/80"
            }`}
          >
            <Ticket size={17} weight="bold" />
            <span>My Registrations</span>
            <span
              className={`rounded-full px-2 py-0.5 text-xs font-mono font-bold ${
                activeMainTab === "registrations"
                  ? "bg-white/20 text-white"
                  : "bg-slate-200 text-slate-700"
              }`}
            >
              {myRegisteredEvents.length}
            </span>
          </button>
        </div>

        {/* Action & Filter Bar: Search + Category Pills + View Switcher */}
        <div className="flex flex-col gap-4 rounded-3xl border border-slate-200/80 bg-white p-4 shadow-xs">
          {/* Top Row: Search Input & View Switcher */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            {/* Search Input */}
            <div className="relative flex-1 max-w-lg">
              <MagnifyingGlass
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                size={18}
              />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") void loadEvents();
                }}
                placeholder="Search events by title or location..."
                className="h-11 w-full rounded-2xl border border-slate-200 bg-slate-50/50 pl-10 pr-4 text-sm outline-none transition focus:border-[#0B3F8C] focus:bg-white focus:ring-2 focus:ring-[#0B3F8C]/10"
              />
            </div>

            {/* View Switcher: Grid vs Calendar */}
            <div className="flex items-center gap-1 rounded-2xl border border-slate-200 bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-all ${
                  viewMode === "grid"
                    ? "bg-white text-[#082B63] shadow-xs"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                <LayoutGrid className="h-4 w-4" />
                <span>List / Cards</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode("calendar")}
                className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-all ${
                  viewMode === "calendar"
                    ? "bg-white text-[#082B63] shadow-xs"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                <CalendarIcon className="h-4 w-4" />
                <span>Calendar View</span>
              </button>
            </div>
          </div>

          {/* Bottom Row: Category Filter Pills */}
          <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-slate-100">
            <span className="text-xs font-semibold text-slate-400 mr-1">Categories:</span>
            {categoryPills.map((cat) => (
              <button
                key={cat.label}
                type="button"
                onClick={() => {
                  setSelectedCategory(cat.type);
                  void loadEvents(cat.type);
                }}
                className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition-all ${
                  selectedCategory === cat.type
                    ? "bg-[#082B63] text-white shadow-xs"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200/70"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Content Area: Grid View vs Calendar View */}
        {loading ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div
                key={n}
                className="h-80 animate-pulse rounded-3xl bg-slate-200/70 border border-slate-200/50"
              />
            ))}
          </div>
        ) : viewMode === "calendar" ? (
          /* Calendar View */
          <div className="rounded-3xl border border-slate-200/80 bg-white p-4 sm:p-6 shadow-xs space-y-4">
            {/* Calendar Controls */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label="Previous month"
                  onClick={() => setCalendarMonth((m) => addMonths(m, -1))}
                  className="rounded-xl border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50 shadow-2xs"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  aria-label="Next month"
                  onClick={() => setCalendarMonth((m) => addMonths(m, 1))}
                  className="rounded-xl border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50 shadow-2xs"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setCalendarMonth(startOfMonth(new Date()))}
                  className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 shadow-2xs"
                >
                  Today
                </button>
              </div>

              <h2 className="text-xl font-bold tracking-tight text-[#082B63]">
                {format(calendarMonth, "MMMM yyyy")}
              </h2>

              <div className="hidden sm:block text-xs font-medium text-slate-400">
                Click any event to open details
              </div>
            </div>

            {/* Calendar Days Grid */}
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
              <div className="grid grid-cols-7 border-b border-slate-200 bg-slate-50 text-center">
                {["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"].map((d) => (
                  <div key={d} className="py-2.5 text-[11px] font-bold tracking-wider text-slate-500">
                    {d}
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-7">
                {calendarDays.map((day) => {
                  const dayEvents = eventsForDay(day);
                  const isCurrentMonth = isSameMonth(day, calendarMonth);
                  const isToday = isSameDay(day, new Date());

                  return (
                    <div
                      key={day.toISOString()}
                      className={`min-h-28 border-b border-r border-slate-200 p-2 last:border-r-0 transition-colors ${
                        isCurrentMonth ? "bg-white hover:bg-slate-50/50" : "bg-slate-50/50"
                      }`}
                    >
                      <span
                        className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${
                          isToday
                            ? "bg-[#082B63] text-white"
                            : isCurrentMonth
                            ? "text-slate-700"
                            : "text-slate-300"
                        }`}
                      >
                        {format(day, "d")}
                      </span>
                      <div className="mt-1 space-y-1">
                        {dayEvents.map((evt) => (
                          <button
                            key={String(evt.id)}
                            type="button"
                            onClick={() => router.push(`/events/${evt.id}`)}
                            title={evt.title}
                            className={`w-full truncate text-left rounded-lg border px-2 py-1 text-[11px] font-semibold transition hover:scale-101 ${eventBadgeClass(
                              evt.eventType
                            )}`}
                          >
                            {evt.title || "Event"}
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Calendar Color Legend */}
            <div className="flex flex-wrap items-center gap-4 pt-2 text-xs font-semibold text-slate-600">
              <span className="text-slate-400">Legend:</span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-blue-600" />
                Hackathons
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
                Workshops
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-600" />
                Seminars
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-purple-600" />
                Tech Talks
              </span>
            </div>
          </div>
        ) : displayedEvents.length === 0 ? (
          /* Empty State */
          <div className="rounded-3xl border border-dashed border-slate-300 bg-white/80 py-20 text-center space-y-3">
            <CalendarBlank size={42} className="mx-auto text-slate-300" />
            <h3 className="text-lg font-bold text-[#082B63]">
              {activeMainTab === "registrations"
                ? "No Registered Events Yet"
                : "No Events Found"}
            </h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              {activeMainTab === "registrations"
                ? "Browse available events and register to receive your ticket and QR entrance pass."
                : "Try selecting another category pill or clearing your search query."}
            </p>
            {activeMainTab === "registrations" && (
              <Button
                onClick={() => setActiveMainTab("browse")}
                className="mt-2 rounded-xl bg-[#0B3F8C] text-xs font-semibold text-white"
              >
                Browse All Events
              </Button>
            )}
          </div>
        ) : (
          /* 3-Column Event Card Grid */
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {displayedEvents.map((evt) => {
              const banner = evt.bannerUrl || evt.coverImageUrl;
              const isRegistered = Boolean(evt.isRegistered ?? evt.isCurrentUserRegistered);
              const isOrganizer = Boolean(
                authUser?.id && evt.organizerId && String(authUser.id) === String(evt.organizerId)
              );
              const canManageEvent =
                userRole === "ADMIN" || userRole === "INSTRUCTOR" || isOrganizer;

              return (
                <article
                  key={String(evt.id)}
                  onClick={() => router.push(`/events/${evt.id}`)}
                  className="group overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-xs transition duration-200 hover:-translate-y-1 hover:shadow-lg cursor-pointer flex flex-col justify-between"
                >
                  <div>
                    {/* Banner Cover Image */}
                    <div className="relative h-48 w-full overflow-hidden bg-gradient-to-br from-[#082B63] to-[#2B6CB0]">
                      {banner ? (
                        <img
                          src={banner}
                          alt={evt.title || "Event banner"}
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                          onError={(e) => {
                            e.currentTarget.style.display = "none";
                          }}
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-white/40">
                          <CalendarBlank size={48} />
                        </div>
                      )}
                      <span
                        className={`absolute left-3.5 top-3.5 rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wider backdrop-blur shadow-xs border ${eventBadgeClass(
                          evt.eventType
                        )}`}
                      >
                        {displayType(evt.eventType)}
                      </span>

                      {isRegistered && (
                        <span className="absolute right-3.5 top-3.5 inline-flex items-center gap-1 rounded-full bg-emerald-600 px-2.5 py-0.5 text-[11px] font-bold text-white shadow-xs">
                          <CheckCircle2 className="h-3 w-3" />
                          Registered
                        </span>
                      )}
                    </div>

                    {/* Card Body */}
                    <div className="p-5 space-y-3">
                      <h3 className="line-clamp-2 text-lg font-bold text-[#082B63] group-hover:text-blue-600 transition-colors">
                        {evt.title}
                      </h3>
                      <p className="line-clamp-2 text-xs leading-relaxed text-slate-600">
                        {evt.description || "Join us for practical development sessions and community building."}
                      </p>

                      <div className="space-y-1.5 pt-2 text-xs text-slate-600 border-t border-slate-100">
                        <p className="flex items-center gap-2">
                          <CalendarBlank size={15} className="text-[#0B3F8C] shrink-0" />
                          <span>{formatDate(evt.startDatetime || evt.startDate)}</span>
                        </p>
                        <p className="flex items-center gap-2">
                          <MapPin size={15} className="text-[#F58220] shrink-0" />
                          <span className="truncate">{evt.location || "Online / Phnom Penh"}</span>
                        </p>
                        <p className="flex items-center gap-2">
                          <Users size={15} className="text-[#0B3F8C] shrink-0" />
                          <span>
                            {evt.registrationCount || 0}
                            {evt.maxParticipants ? ` / ${evt.maxParticipants}` : ""} Attendees
                          </span>
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Card Action Buttons */}
                  <div className="p-5 pt-0 flex gap-2">
                    {isAdmin ? (
                      <div className="flex items-center gap-2 w-full">
                        <Button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            router.push(`/events/${evt.id}`);
                          }}
                          className="h-10 flex-1 rounded-xl bg-[#0B3F8C] hover:bg-[#082B63] text-xs font-bold text-white shadow-xs"
                        >
                          Manage Event
                        </Button>
                        <Button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            router.push(`/events/${evt.id}`);
                          }}
                          variant="outline"
                          className="h-10 rounded-xl border-slate-200 bg-slate-50 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                        >
                          Details
                        </Button>
                      </div>
                    ) : activeMainTab === "registrations" || isRegistered ? (
                      <div className="flex items-center gap-2 w-full">
                        <Button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            void handleViewTicket(evt);
                          }}
                          className="h-10 flex-1 rounded-xl bg-[#0B3F8C] hover:bg-[#082B63] text-xs font-bold text-white shadow-xs"
                        >
                          <Ticket size={15} weight="bold" className="mr-1.5" />
                          View Ticket
                        </Button>
                        <Button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            router.push(`/events/${evt.id}`);
                          }}
                          variant="outline"
                          className="h-10 rounded-xl border-slate-200 bg-slate-50 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                        >
                          Details
                        </Button>
                      </div>
                    ) : (
                      <Button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          router.push(`/events/${evt.id}`);
                        }}
                        className="h-10 w-full rounded-xl bg-[#0B3F8C] hover:bg-[#082B63] text-xs font-bold text-white shadow-xs"
                      >
                        View Details
                      </Button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Create Event Modal */}
      <CreateEventModal open={creating} onOpenChange={setCreating} onCreated={handleCreated} />

      {/* Direct Ticket Modal from Card View */}
      {selectedTicketEvent && (
        <EventTicketModal
          isOpen={Boolean(selectedTicketEvent)}
          onOpenChange={(open) => {
            if (!open) {
              setSelectedTicketEvent(null);
              setTicketData(null);
            }
          }}
          event={selectedTicketEvent}
          attendee={{
            userId: ticketData?.userId || authUser?.id || "user",
            fullName:
              ticketData?.fullName ||
              `${authUser?.firstName || ""} ${authUser?.lastName || ""}`.trim() ||
              authUser?.username ||
              "Valued Learner",
            email: ticketData?.email || authUser?.email || "student@cortex.edu",
            ticketCode:
              ticketData?.ticketCode ||
              `TKT-CORTEX-${String(selectedTicketEvent.id).toUpperCase().slice(-6)}`,
          }}
        />
      )}
    </div>
  );
}
export default EventsOverview;
