"use client";

/* eslint-disable @typescript-eslint/no-explicit-any */

import * as React from "react";
import { useRouter } from "next/navigation";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import interactionPlugin from "@fullcalendar/interaction";
import {
  MagnifyingGlass,
  Plus,
  Funnel,
  CalendarBlank,
  List,
} from "@phosphor-icons/react";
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
import { Ticket } from "lucide-react";
import { CreateEventDialog } from "@/components/events/CreateEventDialog";
import { EventListView } from "@/components/events/EventListView";
import { useEventStore, type CalendarEvent } from "@/store/use-event-store";
import { sileo } from "sileo";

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
  const deleteEvent = useEventStore((state) => state.deleteEvent);
  const hasHydrated = useEventStore((state) => state.hasHydrated);

  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [editingEvent, setEditingEvent] = React.useState<CalendarEvent | null>(null);
  const [eventToDelete, setEventToDelete] = React.useState<CalendarEvent | null>(null);
  const [selectedDate, setSelectedDate] = React.useState<string | undefined>(undefined);
  const [searchQuery, setSearchQuery] = React.useState("");
  const [filterType, setFilterType] = React.useState<string>("All");

  // Rehydrate the store on mount
  React.useEffect(() => {
    useEventStore.persist.rehydrate();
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
    
    let colorClasses = "bg-blue-100 text-blue-700 border border-blue-200/50";
    if (eventType === "Workshop") {
      colorClasses = "bg-yellow-100 text-yellow-700 border border-yellow-200/50";
    } else if (eventType === "Seminar" || eventType === "Tech Talk") {
      colorClasses = "bg-purple-100 text-purple-700 border border-purple-200/50";
    }

    return (
      <div
        className={`flex items-center w-full rounded-full px-2 py-0.5 text-xs font-semibold shadow-2xs truncate ${colorClasses}`}
        title={eventInfo.event.title}
      >
        <span className="truncate">{eventInfo.event.title}</span>
      </div>
    );
  }

  if (!hasHydrated) {
    return (
      <div className="flex h-96 w-full items-center justify-center rounded-2xl border border-[#E9EEF5] bg-white">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#0B3F8C] border-t-transparent" />
          <p className="text-sm font-medium text-[#082B63]">Loading Calendar...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Tabs className="w-full space-y-6" defaultValue="browse">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <TabsList className="bg-[#F8FAFC] border border-[#E9EEF5] p-1 rounded-xl h-auto">
            <TabsTrigger
              value="browse"
              className="rounded-lg px-4 py-2 text-xs font-semibold data-[state=active]:bg-[#0B3F8C] data-[state=active]:text-white transition-all cursor-pointer"
            >
              Browse Events
            </TabsTrigger>
            {currentUserRole === "ADMIN" ? (
              <TabsTrigger
                value="managed"
                className="rounded-lg px-4 py-2 text-xs font-semibold data-[state=active]:bg-[#0B3F8C] data-[state=active]:text-white transition-all cursor-pointer"
              >
                Managed Events {managedEvents.length > 0 && `(${managedEvents.length})`}
              </TabsTrigger>
            ) : (
              <TabsTrigger
                value="registered"
                className="rounded-lg px-4 py-2 text-xs font-semibold data-[state=active]:bg-[#0B3F8C] data-[state=active]:text-white transition-all cursor-pointer"
              >
                My Registrations {registeredEvents.length > 0 && `(${registeredEvents.length})`}
              </TabsTrigger>
            )}
          </TabsList>
        </div>

        <TabsContent value="browse" className="space-y-6 outline-none">
          {/* Search and Filters Bar */}
          <div className="flex flex-col gap-4 rounded-2xl border border-[#E9EEF5] bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1 max-w-md">
              <MagnifyingGlass className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#082B63]/60" />
              <Input
                placeholder="Search events by title or location..."
                className="h-11 rounded-xl border-[#E9EEF5] bg-white pl-11 pr-4 shadow-none focus:border-[#0B3F8C] focus:ring-[color:rgb(11_63_140_/_0.12)] text-sm text-[#1F2937]"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {/* View Mode Toggle */}
              <div className="flex items-center gap-1 rounded-xl border border-[#E9EEF5] bg-[#F8FAFC] p-1">
                <button
                  onClick={() => setViewMode("calendar")}
                  className={`rounded-lg p-1.5 transition ${
                    viewMode === "calendar"
                      ? "bg-[#0B3F8C] text-white shadow-xs"
                      : "text-[#082B63] hover:bg-[#E9EEF5]/40"
                  }`}
                  title="Calendar View"
                >
                  <CalendarBlank size={16} weight="bold" />
                </button>
                <button
                  onClick={() => setViewMode("list")}
                  className={`rounded-lg p-1.5 transition ${
                    viewMode === "list"
                      ? "bg-[#0B3F8C] text-white shadow-xs"
                      : "text-[#082B63] hover:bg-[#E9EEF5]/40"
                  }`}
                  title="List View"
                >
                  <List size={16} weight="bold" />
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#082B63]/70 uppercase tracking-wider mr-2">
                  <Funnel size={14} />
                  Filter:
                </span>
                {["All", "Hackathon", "Workshop", "Tech Talk", "Seminar"].map((type) => (
                  <button
                    key={type}
                    onClick={() => setFilterType(type)}
                    className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition border ${
                      filterType === type
                        ? "bg-[#0B3F8C] border-[#0B3F8C] text-white"
                        : "bg-white border-[#E9EEF5] text-[#082B63] hover:bg-[#E9EEF5]/40"
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>

              {currentUserRole === "ADMIN" && (
                <Button
                  onClick={handleCreateEventClick}
                  className="h-9 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 px-4 text-xs font-semibold"
                >
                  <Plus size={14} className="mr-1.5" />
                  Create Event
                </Button>
              )}
            </div>
          </div>

          {viewMode === "calendar" ? (
            /* Main Calendar Card */
            <div className="relative w-full rounded-2xl border border-[#E9EEF5] bg-white p-5 shadow-xs">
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
                  gap: 1px;
                }

                .fc .fc-button {
                  background-color: #ffffff !important;
                  border: 1px solid #E9EEF5 !important;
                  color: #082B63 !important;
                  font-weight: 600 !important;
                  font-size: 0.875rem !important;
                  border-radius: 10px !important;
                  padding: 0.4rem 0.8rem !important;
                  transition: all 0.2s ease !important;
                  box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05) !important;
                  text-transform: capitalize !important;
                }
                
                .fc .fc-button:hover {
                  background-color: #F8FAFC !important;
                  border-color: #D2DFEE !important;
                }

                .fc .fc-button:focus {
                  box-shadow: 0 0 0 3px rgba(11, 63, 140, 0.12) !important;
                }
                
                .fc .fc-day-today {
                  background-color: rgba(234, 242, 255, 0.35) !important;
                }

                .fc .fc-toolbar-title {
                  font-size: 1.15rem !important;
                  font-weight: 700 !important;
                  color: #082B63 !important;
                  letter-spacing: -0.02em !important;
                }
                
                .fc-theme-standard td, .fc-theme-standard th {
                  border-color: #E9EEF5 !important;
                }
                
                .fc .fc-col-header-cell {
                  background-color: #F8FAFC !important;
                  padding: 0.6rem 0 !important;
                }

                .fc .fc-col-header-cell-cushion {
                  font-size: 0.75rem !important;
                  font-weight: 600 !important;
                  text-transform: uppercase !important;
                  letter-spacing: 0.05em !important;
                  color: #6B7280 !important;
                  text-decoration: none !important;
                }

                .fc .fc-daygrid-day-number {
                  font-size: 0.85rem !important;
                  font-weight: 600 !important;
                  color: #1F2937 !important;
                  padding: 6px 8px !important;
                  text-decoration: none !important;
                }

                .fc .fc-daygrid-day-top {
                  flex-direction: row !important;
                }

                .fc-scroller {
                  scrollbar-width: thin !important;
                  scrollbar-color: #E9EEF5 transparent !important;
                }

                /* Remove double scrollbar/borders */
                .fc-theme-standard .fc-scrollgrid {
                  border-radius: 12px;
                  overflow: hidden;
                  border-color: #E9EEF5 !important;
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
                  background-color: #F8FAFC;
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
                      right: "", // Only month grid needed
                    }}
                    height="auto"
                    eventContent={renderEventContent as any}
                    dayMaxEvents={4}
                  />
                </div>
              </div>

              {/* Legend bar */}
              <div className="mt-5 flex flex-wrap gap-4 border-t border-[#E9EEF5] pt-4 text-xs font-semibold text-[#082B63]/80">
                <span className="text-[#6B7280]">Color Legend:</span>
                <div className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-blue-500" />
                  <span>Hackathons</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-yellow-500" />
                  <span>Workshops</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-purple-500" />
                  <span>Seminars & Tech Talks</span>
                </div>
              </div>
            </div>
          ) : (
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
          )}
        </TabsContent>

        {currentUserRole === "ADMIN" ? (
          <TabsContent value="managed" className="space-y-6 outline-none">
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
              <div className="flex h-72 w-full flex-col items-center justify-center rounded-2xl border border-dashed border-[#E9EEF5] bg-white p-8 text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EAF2FF] text-[#0B3F8C] mb-4">
                  <Ticket size={28} />
                </div>
                <h3 className="text-base font-semibold text-[#082B63]">
                  No managed events yet.
                </h3>
                <p className="mt-1.5 max-w-sm text-xs text-[#1F2937]/60">
                  Create a new event to publish it to the community calendar.
                </p>
              </div>
            )}
          </TabsContent>
        ) : (
          <TabsContent value="registered" className="space-y-6 outline-none">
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
              <div className="flex h-72 w-full flex-col items-center justify-center rounded-2xl border border-dashed border-[#E9EEF5] bg-white p-8 text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EAF2FF] text-[#0B3F8C] mb-4">
                  <Ticket size={28} />
                </div>
                <h3 className="text-base font-semibold text-[#082B63]">
                  You haven&apos;t registered for any events yet.
                </h3>
                <p className="mt-1.5 max-w-sm text-xs text-[#1F2937]/60">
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
              onClick={() => {
                if (eventToDelete) {
                  deleteEvent(eventToDelete.id);
                  sileo.success({
                    title: "Event Deleted",
                    description: `"${eventToDelete.title}" has been removed.`,
                  });
                  setEventToDelete(null);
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
