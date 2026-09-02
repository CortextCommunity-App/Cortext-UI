"use client";

import { useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  Clock,
  Loader2,
  MapPin,
  RefreshCw,
  Search,
  Ticket,
  UserCheck,
  Users,
  Calendar,
  Sparkles,
} from "lucide-react";
import { sileo } from "sileo";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { UserAvatar } from "@/components/users/UserAvatar";
import {
  eventService,
  type EventAttendee,
  type RawBackendEvent,
} from "@/services/event.service";

type Props = {
  event: RawBackendEvent | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

function displayDate(value?: string) {
  return value
    ? new Date(value).toLocaleString([], {
        dateStyle: "medium",
        timeStyle: "short",
      })
    : "Date to be announced";
}

function displayTime(value?: string | null) {
  if (!value) return "";
  const d = new Date(value);
  return isNaN(d.getTime())
    ? ""
    : d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

export function ManageEventModal({ event, open, onOpenChange }: Props) {
  const [attendees, setAttendees] = useState<EventAttendee[]>([]);
  const [query, setQuery] = useState("");
  const [scanCode, setScanCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [checkingInId, setCheckingInId] = useState<string | null>(null);

  const fetchAttendees = async () => {
    if (!event?.id) return;
    setLoading(true);
    try {
      const page = await eventService.getEventAttendees(event.id);
      setAttendees(page?.content || []);
    } catch (error) {
      setAttendees([]);
      sileo.error({
        title: "Could not load attendees",
        description: error instanceof Error ? error.message : "Please try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open && event?.id) {
      void fetchAttendees();
    }
  }, [event?.id, open]);

  const checkedInCount = useMemo(
    () => attendees.filter((a) => a.checkedIn).length,
    [attendees]
  );

  const checkInPercentage = useMemo(() => {
    if (attendees.length === 0) return 0;
    return Math.round((checkedInCount / attendees.length) * 100);
  }, [attendees.length, checkedInCount]);

  const visibleAttendees = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return attendees;
    return attendees.filter((attendee) =>
      [
        attendee.fullName,
        attendee.email,
        attendee.ticketCode,
        attendee.username,
        attendee.role,
      ].some((value) => value?.toLowerCase().includes(term))
    );
  }, [attendees, query]);

  async function handleCheckIn(
    payload: { ticketCode?: string; userId?: string },
    attendeeId?: string
  ) {
    if (!event?.id) return;
    const trackingKey = attendeeId || payload.ticketCode || "scan";
    setCheckingInId(trackingKey);

    try {
      await eventService.checkInEventAttendee(event.id, payload);
      const nowIso = new Date().toISOString();

      setAttendees((current) =>
        current.map((attendee) => {
          const matchUser = payload.userId && attendee.userId === payload.userId;
          const matchTicket =
            payload.ticketCode &&
            attendee.ticketCode?.trim().toLowerCase() ===
              payload.ticketCode.trim().toLowerCase();

          if (matchUser || matchTicket) {
            return {
              ...attendee,
              checkedIn: true,
              checkedInAt: attendee.checkedInAt || nowIso,
            };
          }
          return attendee;
        })
      );

      setScanCode("");
      sileo.success({
        title: "Check-in Successful",
        description: "Attendance and +20 reputation points recorded.",
      });
    } catch (error) {
      sileo.error({
        title: "Check-in Failed",
        description:
          error instanceof Error ? error.message : "Please check ticket code.",
      });
    } finally {
      setCheckingInId(null);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-5xl overflow-hidden p-0 rounded-2xl border-slate-200">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#082B63] to-[#0B3F8C] p-6 text-white">
          <DialogHeader className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold backdrop-blur text-blue-100">
                <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                Event Attendance &amp; Check-In
              </span>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => void fetchAttendees()}
                disabled={loading}
                className="h-8 text-white/80 hover:bg-white/20 hover:text-white"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
                <span className="ml-1.5 text-xs font-medium">Refresh</span>
              </Button>
            </div>
            <DialogTitle className="text-xl font-bold tracking-tight text-white sm:text-2xl">
              {event?.title || "Manage Event"}
            </DialogTitle>
            <DialogDescription className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-blue-100/90">
              <span className="flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-blue-200" />
                {displayDate(event?.startDatetime || event?.startDate)}
              </span>
              <span className="flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-0.5">
                <MapPin className="h-3.5 w-3.5 text-amber-300" />
                {event?.location || "Online / TBA"}
              </span>
              <span className="flex items-center gap-1.5 font-semibold text-white">
                <Users className="h-3.5 w-3.5 text-sky-300" />
                {attendees.length} Registration{attendees.length === 1 ? "" : "s"}
              </span>
            </DialogDescription>
          </DialogHeader>

          {/* Quick Progress Bar */}
          <div className="mt-4 space-y-1.5">
            <div className="flex items-center justify-between text-xs font-medium text-blue-100">
              <span>Attendance Rate</span>
              <span>
                {checkedInCount} / {attendees.length} Checked In ({checkInPercentage}%)
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-white/20">
              <div
                className="h-full bg-emerald-400 transition-all duration-500 rounded-full"
                style={{ width: `${checkInPercentage}%` }}
              />
            </div>
          </div>
        </div>

        {/* Content Body */}
        <div className="space-y-4 p-5 sm:p-6 bg-slate-50/50">
          {/* Quick Search & Barcode Simulator Controls */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            {/* Search Filter */}
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search attendees by name, email, or ticket code..."
                className="h-10 w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 text-sm outline-none transition focus:border-[#0B3F8C] focus:ring-2 focus:ring-[#0B3F8C]/10"
              />
            </div>

            {/* Barcode / Ticket Code Simulator */}
            <form
              className="flex items-center gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                if (scanCode.trim()) {
                  void handleCheckIn({ ticketCode: scanCode.trim() });
                }
              }}
            >
              <div className="relative w-full sm:w-60">
                <Ticket className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  value={scanCode}
                  onChange={(e) => setScanCode(e.target.value)}
                  placeholder="Simulate barcode scan (TKT-...)"
                  className="h-10 w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 text-sm font-mono outline-none transition focus:border-[#0B3F8C] focus:ring-2 focus:ring-[#0B3F8C]/10"
                />
              </div>
              <Button
                type="submit"
                disabled={!scanCode.trim() || checkingInId === scanCode.trim()}
                className="h-10 rounded-xl bg-[#0B3F8C] px-4 font-semibold text-white shadow-xs hover:bg-[#082B63]"
              >
                {checkingInId === scanCode.trim() ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <UserCheck className="h-4 w-4" />
                )}
                <span>Check In</span>
              </Button>
            </form>
          </div>

          {/* Attendee Table */}
          <div className="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-xs">
            <div className="max-h-[380px] overflow-y-auto">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead className="sticky top-0 z-10 bg-slate-100/90 backdrop-blur text-xs font-bold uppercase tracking-wider text-slate-600 border-b border-slate-200">
                  <tr>
                    <th className="px-4 py-3">Attendee</th>
                    <th className="px-4 py-3">Email</th>
                    <th className="px-4 py-3">Registered Time</th>
                    <th className="px-4 py-3">Ticket Code</th>
                    <th className="px-4 py-3">Check-in Status</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {loading ? (
                    <tr>
                      <td colSpan={6} className="py-16 text-center text-slate-500">
                        <Loader2 className="mx-auto h-6 w-6 animate-spin text-[#0B3F8C]" />
                        <p className="mt-2 text-xs font-medium text-slate-500">
                          Loading registered attendees...
                        </p>
                      </td>
                    </tr>
                  ) : visibleAttendees.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-16 text-center text-slate-500">
                        <Users className="mx-auto h-8 w-8 text-slate-300" />
                        <p className="mt-2 text-sm font-semibold text-slate-700">
                          No attendees found
                        </p>
                        <p className="text-xs text-slate-500">
                          {query
                            ? "Try adjusting your search query."
                            : "No registrations for this event yet."}
                        </p>
                      </td>
                    </tr>
                  ) : (
                    visibleAttendees.map((attendee) => {
                      const isPending = !attendee.checkedIn;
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

                          {/* Registered Time */}
                          <td className="px-4 py-3 text-xs text-slate-500">
                            {displayDate(attendee.registeredAt)}
                          </td>

                          {/* Ticket Code */}
                          <td className="px-4 py-3">
                            <span className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-[#082B63] bg-blue-50 px-2 py-0.5 rounded-md border border-blue-100">
                              <Ticket className="h-3 w-3 text-[#0B3F8C]" />
                              {attendee.ticketCode || "—"}
                            </span>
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
                                Done
                              </span>
                            ) : (
                              <Button
                                size="sm"
                                onClick={() =>
                                  void handleCheckIn(
                                    { userId: attendee.userId },
                                    attendee.userId
                                  )
                                }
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
        </div>
      </DialogContent>
    </Dialog>
  );
}
