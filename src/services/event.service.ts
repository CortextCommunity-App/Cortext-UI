import { apiClient } from "@/lib/api-client";
import type { CalendarEvent } from "@/store/use-event-store";

export interface EventQueryParams {
  page?: number;
  size?: number;
  type?: string;
  upcoming?: boolean;
  search?: string;
}

export interface CheckInPayload {
  ticketToken?: string;
  qrCode?: string;
  userId?: string;
}

export interface RawBackendEvent {
  id: string | number;
  title?: string;
  eventType?: string;
  type?: string;
  location?: string;
  startDatetime?: string;
  startDate?: string;
  endDatetime?: string;
  endDate?: string;
  coverImageUrl?: string;
  imageUrl?: string;
  description?: string;
  organizerId?: string | number;
  organizer?: { id?: string | number; name?: string };
  attendeeIds?: string[];
  attendees?: Array<{ id: string | number; userId?: string | number }>;
  checkedInAttendeeIds?: string[];
}

/**
 * Adapter to normalize raw backend Event items into CalendarEvent UI interface
 */
export function normalizeBackendEvent(item: RawBackendEvent): CalendarEvent {
  const eventTypeRaw = (item.eventType || item.type || "Workshop").toUpperCase();
  let eventType: "Hackathon" | "Workshop" | "Tech Talk" | "Seminar" = "Workshop";
  if (eventTypeRaw.includes("HACKATHON")) eventType = "Hackathon";
  else if (eventTypeRaw.includes("TALK") || eventTypeRaw.includes("TECH")) eventType = "Tech Talk";
  else if (eventTypeRaw.includes("SEMINAR")) eventType = "Seminar";

  const attendeeIds: string[] = item.attendeeIds || (item.attendees?.map((a) => String(a.userId || a.id)) || []);
  const checkedInAttendeeIds: string[] = item.checkedInAttendeeIds || [];

  return {
    id: String(item.id),
    title: item.title || "Untitled Event",
    eventType,
    location: item.location || "Online",
    startDatetime: item.startDatetime || item.startDate || new Date().toISOString(),
    endDatetime: item.endDatetime || item.endDate || undefined,
    coverImageUrl: item.coverImageUrl || item.imageUrl || undefined,
    description: item.description || "",
    organizerId: item.organizerId ? String(item.organizerId) : item.organizer?.id ? String(item.organizer.id) : undefined,
    attendeeIds,
    checkedInAttendeeIds,
  };
}

export const eventService = {
  // Fetch events list from GET /api/v1/events using native Fetch
  async getEvents(params?: EventQueryParams) {
    return apiClient.get<RawBackendEvent[] | { content: RawBackendEvent[] }>("/events", {
      params: params as Record<string, string | number | boolean | undefined | null>,
    });
  },

  // Fetch event details from GET /api/v1/events/{id}
  async getEventById(eventId: string | number) {
    return apiClient.get<RawBackendEvent>(`/events/${eventId}`);
  },

  // Register for event (RSVP / Ticket creation) via POST /api/v1/events/{id}/register
  async registerForEvent(eventId: string | number) {
    return apiClient.post(`/events/${eventId}/register`);
  },

  // Retrieve attendee QR ticket token via GET /api/v1/events/{id}/ticket
  async getEventTicket(eventId: string | number) {
    return apiClient.get(`/events/${eventId}/ticket`);
  },

  // Camera scanner check-in validation via POST /api/v1/events/{id}/check-in
  async checkInAttendee(eventId: string | number, payload: CheckInPayload) {
    return apiClient.post(`/events/${eventId}/check-in`, payload);
  },

  // Get user's registered events via GET /api/v1/events/my-registrations
  async getMyRegistrations() {
    return apiClient.get("/events/my-registrations");
  },

  // Create new event via POST /api/v1/events
  async createEvent(payload: {
    title: string;
    eventType: string;
    location?: string;
    startDatetime: string;
    endDatetime?: string;
    coverImageUrl?: string;
    description?: string;
  }) {
    return apiClient.post<RawBackendEvent>("/events", payload);
  },
};

export default eventService;
