"use client";

/* eslint-disable @typescript-eslint/no-explicit-any */

import * as React from "react";
import { useRouter } from "next/navigation";
import { JetBrains_Mono } from "next/font/google";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import interactionPlugin from "@fullcalendar/interaction";
import {
  MagnifyingGlass,
  Funnel,
  CalendarBlank,
  List,
} from "@phosphor-icons/react";
import { Calendar, Plus, Ticket } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CreateEventDialog } from "@/components/events/CreateEventDialog";
import { EventListView } from "@/components/events/EventListView";
import { useEventStore, type CalendarEvent } from "@/store/use-event-store";
import { eventService, normalizeBackendEvent } from "@/services/event.service";
import { cn } from "@/lib/utils";
import { sileo } from "sileo";

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

type CalendarWrapperProps = {
  role: string;
  userId?: string;
  viewMode: "calendar" | "list";
  setViewMode: (view: "calendar" | "list") => void;
};

export default function CalendarWrapper({
  role,
  userId,
  viewMode,
  setViewMode,
}: CalendarWrapperProps) {
  const router = useRouter();
  const currentUserRole = (role || "student").toUpperCase();
  const events = useEventStore((state) => state.events);
  const deleteEventFromStore = useEventStore((state) => state.deleteEvent);
  const hasHydrated = useEventStore((state) => state.hasHydrated);

  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [editingEvent, setEditingEvent] = React.useState<CalendarEvent | null>(null);
  const [eventToDelete, setEventToDelete] = React.useState<CalendarEvent | null>(null);
  const [selectedDate, setSelectedDate] = React.useState<string | undefined>(undefined);
  const [searchQuery, setSearchQuery] = React.useState("");
  const [filterType, setFilterType] = React.useState<string>("All");

  // Rehydrate the store on mount and fetch live backend events
  React.useEffect(() => {
    useEventStore.persist.rehydrate();

    let isCurrent = true;
    async function loadBackendEvents() {
      try {
        const payload = await eventService.getEvents();
        const items = Array.isArray(payload)
          ? payload
          : Array.isArray(payload?.content)
          ? payload.content
          : [];
        if (isCurrent) {
          const normalized = items.map(normalizeBackendEvent);
          useEventStore.setState({ events: normalized });
        }
      } catch (err) {
        console.warn("Spring Boot GET /api/v1/events warning:", err);
      }
    }
    loadBackendEvents();

    return () => {
      isCurrent = false;
    };
  }, []);

  const filteredEvents = React.useMemo(() => {
    if (!events) return [];
    return events.filter((event) => {
      const matchesType = filterType === "All" || event.eventType === filterType;
      const matchesSearch =
        event.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (event.location && event.location.toLowerCase().includes(searchQuery.toLowerCase()));
      return matchesType && matchesSearch;
    });
  }, [events, filterType, searchQuery]);

  const calendarEvents = React.useMemo(() => {
    return filteredEvents.map((event) => ({
      id: event.id,
      title: event.title,
      start: event.startDatetime,
      extendedProps: {
        eventType: event.eventType,
        location: event.location,
      },
    }));
  }, [filteredEvents]);

  const registeredEvents = React.useMemo(() => {
    if (!events) return [];
    const targetUserId = userId || "student-1";
    return events.filter((event) => event.attendeeIds?.includes(targetUserId));
  }, [events, userId]);

  const managedEvents = React.useMemo(() => {
    if (!events) return [];
    if (currentUserRole !== "ADMIN") return [];
    return events.filter(
      (event) => event.organizerId === userId || !event.organizerId || currentUserRole === "ADMIN",
    );
  }, [events, userId, currentUserRole]);

  function handleDateClick(info: { dateStr: string }) {
    setSelectedDate(info.dateStr);
    setDialogOpen(true);
  }

  function handleCreateEventClick() {
    setSelectedDate(undefined);
    setDialogOpen(true);
  }

  function handleEventClick(info: any) {
    const eventId = info.event.id;
    router.push(`/events/${eventId}`);
  }

  function renderEventContent(eventInfo: any) {
    const eventType = eventInfo.event.extendedProps.eventType;
    const start = eventInfo.event.start;
    const timeStr = start
      ? new Intl.DateTimeFormat("en-US", {
          hour: "numeric",
          minute: "2-digit",
          hour12: true,
        }).format(start)
      : "";

    let barColor = "bg-blue-500";
    let bgClasses = "bg-blue-50/80 border-blue-200/70 text-blue-900";
    if (eventType === "Workshop") {
      barColor = "bg-amber-500";
      bgClasses = "bg-amber-50/80 border-amber-200/70 text-amber-900";
    } else if (eventType === "Seminar" || eventType === "Tech Talk") {
      barColor = "bg-purple-500";
      bgClasses = "bg-purple-50/80 border-purple-200/70 text-purple-900";
    } else if (eventType === "Hackathon") {
      barColor = "bg-emerald-500";
      bgClasses = "bg-emerald-50/80 border-emerald-200/70 text-emerald-900";
    }

    return (
      <div
        className={cn(
          "flex items-center w-full rounded-lg border pl-1.5 pr-2 py-1 text-[11px] font-medium shadow-2xs gap-1.5 truncate cursor-pointer transition-colors hover:opacity-95",
          bgClasses,
        )}
        title={`${eventInfo.event.title} (${eventType})`}
      >
        <span className={cn("w-1 h-3.5 rounded-full shrink-0", barColor)} />
        {timeStr && (
          <span className={cn("font-mono text-[10px] opacity-75 shrink-0", jetbrainsMono.className)}>
            {timeStr} •
          </span>
        )}
        <span className="truncate font-semibold">{eventInfo.event.title}</span>
      </div>
    );
  }

  if (!hasHydrated) {
    return (
      <div className="flex h-96 w-full items-center justify-center rounded-2xl border border-slate-200/80 bg-white">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#0B3F8C] border-t-transparent" />
          <p className="text-sm font-mono text-[#082B63]">Loading Calendar...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
      {/* IDE Window Header Bar */}
      <div className="flex h-10 items-center justify-between border-b border-slate-200/80 bg-slate-100/80 px-4">
        {/* Left: 3 Muted Traffic-Light Dots */}
        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-full bg-rose-400/60 border border-rose-300/40" />
          <span className="h-3 w-3 rounded-full bg-amber-400/60 border border-amber-300/40" />
          <span className="h-3 w-3 rounded-full bg-emerald-400/60 border border-emerald-300/40" />
        </div>

        {/* Center: File Path */}
        <div className={cn("text-xs font-mono text-slate-500 font-medium", jetbrainsMono.className)}>
          ~/cortex/events/calendar.tsx
        </div>

        {/* Task 2: Active View Mode Toggle with Orange Accent */}
        <div className="flex items-center gap-1 rounded-lg border border-slate-200/80 bg-white p-0.5 shadow-2xs">
          <button
            type="button"
            onClick={() => setViewMode("calendar")}
            className={cn(
              "flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-mono font-medium transition-colors duration-150 active:scale-[0.98] cursor-pointer",
              viewMode === "calendar"
                ? "text-orange-600 bg-orange-50 border border-orange-200 font-bold"
                : "text-slate-500 hover:text-slate-900 hover:bg-slate-50 border border-transparent",
              jetbrainsMono.className,
            )}
            title="Calendar View"
          >
            <CalendarBlank size={13} weight={viewMode === "calendar" ? "bold" : "regular"} />
            <span className="hidden sm:inline">calendar</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode("list")}
            className={cn(
              "flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-mono font-medium transition-colors duration-150 active:scale-[0.98] cursor-pointer",
              viewMode === "list"
                ? "text-orange-600 bg-orange-50 border border-orange-200 font-bold"
                : "text-slate-500 hover:text-slate-900 hover:bg-slate-50 border border-transparent",
              jetbrainsMono.className,
            )}
            title="List View"
          >
            <List size={13} weight={viewMode === "list" ? "bold" : "regular"} />
            <span className="hidden sm:inline">list</span>
          </button>
        </div>
      </div>

      <Tabs className="w-full" defaultValue="browse">
        {/* Task 2: Flat Sub-Tabs with Orange Border Highlight */}
        <div className="border-b border-slate-200/80 bg-slate-50/50 px-4">
          <TabsList className="bg-transparent border-0 p-0 h-auto space-x-2">
            <TabsTrigger
              value="browse"
              className={cn(
                "flex items-center gap-2 rounded-t-xl px-4 py-2.5 text-xs font-mono font-medium transition-colors duration-150 active:scale-[0.98] cursor-pointer whitespace-nowrap border-b-2 data-[state=active]:border-orange-500 data-[state=active]:text-orange-600 data-[state=active]:bg-white data-[state=active]:font-bold text-slate-500 hover:text-slate-900 hover:bg-slate-100/60 shadow-none -mb-px",
                jetbrainsMono.className,
              )}
            >
              <Calendar size={14} className="text-orange-500" />
              <span>events.tsx</span>
              <span className="font-sans text-[11px] text-slate-400 font-normal hidden sm:inline">(Browse Events)</span>
            </TabsTrigger>
            {currentUserRole === "ADMIN" ? (
              <TabsTrigger
                value="managed"
                className={cn(
                  "flex items-center gap-2 rounded-t-xl px-4 py-2.5 text-xs font-mono font-medium transition-colors duration-150 active:scale-[0.98] cursor-pointer whitespace-nowrap border-b-2 data-[state=active]:border-orange-500 data-[state=active]:text-orange-600 data-[state=active]:bg-white data-[state=active]:font-bold text-slate-500 hover:text-slate-900 hover:bg-slate-100/60 shadow-none -mb-px",
                  jetbrainsMono.className,
                )}
              >
                <Ticket size={14} />
                <span>managed.json</span>
                {managedEvents.length > 0 && (
                  <span className="font-mono text-[10px] px-1.5 py-0.2 rounded bg-slate-200/80 text-slate-700 font-semibold">
                    {managedEvents.length}
                  </span>
                )}
              </TabsTrigger>
            ) : (
              <TabsTrigger
                value="registered"
                className={cn(
                  "flex items-center gap-2 rounded-t-xl px-4 py-2.5 text-xs font-mono font-medium transition-colors duration-150 active:scale-[0.98] cursor-pointer whitespace-nowrap border-b-2 data-[state=active]:border-orange-500 data-[state=active]:text-orange-600 data-[state=active]:bg-white data-[state=active]:font-bold text-slate-500 hover:text-slate-900 hover:bg-slate-100/60 shadow-none -mb-px",
                  jetbrainsMono.className,
                )}
              >
                <Ticket size={14} />
                <span>registered.json</span>
                {registeredEvents.length > 0 && (
                  <span className="font-mono text-[10px] px-1.5 py-0.2 rounded bg-slate-200/80 text-slate-700 font-semibold">
                    {registeredEvents.length}
                  </span>
                )}
              </TabsTrigger>
            )}
          </TabsList>
        </div>

        <TabsContent value="browse" className="outline-none m-0 animate-in fade-in duration-200">
          {/* Search & Category Filter Toolbar */}
          <div className="flex flex-col gap-3.5 p-4 sm:p-5 border-b border-slate-100 bg-white sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1 max-w-md">
              <MagnifyingGlass className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input
                placeholder="Search events by title or location..."
                className="h-9 rounded-xl border-slate-200 bg-slate-50/50 pl-9 pr-4 shadow-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/10 text-xs sm:text-sm text-slate-800"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            {/* Task 1: Category Filters with Orange-500 Accent */}
            <div className="flex flex-wrap items-center gap-2">
              <span className={cn("hidden md:inline-flex items-center gap-1 text-[11px] font-mono font-semibold text-slate-400 uppercase tracking-wider mr-1", jetbrainsMono.className)}>
                <Funnel size={13} />
                filter:
              </span>
              {["All", "Hackathon", "Workshop", "Tech Talk", "Seminar"].map((type) => {
                const isActive = filterType === type;
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setFilterType(type)}
                    className={cn(
                      "rounded-lg px-2.5 py-1 text-xs font-mono transition-colors duration-150 active:scale-[0.96] border cursor-pointer",
                      isActive
                        ? "bg-orange-500 hover:bg-orange-600 text-white shadow-sm font-medium border-orange-500"
                        : "bg-slate-50 border-slate-200/80 text-slate-700 hover:bg-slate-100 hover:text-slate-900 font-normal",
                      jetbrainsMono.className,
                    )}
                  >
                    {type}
                  </button>
                );
              })}

              {currentUserRole === "ADMIN" && (
                <Button
                  type="button"
                  onClick={handleCreateEventClick}
                  className="h-8 rounded-lg bg-blue-600 text-white hover:bg-blue-700 px-3 text-xs font-medium shadow-sm transition-all duration-150 active:scale-[0.98] cursor-pointer ml-1"
                >
                  <Plus className="mr-1 h-3.5 w-3.5" />
                  <span>Create Event</span>
                </Button>
              )}
            </div>
          </div>

          {/* Seamless Calendar Grid / List View */}
          {viewMode === "calendar" ? (
            <div className="p-4 sm:p-6 bg-white">
              <style jsx global>{`
                /* Hide default fullcalendar borders and customize */
                .fc-event {
                  background-color: transparent !important;
                  border: none !important;
                  box-shadow: none !important;
                  padding: 0 !important;
                  margin: 2px 0 !important;
                  cursor: pointer;
                }
                
                .fc .fc-button-group {
                  gap: 2px;
                }

                .fc .fc-button {
                  background-color: #ffffff !important;
                  border: 1px solid #e2e8f0 !important;
                  color: #0f172a !important;
                  font-weight: 600 !important;
                  font-size: 0.8125rem !important;
                  font-family: var(--font-mono), monospace !important;
                  border-radius: 8px !important;
                  padding: 0.35rem 0.75rem !important;
                  transition: all 0.15s ease !important;
                  box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.03) !important;
                  text-transform: capitalize !important;
                  cursor: pointer !important;
                }
                
                .fc .fc-button:hover {
                  background-color: #f8fafc !important;
                  border-color: #cbd5e1 !important;
                }

                .fc .fc-button:focus {
                  box-shadow: 0 0 0 2px rgba(249, 115, 22, 0.15) !important;
                }
                
                .fc .fc-day-today {
                  background-color: rgba(255, 247, 237, 0.6) !important;
                }

                .fc .fc-day-today .fc-daygrid-day-number {
                  color: #ea580c !important;
                  font-weight: 700 !important;
                }

                .fc .fc-toolbar-title {
                  font-size: 1.125rem !important;
                  font-weight: 700 !important;
                  color: #082b63 !important;
                  letter-spacing: -0.01em !important;
                }
                
                .fc-theme-standard td, .fc-theme-standard th {
                  border-color: #e2e8f0 !important;
                }
                
                .fc .fc-col-header-cell {
                  background-color: #f8fafc !important;
                  padding: 0.5rem 0 !important;
                }

                .fc .fc-col-header-cell-cushion {
                  font-size: 0.75rem !important;
                  font-weight: 600 !important;
                  font-family: var(--font-mono), monospace !important;
                  text-transform: uppercase !important;
                  letter-spacing: 0.05em !important;
                  color: #64748b !important;
                  text-decoration: none !important;
                }

                .fc .fc-daygrid-day-number {
                  font-size: 0.8rem !important;
                  font-weight: 600 !important;
                  font-family: var(--font-mono), monospace !important;
                  color: #475569 !important;
                  padding: 6px 8px !important;
                  text-decoration: none !important;
                }

                .fc .fc-daygrid-day-top {
                  flex-direction: row !important;
                }

                .fc-scroller {
                  scrollbar-width: thin !important;
                  scrollbar-color: #e2e8f0 transparent !important;
                }

                .fc-theme-standard .fc-scrollgrid {
                  border-radius: 12px;
                  overflow: hidden;
                  border-color: #e2e8f0 !important;
                }
                
                .fc-daygrid-day-events {
                  padding: 2px 4px !important;
                }
                
                .fc .fc-daygrid-body {
                  background: #ffffff;
                }

                .fc-daygrid-day {
                  transition: background-color 0.15s ease;
                }

                .fc-daygrid-day:hover {
                  background-color: #f8fafc;
                }
              `}</style>

              <div className="w-full overflow-x-auto">
                <div className="min-w-[700px] md:min-w-0">
                  <FullCalendar
                    plugins={[dayGridPlugin, interactionPlugin] as any}
                    initialView="dayGridMonth"
                    events={calendarEvents}
                    dateClick={currentUserRole === "ADMIN" ? handleDateClick : undefined}
                    eventClick={handleEventClick as any}
                    headerToolbar={{
                      left: "prev,next today",
                      center: "title",
                      right: "",
                    }}
                    height="auto"
                    eventContent={renderEventContent as any}
                    dayMaxEvents={4}
                  />
                </div>
              </div>

              {/* Legend bar */}
              <div className={cn("mt-5 flex flex-wrap items-center gap-4 border-t border-slate-100 pt-4 text-xs font-mono font-medium text-slate-600", jetbrainsMono.className)}>
                <span className="text-slate-400 font-semibold">$ legend:</span>
                <div className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />
                  <span>Hackathons</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-amber-500" />
                  <span>Workshops</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-purple-500" />
                  <span>Seminars &amp; Tech Talks</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-blue-500" />
                  <span>General Events</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="p-4 sm:p-6 bg-white">
              <EventListView
                events={filteredEvents}
                currentUser={{
                  id: userId,
                  role,
                }}
                onEditEvent={(event) => {
                  setEditingEvent(event);
                  setDialogOpen(true);
                }}
                onDeleteEvent={(event) => {
                  setEventToDelete(event);
                }}
              />
            </div>
          )}
        </TabsContent>

        {currentUserRole === "ADMIN" ? (
          <TabsContent value="managed" className="outline-none m-0 p-4 sm:p-6 animate-in fade-in duration-200">
            {managedEvents.length > 0 ? (
              <EventListView
                events={managedEvents}
                currentUser={{
                  id: userId,
                  role,
                }}
                actionLabel="Manage Event"
                onEditEvent={(event) => {
                  setEditingEvent(event);
                  setDialogOpen(true);
                }}
                onDeleteEvent={(event) => {
                  setEventToDelete(event);
                }}
              />
            ) : (
              <div className="flex h-72 w-full flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-white p-8 text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-50 text-orange-600 mb-4">
                  <Ticket size={28} />
                </div>
                <h3 className="text-base font-semibold text-[#082B63]">
                  No managed events yet.
                </h3>
                <p className="mt-1.5 max-w-sm text-xs text-slate-500">
                  Create a new event to publish it to the community calendar.
                </p>
              </div>
            )}
          </TabsContent>
        ) : (
          <TabsContent value="registered" className="outline-none m-0 p-4 sm:p-6 animate-in fade-in duration-200">
            {registeredEvents.length > 0 ? (
              <EventListView
                events={registeredEvents}
                currentUser={{
                  id: userId,
                  role,
                }}
                actionLabel="View Ticket"
                onEditEvent={(event) => {
                  setEditingEvent(event);
                  setDialogOpen(true);
                }}
                onDeleteEvent={(event) => {
                  setEventToDelete(event);
                }}
              />
            ) : (
              <div className="flex h-72 w-full flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-white p-8 text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-50 text-orange-600 mb-4">
                  <Ticket size={28} />
                </div>
                <h3 className="text-base font-semibold text-[#082B63]">
                  You haven&apos;t registered for any events yet.
                </h3>
                <p className="mt-1.5 max-w-sm text-xs text-slate-500">
                  Explore upcoming hackathons, workshops, and tech talks from the Browse Events tab to secure your spot.
                </p>
              </div>
            )}
          </TabsContent>
        )}
      </Tabs>

      <CreateEventDialog
        open={dialogOpen}
        onOpenChange={(open) => {
          setDialogOpen(open);
          if (!open) {
            setEditingEvent(null);
            setSelectedDate(undefined);
          }
        }}
        selectedDate={selectedDate}
        eventToEdit={editingEvent}
      />

      <AlertDialog
        open={Boolean(eventToDelete)}
        onOpenChange={(open) => {
          if (!open) setEventToDelete(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this event?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently remove &quot;{eventToDelete?.title}&quot; from the community calendar.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={async () => {
                if (!eventToDelete) return;
                try {
                  await eventService.deleteEvent(eventToDelete.id);
                  deleteEventFromStore(eventToDelete.id);
                  sileo.success({
                    title: "Event Deleted",
                    description: `"${eventToDelete.title}" has been removed.`,
                  });
                  setEventToDelete(null);
                } catch (error) {
                  sileo.error({
                    title: "Delete Failed",
                    description: error instanceof Error ? error.message : "Could not delete event.",
                  });
                }
              }}
            >
              Delete Event
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
