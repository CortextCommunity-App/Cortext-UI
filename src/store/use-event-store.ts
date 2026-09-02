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

const initialEvents: CalendarEvent[] = [];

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
