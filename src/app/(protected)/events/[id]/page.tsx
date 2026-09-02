"use client";

/* eslint-disable @next/next/no-img-element */

import * as React from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ChevronLeft,
  Calendar,
  Clock,
  MapPin,
  User,
  Users,
  CheckCircle2,
  Trash2,
  Camera,
  Loader2,
  Search,
  UserCheck,
  Ticket,
  Sparkles,
  AlertTriangle,
  RefreshCw,
  Phone,
  Mail,
  QrCode,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { UserAvatar } from "@/components/users/UserAvatar";
import { EventTicketModal } from "@/components/events/EventTicketModal";
import { QrScanModal } from "@/components/events/QrScanModal";
import {
  eventService,
  type RawBackendEvent,
  type EventAttendee,
} from "@/services/event.service";
import { useAuthStore } from "@/store/useAuthStore";
import { useEventStore } from "@/store/use-event-store";
import { useEvent, useEventAttendees } from "@/hooks/use-events-swr";
import { sileo } from "sileo";

function displayDate(value?: string) {
  return value
    ? new Date(value).toLocaleDateString([], {
        weekday: "short",
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "Date to be announced";
}

function displayTimeRange(start?: string, end?: string) {
  if (!start) return "Time to be announced";
  const startDate = new Date(start);
  const startTime = isNaN(startDate.getTime())
    ? ""
    : startDate.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  if (!end) return startTime;
  const endDate = new Date(end);
  const endTime = isNaN(endDate.getTime())
    ? ""
    : endDate.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  return endTime ? `${startTime} - ${endTime}` : startTime;
}

function displayTime(value?: string | null) {
  if (!value) return "";
  const d = new Date(value);
  return isNaN(d.getTime())
    ? ""
    : d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function getEventTypeBadgeClasses(eventType?: string): string {
  const type = (eventType || "WORKSHOP").toUpperCase();
  if (type.includes("HACKATHON")) return "bg-blue-100 text-blue-700 border-blue-200/80";
  if (type.includes("WORKSHOP")) return "bg-amber-100 text-amber-800 border-amber-200/80";
  if (type.includes("SEMINAR")) return "bg-emerald-100 text-emerald-800 border-emerald-200/80";
  return "bg-purple-100 text-purple-700 border-purple-200/80";
}

export default function EventDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const eventId = params.id;

  const authUser = useAuthStore((state) => state.user);
  const deleteEventFromStore = useEventStore((state) => state.deleteEvent);

  // Permissions
  const userRole = (authUser?.role || "").toUpperCase();
  const isAdmin = userRole === "ADMIN" || userRole === "ROLE_ADMIN" || userRole === "PLATFORM_ADMIN";
  const isInstructor = userRole === "INSTRUCTOR" || userRole === "ROLE_INSTRUCTOR";

  // SWR-powered real-time data fetching with automatic cache revalidation
  const {
    event,
    isLoading: loadingEvent,
    mutate: mutateEvent,
  } = useEvent(eventId);

  const {
    attendees,
    isLoading: loadingAttendees,
    mutate: mutateAttendees,
  } = useEventAttendees(eventId, isAdmin);

  const isRegistered = Boolean(event?.isRegistered ?? event?.isCurrentUserRegistered);
  const isOrganizer = Boolean(
    authUser?.id && event?.organizerId && String(authUser.id) === String(event.organizerId)
  );
  const canManage = isAdmin || isOrganizer;

  const [searchQuery, setSearchQuery] = React.useState("");
  const [isRegisterModalOpen, setIsRegisterModalOpen] = React.useState(false);
  const [isRegistering, setIsRegistering] = React.useState(false);

  // Registration Form State (Pre-filled from auth profile)
  const [regFullName, setRegFullName] = React.useState("");
  const [regEmail, setRegEmail] = React.useState("");
  const [regPhone, setRegPhone] = React.useState("");

  const [isDeleting, setIsDeleting] = React.useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = React.useState(false);

  const [isTicketModalOpen, setIsTicketModalOpen] = React.useState(false);
  const [isScannerModalOpen, setIsScannerModalOpen] = React.useState(false);
  const [checkingInId, setCheckingInId] = React.useState<string | null>(null);

  // Pre-fill user profile fields
  React.useEffect(() => {
    if (authUser) {
      const fullName =
        `${authUser.firstName || ""} ${authUser.lastName || ""}`.trim() || authUser.username || "";
      setRegFullName(fullName);
      setRegEmail(authUser.email || "");
    }
  }, [authUser]);

  // Find current user's registration data for the ticket modal
  const myAttendeeRecord = React.useMemo(() => {
    if (!authUser?.id) return null;
    return (
      attendees.find((a) => String(a.userId) === String(authUser.id)) || {
        userId: authUser.id,
        fullName:
          `${authUser.firstName || ""} ${authUser.lastName || ""}`.trim() || authUser.username,
        email: authUser.email,
        ticketCode: `CTX-EVT-${String(eventId).toUpperCase().slice(-5)}`,
      }
    );
  }, [attendees, authUser, eventId]);

  // Attendance stats
  const checkedInCount = React.useMemo(
    () => attendees.filter((a) => a.checkedIn).length,
    [attendees]
  );
  const checkInRate = React.useMemo(
    () => (attendees.length > 0 ? Math.round((checkedInCount / attendees.length) * 100) : 0),
    [attendees, checkedInCount]
  );

  // Filtered attendees
  const visibleAttendees = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return attendees;
    return attendees.filter((a) =>
      [a.fullName, a.email, a.ticketCode, a.username, a.role].some((v) =>
        v?.toLowerCase().includes(q)
      )
    );
  }, [attendees, searchQuery]);

  // Confirm Registration Submission
  async function handleConfirmRegistration(e: React.FormEvent) {
    e.preventDefault();
    if (!eventId) return;

    if (!regFullName.trim()) {
      sileo.warning({ title: "Name Required", description: "Please enter your full name." });
      return;
    }
    if (!regEmail.trim()) {
      sileo.warning({ title: "Email Required", description: "Please enter your email address." });
      return;
    }

    setIsRegistering(true);
    try {
      await eventService.registerForEvent(eventId, {
        fullName: regFullName.trim(),
        email: regEmail.trim(),
        phone: regPhone.trim() || "+855 12 345 678",
      });

      await mutateAttendees();
      await mutateEvent();
      setIsRegisterModalOpen(false);

      sileo.success({
        title: "Registration Confirmed!",
        description: "Your QR ticket has been sent to your email.",
      });
    } catch (error) {
      sileo.error({
        title: "Registration Failed",
        description: error instanceof Error ? error.message : "Please try again.",
      });
    } finally {
      setIsRegistering(false);
    }
  }

  // Delete event (Admin / Instructor / Organizer)
  async function handleDeleteEvent() {
    if (!eventId) return;
    setIsDeleting(true);
    try {
      await eventService.deleteEvent(eventId);
      sileo.success({
        title: "Event Deleted",
        description: "The event has been permanently removed.",
      });
      setIsDeleteDialogOpen(false);
      router.push("/events");
    } catch (err: unknown) {
      console.error("Delete Event Error:", err);
      const apiError = err as {
        response?: { status?: number; data?: { message?: string } };
        status?: number;
        message?: string;
      };
      const statusCode = apiError?.response?.status || apiError?.status;

      // A server-confirmed 404 means the resource is already gone.
      if (statusCode === 404) {
        sileo.success({
          title: "Event Removed",
          description: "The event has been removed.",
        });
        setIsDeleteDialogOpen(false);
        router.push("/events");
        return;
      }

      const errorMsg =
        apiError?.response?.data?.message ||
        apiError?.message ||
        "Delete Failed: Unable to remove event.";
      sileo.error({
        title: "Delete Failed",
        description: errorMsg,
      });
    } finally {
      setIsDeleting(false);
    }
  }

  // Manual Check-in
  async function handleManualCheckIn(attendee: EventAttendee) {
    if (!eventId) return;
    setCheckingInId(attendee.userId);
    try {
      await eventService.checkInEventAttendee(eventId, {
        userId: attendee.userId,
        ticketCode: attendee.ticketCode,
      });
      await mutateAttendees();
      sileo.success({
        title: "Attendee Checked In",
        description: `${attendee.fullName} has been verified and awarded +20 reputation points.`,
      });
    } catch (error) {
      sileo.error({
        title: "Check-in Failed",
        description: error instanceof Error ? error.message : "Could not verify attendance.",
      });
    } finally {
      setCheckingInId(null);
    }
  }

  // Webcam QR Scan Success Callback
  async function handleScannerSuccess(ticketCode?: string, userId?: string) {
    await mutateAttendees();
  }

  if (loadingEvent) {
    return (
      <div className="flex h-96 w-full flex-col items-center justify-center space-y-3">
        <Loader2 className="h-8 w-8 animate-spin text-[#0B3F8C]" />
        <p className="text-sm font-medium text-slate-500">Loading event details...</p>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="mx-auto max-w-2xl py-20 text-center space-y-4">
        <AlertTriangle className="mx-auto h-12 w-12 text-amber-500" />
        <h2 className="text-2xl font-bold text-[#082B63]">Event Not Found</h2>
        <p className="text-sm text-slate-600">The event you are looking for does not exist or has been removed.</p>
        <Button asChild className="rounded-xl bg-[#0B3F8C] font-semibold text-white">
          <Link href="/events">
            <ChevronLeft className="h-4 w-4 mr-1" />
            Back to Events
          </Link>
        </Button>
      </div>
    );
  }

  const banner =
    event?.bannerUrl ||
    event?.coverImageUrl ||
    (event as unknown as Record<string, string>)?.banner_url ||
    (event as unknown as Record<string, string>)?.cover_image_url ||
    (event as unknown as Record<string, string>)?.imageUrl ||
    (event as unknown as Record<string, string>)?.image;

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-6 sm:px-6">
      {/* Top Header: Back Navigation & Admin Delete Action */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Button
          asChild
          variant="ghost"
          size="sm"
          className="text-slate-600 hover:text-[#082B63] hover:bg-slate-100 rounded-xl"
        >
          <Link href="/events">
            <ChevronLeft className="h-4 w-4 mr-1" />
            Back to Events
          </Link>
        </Button>

        {/* Delete Event Button (Strictly Admin Only) */}
        {isAdmin && (
          <Button
            type="button"
            variant="outline"
            onClick={() => setIsDeleteDialogOpen(true)}
            className="rounded-xl border-red-200 bg-red-50 text-red-600 hover:bg-red-100 hover:text-red-700 font-semibold text-xs h-9 px-3.5 shadow-xs cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5 mr-1.5" />
            Delete Event
          </Button>
        )}
      </div>

      {/* Main Grid: Left Hero & Content | Right Event Details Card */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Left Column (2 Cols): Wide Banner + About This Event */}
        <div className="space-y-6 lg:col-span-2">
          {/* Wide Banner Image Header */}
          <div className="relative h-64 sm:h-80 w-full overflow-hidden rounded-3xl border border-slate-200/80 bg-gradient-to-br from-[#082B63] to-[#2B6CB0] shadow-sm">
            {banner ? (
              <img
                src={banner}
                alt={event.title || "Event Banner"}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center">
                <Calendar className="h-20 w-20 text-white/30" />
              </div>
            )}
            <span
              className={`absolute left-4 top-4 rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider backdrop-blur border shadow-xs ${getEventTypeBadgeClasses(
                event.eventType
              )}`}
            >
              {(event.eventType || "WORKSHOP").replaceAll("_", " ")}
            </span>
          </div>

          {/* Event Title & Description */}
          <div className="space-y-4 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs sm:p-8">
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-[#082B63]">
              {event.title}
            </h1>

            <div className="space-y-2 pt-2 border-t border-slate-100">
              <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400">
                ABOUT THIS EVENT
              </h3>
              <div className="prose max-w-none text-sm leading-relaxed text-slate-700 whitespace-pre-wrap">
                {event.description ||
                  "Join us for this exciting session hosted by Cortex Community. Meet peers, learn modern technology stacks, and collaborate on hands-on challenges."}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column (1 Col): EVENT DETAILS Card */}
        <div className="space-y-6 lg:col-span-1">
          <Card className="rounded-3xl border-slate-200/80 bg-white shadow-sm overflow-hidden">
            <div className="bg-slate-50/80 px-6 py-4 border-b border-slate-100">
              <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-500">
                EVENT DETAILS
              </h3>
            </div>
            <CardContent className="p-6 space-y-5">
              {/* Date */}
              <div className="flex items-start gap-3">
                <Calendar className="mt-0.5 h-5 w-5 shrink-0 text-[#0B3F8C]" />
                <div>
                  <p className="text-xs font-semibold text-slate-500">Date</p>
                  <p className="text-sm font-bold text-slate-800 mt-0.5">
                    {displayDate(
                      event.startDatetime ||
                        event.startDate ||
                        (event as unknown as Record<string, string>)?.start_datetime
                    )}
                  </p>
                </div>
              </div>

              {/* Time */}
              <div className="flex items-start gap-3">
                <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[#0B3F8C]" />
                <div>
                  <p className="text-xs font-semibold text-slate-500">Time</p>
                  <p className="text-sm font-bold text-slate-800 mt-0.5">
                    {displayTimeRange(
                      event.startDatetime ||
                        event.startDate ||
                        (event as unknown as Record<string, string>)?.start_datetime,
                      event.endDatetime ||
                        event.endDate ||
                        (event as unknown as Record<string, string>)?.end_datetime
                    )}
                  </p>
                </div>
              </div>

              {/* Location */}
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#F58220]" />
                <div>
                  <p className="text-xs font-semibold text-slate-500">Location</p>
                  <p className="text-sm font-bold text-slate-800 mt-0.5">
                    {event.location || "Online / Phnom Penh"}
                  </p>
                </div>
              </div>

              {/* Organizer */}
              <div className="flex items-start gap-3">
                <User className="mt-0.5 h-5 w-5 shrink-0 text-[#0B3F8C]" />
                <div>
                  <p className="text-xs font-semibold text-slate-500">Organizer</p>
                  <p className="text-sm font-bold text-slate-800 mt-0.5">
                    {event.organizer?.name || "Cortex Community"}
                  </p>
                </div>
              </div>

              <Separator />

              {/* Registration / Ticket Actions */}
              <div className="space-y-3 pt-1">
                {isRegistered ? (
                  <button
                    type="button"
                    disabled
                    className="w-full py-3 px-4 rounded-xl font-semibold text-sm bg-emerald-600/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30 flex items-center justify-center gap-2 cursor-not-allowed select-none"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    Registered ✓
                  </button>
                ) : (
                  <Button
                    type="button"
                    onClick={() => setIsRegisterModalOpen(true)}
                    className="w-full h-11 rounded-xl bg-[#0B3F8C] hover:bg-[#082B63] font-bold text-white shadow-xs cursor-pointer"
                  >
                    <Sparkles className="h-4 w-4 mr-2 text-amber-300" />
                    Register Event
                  </Button>
                )}

                {/* Scan QR for Attendance Button (Students & Instructors) */}
                {!isAdmin && isRegistered && (
                  <button
                    type="button"
                    onClick={() => setIsScannerModalOpen(true)}
                    className="w-full mt-3 py-2.5 px-4 rounded-xl font-medium text-sm bg-slate-900 hover:bg-slate-800 text-white dark:bg-slate-100 dark:text-slate-900 flex items-center justify-center gap-2 transition-colors shadow-xs cursor-pointer"
                  >
                    <QrCode className="w-4 h-4 text-emerald-400" />
                    Scan QR for Attendance
                  </button>
                )}

                {/* Manager Delete Action (Admin Only) */}
                {isAdmin && (
                  <div className="pt-2 border-t border-slate-100">
                    <Button
                      type="button"
                      variant="ghost"
                      onClick={() => setIsDeleteDialogOpen(true)}
                      className="w-full h-9 rounded-xl text-xs font-semibold text-red-600 hover:bg-red-50 hover:text-red-700 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5 mr-1.5" />
                      Delete This Event
                    </Button>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Admin Attendance Roster Table (Strictly ADMIN Only) */}
      {isAdmin && (
        <section className="space-y-4 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs sm:p-8">
          {/* Header */}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 pb-5">
            <div>
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-bold text-[#0B3F8C] border border-blue-100">
                  <UserCheck className="h-3.5 w-3.5" />
                  Staff Attendance Tracking
                </span>
                <span className="text-xs font-semibold text-slate-500">
                  {checkedInCount} of {attendees.length} Checked In ({checkInRate}%)
                </span>
              </div>
              <h2 className="mt-1 text-xl font-bold text-[#082B63]">
                Attendee Roster &amp; Live Check-In
              </h2>
            </div>

            {/* Webcam Scanner & Refresh Action Buttons */}
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => void mutateAttendees()}
                disabled={loadingAttendees}
                className="h-10 rounded-xl border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <RefreshCw className={`h-3.5 w-3.5 mr-1.5 ${loadingAttendees ? "animate-spin" : ""}`} />
                Refresh
              </Button>

              <Button
                type="button"
                onClick={() => setIsScannerModalOpen(true)}
                className="h-10 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-bold text-xs shadow-xs"
              >
                <Camera className="h-4 w-4 mr-1.5" />
                Scan Attendee QR
              </Button>
            </div>
          </div>

          {/* Search Filter Bar */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search registered attendees by name, email, role, or ticket code..."
              className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50/50 pl-9 pr-4 text-sm outline-none transition focus:border-[#0B3F8C] focus:bg-white focus:ring-2 focus:ring-[#0B3F8C]/10"
            />
          </div>

          {/* Attendees Table */}
          <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white">
            <div className="max-h-[420px] overflow-y-auto">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead className="sticky top-0 z-10 bg-slate-100/90 backdrop-blur text-xs font-bold uppercase tracking-wider text-slate-600 border-b border-slate-200">
                  <tr>
                    <th className="px-4 py-3">Attendee</th>
                    <th className="px-4 py-3">Email</th>
                    <th className="px-4 py-3">Ticket Code</th>
                    <th className="px-4 py-3">Registered Time</th>
                    <th className="px-4 py-3">Check-in Status</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {loadingAttendees ? (
                    <tr>
                      <td colSpan={6} className="py-16 text-center text-slate-500">
                        <Loader2 className="mx-auto h-6 w-6 animate-spin text-[#0B3F8C]" />
                        <p className="mt-2 text-xs font-medium">Loading attendee roster...</p>
                      </td>
                    </tr>
                  ) : visibleAttendees.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-16 text-center text-slate-500">
                        <Users className="mx-auto h-8 w-8 text-slate-300" />
                        <p className="mt-2 text-sm font-semibold text-slate-700">No attendees found</p>
                        <p className="text-xs text-slate-500">
                          {searchQuery
                            ? "No attendees match your search query."
                            : "No registrations for this event yet."}
                        </p>
                      </td>
                    </tr>
                  ) : (
                    visibleAttendees.map((attendee) => {
                      const isRowLoading = checkingInId === attendee.userId;

                      return (
                        <tr
                          key={attendee.registrationId || attendee.userId}
                          className="transition-colors hover:bg-slate-50/80"
                        >
                          {/* Attendee Info */}
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-3">
                              <UserAvatar
                                name={attendee.fullName}
                                imageUrl={attendee.avatarUrl}
                                size="sm"
                                className="h-8 w-8 ring-1 ring-slate-200 shrink-0"
                              />
                              <div className="min-w-0">
                                <p className="font-semibold text-slate-900 truncate">
                                  {attendee.fullName}
                                </p>
                                <span className="inline-block rounded bg-slate-100 px-1.5 py-0.2 text-[10px] font-medium text-slate-600">
                                  {attendee.role || "STUDENT"}
                                </span>
                              </div>
                            </div>
                          </td>

                          {/* Email */}
                          <td className="px-4 py-3 text-xs text-slate-600 truncate max-w-[180px]">
                            {attendee.email}
                          </td>

                          {/* Ticket Code */}
                          <td className="px-4 py-3">
                            <span className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-[#082B63] bg-blue-50 px-2 py-0.5 rounded-md border border-blue-100">
                              <Ticket className="h-3 w-3 text-[#0B3F8C]" />
                              {attendee.ticketCode || "—"}
                            </span>
                          </td>

                          {/* Registered Time */}
                          <td className="px-4 py-3 text-xs text-slate-500">
                            {displayDate(attendee.registeredAt)}
                          </td>

                          {/* Check-in Status */}
                          <td className="px-4 py-3">
                            {attendee.checkedIn ? (
                              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 border border-emerald-200/70 shadow-2xs">
                                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                                Checked In
                                {attendee.checkedInAt && (
                                  <span className="text-[10px] font-normal text-emerald-600/90">
                                    ({displayTime(attendee.checkedInAt)})
                                  </span>
                                )}
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700 border border-amber-200/70">
                                <Clock className="h-3 w-3 text-amber-500" />
                                Pending
                              </span>
                            )}
                          </td>

                          {/* Action */}
                          <td className="px-4 py-3 text-right">
                            {attendee.checkedIn ? (
                              <span className="inline-flex items-center text-xs font-semibold text-emerald-600">
                                <CheckCircle2 className="h-3.5 w-3.5 mr-1" />
                                Complete
                              </span>
                            ) : (
                              <Button
                                size="sm"
                                onClick={() => void handleManualCheckIn(attendee)}
                                disabled={isRowLoading}
                                className="h-7 rounded-lg bg-[#0B3F8C] px-2.5 text-xs font-semibold text-white shadow-2xs hover:bg-[#082B63]"
                              >
                                {isRowLoading ? (
                                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                ) : (
                                  <UserCheck className="h-3.5 w-3.5 mr-1" />
                                )}
                                Check In
                              </Button>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {/* Registration Modal */}
      <Dialog open={isRegisterModalOpen} onOpenChange={setIsRegisterModalOpen}>
        <DialogContent className="max-w-md rounded-3xl border-slate-200 p-6 bg-white shadow-xl">
          <DialogHeader className="space-y-1">
            <DialogTitle className="text-xl font-bold text-[#082B63]">
              Register for Event
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500">
              Fill out your details to secure your spot for <strong>{event.title}</strong>
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleConfirmRegistration} className="space-y-4 pt-3">
            {/* Full Name */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700">Full Name</label>
              <input
                type="text"
                required
                value={regFullName}
                onChange={(e) => setRegFullName(e.target.value)}
                placeholder="Your full name"
                className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3 text-sm outline-none transition focus:border-[#0B3F8C] focus:bg-white focus:ring-2 focus:ring-[#0B3F8C]/10"
              />
            </div>

            {/* Email Address */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700">Email Address</label>
              <input
                type="email"
                required
                value={regEmail}
                onChange={(e) => setRegEmail(e.target.value)}
                placeholder="your.email@cortex.edu"
                className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3 text-sm outline-none transition focus:border-[#0B3F8C] focus:bg-white focus:ring-2 focus:ring-[#0B3F8C]/10"
              />
            </div>

            {/* Phone Number */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700">Phone Number</label>
              <input
                type="tel"
                value={regPhone}
                onChange={(e) => setRegPhone(e.target.value)}
                placeholder="e.g. +855 12 345 678"
                className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3 text-sm outline-none transition focus:border-[#0B3F8C] focus:bg-white focus:ring-2 focus:ring-[#0B3F8C]/10"
              />
            </div>

            <DialogFooter className="pt-2 gap-2 sm:gap-0">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsRegisterModalOpen(false)}
                className="rounded-xl border-slate-200 text-xs font-semibold text-slate-700"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isRegistering}
                className="rounded-xl bg-black hover:bg-slate-800 text-xs font-bold text-white px-5"
              >
                {isRegistering ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" />
                ) : null}
                Confirm Registration
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent className="max-w-md rounded-2xl border-slate-200">
          <DialogHeader className="space-y-2">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-600">
              <Trash2 className="h-6 w-6" />
            </div>
            <DialogTitle className="text-center text-lg font-bold text-slate-900">
              Delete Event?
            </DialogTitle>
            <DialogDescription className="text-center text-xs text-slate-500 leading-relaxed">
              Are you sure you want to delete <strong className="text-slate-700">{event.title}</strong>? This action cannot be undone and will cancel all attendee registrations.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-0 pt-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsDeleteDialogOpen(false)}
              className="rounded-xl border-slate-200 text-xs font-semibold text-slate-700"
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={handleDeleteEvent}
              disabled={isDeleting}
              className="rounded-xl bg-red-600 hover:bg-red-700 text-xs font-semibold text-white"
            >
              {isDeleting ? <Loader2 className="h-3.5 w-3.5 animate-spin mr-1" /> : null}
              Confirm Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Student QR Code Ticket Modal */}
      {myAttendeeRecord && (
        <EventTicketModal
          isOpen={isTicketModalOpen}
          onOpenChange={setIsTicketModalOpen}
          event={event}
          attendee={myAttendeeRecord}
        />
      )}

      {/* Admin Live Webcam QR Scanner Dialog */}
      <QrScanModal
        isOpen={isScannerModalOpen}
        onOpenChange={setIsScannerModalOpen}
        eventId={event.id}
        attendees={attendees}
        onCheckInSuccess={handleScannerSuccess}
      />
    </div>
  );
}
