"use client";

import useSWR, { SWRConfiguration } from "swr";
import { eventService, type RawBackendEvent, type EventAttendee, type EventAttendeePage, type EventPage } from "@/services/event.service";

/**
 * SWR Hook to fetch discovery events with caching and background revalidation
 */
export function useDiscoveryEvents(
  params?: {
    search?: string;
    eventType?: string;
    status?: string;
    page?: number;
    size?: number;
  },
  config?: SWRConfiguration
) {
  const queryParams = new URLSearchParams();
  if (params?.search) queryParams.set("search", params.search);
  if (params?.eventType && params.eventType !== "ALL") queryParams.set("eventType", params.eventType);
  if (params?.status && params.status !== "ALL") queryParams.set("status", params.status);
  if (params?.page !== undefined) queryParams.set("page", String(params.page));
  if (params?.size !== undefined) queryParams.set("size", String(params.size));

  const queryString = queryParams.toString();
  const key = `/events/discovery${queryString ? `?${queryString}` : ""}`;

  const { data, error, isLoading, isValidating, mutate } = useSWR<EventPage>(
    key,
    () => eventService.getEvents(params),
    {
      revalidateOnFocus: true,
      dedupingInterval: 3000,
      ...config,
    }
  );

  return {
    events: data?.content || [],
    page: data,
    isLoading,
    isValidating,
    isError: Boolean(error),
    error,
    mutate,
  };
}

/**
 * SWR Hook to fetch single event details with real-time sync
 */
export function useEvent(eventId: string | number | undefined | null, config?: SWRConfiguration) {
  const key = eventId ? `/events/${eventId}` : null;

  const { data, error, isLoading, isValidating, mutate } = useSWR<RawBackendEvent>(
    key,
    () => (eventId ? eventService.getEventById(eventId) : Promise.reject("No event ID")),
    {
      revalidateOnFocus: true,
      dedupingInterval: 2000,
      ...config,
    }
  );

  return {
    event: data || null,
    isLoading,
    isValidating,
    isError: Boolean(error),
    error,
    mutate,
  };
}

/**
 * SWR Hook to fetch attendee roster for an event (Admin) with automatic polling
 */
export function useEventAttendees(
  eventId: string | number | undefined | null,
  isAdmin: boolean = false,
  config?: SWRConfiguration
) {
  const key = eventId && isAdmin ? `/events/${eventId}/attendees` : null;

  const { data, error, isLoading, isValidating, mutate } = useSWR<EventAttendeePage>(
    key,
    () => (eventId ? eventService.getEventAttendees(eventId) : Promise.reject("No event ID")),
    {
      revalidateOnFocus: true,
      refreshInterval: 5000, // 5s live polling for attendee check-in tracking
      dedupingInterval: 2000,
      ...config,
    }
  );

  return {
    attendees: (data?.content || []) as EventAttendee[],
    totalElements: data?.totalElements || 0,
    isLoading,
    isValidating,
    isError: Boolean(error),
    error,
    mutate,
  };
}
