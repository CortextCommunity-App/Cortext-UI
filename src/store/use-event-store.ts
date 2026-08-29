"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export const EVENT_STORE_KEY = "cortex_events_store";

export type CalendarEvent = {
  id: string;
  title: string;
  eventType: "Hackathon" | "Workshop" | "Tech Talk" | "Seminar";
  location?: string;
  startDatetime: string; // ISO datetime string "YYYY-MM-DDTHH:mm"
  endDatetime?: string;  // optional end datetime
  coverImageUrl?: string;
  description?: string;  // rich description for the detail page
  organizerId?: string;  // ID of the event creator
  attendeeIds?: string[]; // IDs of registered users
  checkedInAttendeeIds?: string[]; // IDs of checked-in users
};

type EventStore = {
  events: CalendarEvent[];
  hasHydrated: boolean;
  setHasHydrated: (value: boolean) => void;
  addEvent: (event: Omit<CalendarEvent, "id">) => CalendarEvent;
  updateEvent: (id: string, updates: Partial<Omit<CalendarEvent, "id">>) => void;
  deleteEvent: (id: string) => void;
  registerUserForEvent: (eventId: string, userId: string) => void;
  checkInAttendee: (eventId: string, userId: string) => boolean;
  clearEvents: () => void;
};

const initialEvents: CalendarEvent[] = [
  {
    id: "event-1",
    title: "Cortex Summer Hackathon",
    eventType: "Hackathon",
    location: "Cortex Innovation Lab (Building A)",
    startDatetime: "2026-08-15T09:00",
    coverImageUrl: "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&q=80&w=1740",
    attendeeIds: ["student-1", "instructor-1"],
  },
  {
    id: "event-2",
    title: "Next.js 15 & Tailwind CSS Workshop",
    eventType: "Workshop",
    location: "Room 405 & Online Zoom Link",
    startDatetime: "2026-08-10T14:00",
    coverImageUrl: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&q=80&w=1740",
    attendeeIds: ["student-1"],
  },
  {
    id: "event-3",
    title: "Tech Talk: Future of AI Agents",
    eventType: "Tech Talk",
    location: "Main Auditorium",
    startDatetime: "2026-08-22T11:00",
    coverImageUrl: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&q=80&w=1740",
  },
  {
    id: "event-4",
    title: "Seminar: Tech Career Q&A Panel",
    eventType: "Seminar",
    location: "Seminar Room B",
    startDatetime: "2026-08-05T15:30",
    coverImageUrl: "https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&q=80&w=1740",
  },
  {
    id: "event-5",
    title: "CNCC Hackathon / Competition",
    eventType: "Hackathon",
    location: "National Center for Competitions (Hall 1)",
    startDatetime: "2026-08-18T08:30",
    coverImageUrl: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRBpE-jHrIDhOZ24kDTiXRwust86hTC9_niYNBoY7afMw5z439bd8Ydg2k&s=10",
  },
  {
    id: "event-6",
    title: "Ecnc Competition",
    eventType: "Hackathon",
    location: "Engineering Complex & Innovation Hub",
    startDatetime: "2026-08-28T09:00",
    coverImageUrl: "https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&q=80&w=1740",
  },
  {
    id: "event-7",
    title: "Spring Boot & Microservices Masterclass",
    eventType: "Workshop",
    location: "Korea Software HRD Center",
    startDatetime: "2026-09-12T08:00",
    coverImageUrl: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&q=80&w=1740",
    description: "An intensive workshop covering advanced Spring Boot architectures, local LLM integration, and transitioning from monolithic to microservices.",
    organizerId: "admin-1",
  },
  {
    id: "event-8",
    title: "Setec IT Symposium: Future of Web Dev",
    eventType: "Seminar",
    location: "Setec Institute Main Auditorium",
    startDatetime: "2026-09-18T13:30",
    coverImageUrl: "https://images.unsplash.com/photo-1544928147-79a2dbc1f389?auto=format&fit=crop&q=80&w=1740",
    description: "Join industry leaders and alumni for a deep dive into Next.js 15, server components, and modern frontend deployment strategies.",
    organizerId: "admin-1",
  },
  {
    id: "event-9",
    title: "DevOps Meetup: Scaling with Kubernetes",
    eventType: "Tech Talk",
    location: "Proseth Solutions HQ",
    startDatetime: "2026-10-05T18:00",
    coverImageUrl: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&q=80&w=1740",
    description: "A community tech talk focused on containerization, PostgreSQL cluster management, and zero-downtime deployments using Docker Swarm and K8s.",
    organizerId: "admin-1",
  },
];

export const useEventStore = create<EventStore>()(
  persist(
    (set) => ({
      events: initialEvents,
      hasHydrated: false,
      setHasHydrated: (value) => set({ hasHydrated: value }),
      addEvent: (input) => {
        const id = `event-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
        const newEvent: CalendarEvent = {
          id,
          ...input,
        };
        set((state) => ({
          events: [...state.events, newEvent],
        }));
        return newEvent;
      },
      updateEvent: (id, updates) => {
        set((state) => ({
          events: state.events.map((event) =>
            event.id === id ? { ...event, ...updates } : event
          ),
        }));
      },
      deleteEvent: (id) => {
        set((state) => ({
          events: state.events.filter((event) => event.id !== id),
        }));
      },
      registerUserForEvent: (eventId, userId) => {
        set((state) => ({
          events: state.events.map((event) => {
            if (event.id !== eventId) return event;
            const currentAttendees = event.attendeeIds ?? [];
            if (currentAttendees.includes(userId)) return event;
            return {
              ...event,
              attendeeIds: [...currentAttendees, userId],
            };
          }),
        }));
      },
      checkInAttendee: (eventId, userId) => {
        let wasUpdated = false;
        set((state) => ({
          events: state.events.map((event) => {
            if (event.id !== eventId) return event;
            const currentCheckedIn = event.checkedInAttendeeIds ?? [];
            if (currentCheckedIn.includes(userId)) {
              wasUpdated = true;
              return event;
            }
            wasUpdated = true;
            const currentAttendees = event.attendeeIds ?? [];
            return {
              ...event,
              attendeeIds: currentAttendees.includes(userId) ? currentAttendees : [...currentAttendees, userId],
              checkedInAttendeeIds: [...currentCheckedIn, userId],
            };
          }),
        }));
        return wasUpdated;
      },
      clearEvents: () => set({ events: [] }),
    }),
    {
      name: EVENT_STORE_KEY,
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);
