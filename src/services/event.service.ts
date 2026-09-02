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

export interface EventAttendee {
  registrationId: string;
  userId: string;
  username?: string;
  fullName: string;
  email: string;
  role?: string;
  phone?: string;
  avatarUrl?: string;
  registeredAt: string;
  checkedIn: boolean;
  checkedInAt?: string | null;
  ticketCode: string;
  qrCodeUrl?: string;
}

export interface EventAttendeePage {
  content: EventAttendee[];
  totalElements: number;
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
  bannerUrl?: string | null;
  registrationDeadline?: string | null;
  maxParticipants?: number | null;
  status?: "UPCOMING" | "ONGOING" | "COMPLETED" | "CANCELLED";
  registrationCount?: number;
  isCurrentUserRegistered?: boolean;
  isRegistered?: boolean;
  ticketCode?: string;
  checkedIn?: boolean;
  comments?: unknown;
  attendeePreview?: unknown;
}

export interface EventPage {
  content: RawBackendEvent[];
  totalPages: number;
  totalElements: number;
  number: number;
  size: number;
}

export interface CreateEventPayload {
  title: string;
  eventType: "HACKATHON" | "WORKSHOP" | "BOOTCAMP" | "TECH_TALK";
  location?: string;
  startDatetime: string;
  endDatetime: string;
  description?: string;
  registrationDeadline?: string;
  maxParticipants?: number;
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
  async getEvents(params?: EventQueryParams): Promise<EventPage> {
    try {
      const response = await apiClient.get<unknown>("/events", {
        params: params as Record<string, string | number | boolean | undefined | null>,
      });

      if (Array.isArray(response)) {
        return {
          content: response as RawBackendEvent[],
          totalPages: 1,
          totalElements: response.length,
          number: 0,
          size: response.length,
        };
      }

      const resObj = response as Record<string, unknown> | null;
      if (resObj && Array.isArray(resObj.content)) {
        return resObj as unknown as EventPage;
      }

      if (resObj && resObj.payload && typeof resObj.payload === "object") {
        const p = resObj.payload as Record<string, unknown>;
        if (Array.isArray(p.content)) return p as unknown as EventPage;
        if (Array.isArray(p)) {
          return {
            content: p as unknown as RawBackendEvent[],
            totalPages: 1,
            totalElements: p.length,
            number: 0,
            size: p.length,
          };
        }
      }

      if (resObj && resObj.data && typeof resObj.data === "object") {
        const d = resObj.data as Record<string, unknown>;
        if (Array.isArray(d.content)) return d as unknown as EventPage;
        if (Array.isArray(d)) {
          return {
            content: d as unknown as RawBackendEvent[],
            totalPages: 1,
            totalElements: d.length,
            number: 0,
            size: d.length,
          };
        }
      }

      return { content: [], totalPages: 0, totalElements: 0, number: 0, size: 0 };
    } catch (err) {
      console.error("Failed to load events from API:", err);
      return { content: [], totalPages: 0, totalElements: 0, number: 0, size: 0 };
    }
  },

  // Fetch event details from GET /api/v1/events/{id}
  async getEventById(eventId: string | number): Promise<RawBackendEvent> {
    const res = await apiClient.get<unknown>(`/events/${eventId}`);
    if (!res) return null as unknown as RawBackendEvent;

    const obj = res as Record<string, unknown>;

    // 1. Direct event object in EventDetailsResponse: { event: { id: "...", title: "..." } }
    if (obj.event && typeof obj.event === "object") {
      const eventObj = obj.event as RawBackendEvent;
      return {
        ...eventObj,
        comments: obj.comments as any,
        attendeePreview: obj.attendeePreview as any,
      };
    }

    // 2. Wrapped in ApiResponse: { payload: { event: { ... } } } or { payload: { ... } }
    if (obj.payload && typeof obj.payload === "object") {
      const p = obj.payload as Record<string, unknown>;
      if (p.event && typeof p.event === "object") {
        return {
          ...(p.event as RawBackendEvent),
          comments: p.comments as any,
          attendeePreview: p.attendeePreview as any,
        };
      }
      return p as unknown as RawBackendEvent;
    }

    // 3. Wrapped in Axios/generic data property
    if (obj.data && typeof obj.data === "object") {
      const d = obj.data as Record<string, unknown>;
      if (d.event && typeof d.event === "object") {
        return {
          ...(d.event as RawBackendEvent),
          comments: d.comments as any,
          attendeePreview: d.attendeePreview as any,
        };
      }
      return d as unknown as RawBackendEvent;
    }

    return res as RawBackendEvent;
  },

  // Register for event (RSVP / Ticket creation) via POST /api/v1/events/{id}/register
  async registerForEvent(
    eventId: string | number,
    payload?: { fullName?: string; email?: string; phone?: string; phoneNumber?: string }
  ) {
    const body = {
      fullName: payload?.fullName,
      email: payload?.email,
      phone: payload?.phone || payload?.phoneNumber || "+855 12 345 678",
      phoneNumber: payload?.phoneNumber || payload?.phone || "+855 12 345 678",
    };
    return apiClient.post(`/events/${eventId}/register`, body);
  },

  async cancelRegistration(eventId: string | number) {
    return apiClient.delete<boolean>(`/events/${eventId}/register`);
  },

  // Retrieve attendee QR ticket token via GET /api/v1/events/{id}/ticket
  async getEventTicket(eventId: string | number) {
    return apiClient.get(`/events/${eventId}/ticket`);
  },

  // Camera scanner check-in validation via POST /api/v1/events/{id}/check-in
  async checkInAttendee(eventId: string | number, payload: CheckInPayload) {
    return apiClient.post(`/events/${eventId}/check-in`, payload);
  },

  async getEventAttendees(eventId: string | number) {
    const res = await apiClient.get<unknown>(`/events/${eventId}/attendees`, { params: { size: 100 } });
    if (Array.isArray(res)) {
      return { content: res as EventAttendee[], totalElements: res.length };
    }
    const anyRes = res as Record<string, unknown>;
    if (anyRes && Array.isArray(anyRes.content)) {
      return res as EventAttendeePage;
    }
    if (anyRes && anyRes.payload) {
      const p = anyRes.payload as Record<string, unknown>;
      if (Array.isArray(p)) return { content: p as unknown as EventAttendee[], totalElements: p.length };
      if (Array.isArray(p.content)) return p as unknown as EventAttendeePage;
    }
    if (anyRes && anyRes.data) {
      const d = anyRes.data as Record<string, unknown>;
      if (Array.isArray(d)) return { content: d as unknown as EventAttendee[], totalElements: d.length };
      if (Array.isArray(d.content)) return d as unknown as EventAttendeePage;
    }
    return { content: [], totalElements: 0 };
  },

  async checkInEventAttendee(eventId: string | number, payload: { ticketCode?: string; userId?: string }) {
    return apiClient.patch(`/events/${eventId}/check-in`, payload);
  },

  // Get user's registered events via GET /api/v1/events/my-registrations
  async getMyRegistrations() {
    return apiClient.get("/events/my-registrations");
  },

  // Create new event via POST /api/v1/events
  async createEvent(payload: CreateEventPayload) {
    return apiClient.post<RawBackendEvent>("/events", payload);
  },

  async deleteEvent(eventId: string | number): Promise<void> {
    return apiClient.delete(`/events/${eventId}`);
  },

  async uploadBanner(eventId: string, file: File) {
    const formData = new FormData();
    formData.append("file", file);
    return apiClient.post<RawBackendEvent>(`/events/${eventId}/cover-image`, formData);
  },
};

export default eventService;
