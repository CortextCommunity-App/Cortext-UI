"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export const EVENT_STORE_KEY = "cortex_events_store";

export type CalendarEvent = {
  id: string;
  title: string;
  eventType: "Hackathon" | "Workshop" | "Tech Talk" | "Seminar";
  location?: string;
  startDatetime: string; // string representing "YYYY-MM-DDTHH:mm"
  coverImageUrl?: string;
};

type EventStore = {
  events: CalendarEvent[];
  hasHydrated: boolean;
  setHasHydrated: (value: boolean) => void;
  addEvent: (event: Omit<CalendarEvent, "id">) => CalendarEvent;
  clearEvents: () => void;
};

const initialEvents: CalendarEvent[] = [
  {
    id: "event-1",
    title: "Cortex Summer Hackathon",
    eventType: "Hackathon",
    location: "Cortex Innovation Lab (Building A)",
    startDatetime: "2026-08-15T09:00",
    coverImageUrl: "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "event-2",
    title: "Next.js 15 & Tailwind CSS Workshop",
    eventType: "Workshop",
    location: "Room 405 & Online Zoom Link",
    startDatetime: "2026-08-10T14:00",
    coverImageUrl: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "event-3",
    title: "Tech Talk: Future of AI Agents",
    eventType: "Tech Talk",
    location: "Main Auditorium",
    startDatetime: "2026-08-22T11:00",
    coverImageUrl: "https://images.unsplash.com/photo-1677442136019-21780efad99a?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "event-4",
    title: "Seminar: Tech Career Q&A Panel",
    eventType: "Seminar",
    location: "Seminar Room B",
    startDatetime: "2026-08-05T15:30", // No cover image on purpose to verify fallback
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
