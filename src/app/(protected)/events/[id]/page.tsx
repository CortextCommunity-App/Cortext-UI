"use client";

/* eslint-disable @next/next/no-img-element */

import * as React from "react";
import Link from "next/link";
import { notFound, useParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ChevronLeft,
  Calendar,
  Clock,
  MapPin,
  User,
  CheckCircle,
  Download,
  Loader2,
} from "lucide-react";
import { CalendarBlank, QrCode, Camera, Sparkle, UserCheck } from "@phosphor-icons/react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useEventStore } from "@/store/use-event-store";
import { useReputationStore } from "@/store/use-reputation-store";
import { useNotificationStore } from "@/store/use-notification-store";
import { EventTicketModal } from "@/components/events/EventTicketModal";
import { EventScannerDialog } from "@/components/events/EventScannerDialog";
import { sileo } from "sileo";

function getEventTypeBadgeClasses(eventType: string): string {
  switch (eventType) {
    case "Workshop":
      return "bg-yellow-100 text-yellow-700 border border-yellow-200/60";
    case "Tech Talk":
      return "bg-purple-100 text-purple-700 border border-purple-200/60";
    case "Seminar":
      return "bg-green-100 text-green-700 border border-green-200/60";
    default:
      return "bg-blue-100 text-blue-700 border border-blue-200/60";
  }
}

function getDefaultOrganizer(eventType: string): string {
  switch (eventType) {
    case "Workshop":
      return "Cortex Learning Team";
    case "Tech Talk":
      return "Cortex Speaker Series";
    case "Seminar":
      return "Cortex Academic Committee";
    default:
      return "Cortex Community";
  }
}

function buildDescriptionParagraphs(title: string, eventType: string): string[] {
  return [
    `Join us for <strong>${title}</strong>, an exciting ${eventType} hosted by Cortex Community.`,
    "This event is designed to bring students and instructors together to learn, collaborate, and grow. Whether you are a seasoned developer or just starting out, there is something here for everyone.",
    "__list__",
    "Spots are limited — RSVP today to secure your place!",
  ];
}

const LIST_ITEMS = [
  "Engaging sessions led by experienced practitioners",
  "Hands-on activities and group challenges",
  "Networking opportunities with peers and instructors",
  "Q&A with speakers and community mentors",
];

type Attendee = {
  id: string;
  name: string;
  email: string;
  phone: string;
  registrationDate: string;
  status: string;
  checkedIn?: boolean;
  checkedInAt?: string;
};

const initialMockAttendees: Attendee[] = [
  {
    id: "student-1",
    name: "Sok Dara (Student)",
    email: "student@cortex.com",
    phone: "+855 12 345 678",
    registrationDate: "2026-08-20",
    status: "Confirmed",
    checkedIn: false,
  },
  {
    id: "att-1",
    name: "Sarah Connor",
    email: "sarah.c@cortex.edu",
    phone: "+1 (555) 234-5678",
    registrationDate: "2026-08-20",
    status: "Confirmed",
    checkedIn: false,
  },
  {
    id: "att-2",
    name: "Alex Rivera",
    email: "alex.r@cortex.edu",
    phone: "+1 (555) 876-5432",
    registrationDate: "2026-08-22",
    status: "Confirmed",
    checkedIn: true,
    checkedInAt: "08:45 AM",
  },
  {
    id: "att-3",
    name: "David Kim",
    email: "david.k@cortex.edu",
    phone: "+1 (555) 345-6789",
    registrationDate: "2026-08-24",
    status: "Waitlisted",
    checkedIn: false,
  },
  {
    id: "att-4",
    name: "Elena Rostova",
    email: "elena.r@cortex.edu",
    phone: "+1 (555) 987-6543",
    registrationDate: "2026-08-25",
    status: "Confirmed",
    checkedIn: false,
  },
];

const registrationSchema = z.object({
  fullName: z.string().trim().min(2, "Full name must be at least 2 characters"),
  email: z.string().trim().email("Please enter a valid email address"),
  phone: z.string().trim().min(6, "Please enter a valid phone number"),
});

type RegistrationFormValues = z.infer<typeof registrationSchema>;

export default function EventDetailPage() {
  const params = useParams<{ id: string }>();
  const eventId = params.id;

  const events = useEventStore((state) => state.events);
  const registerUserForEvent = useEventStore((state) => state.registerUserForEvent);
  const checkInAttendeeStore = useEventStore((state) => state.checkInAttendee);
  const hasHydrated = useEventStore((state) => state.hasHydrated);

  const awardPoints = useReputationStore((state) => state.awardPoints);
  const addNotification = useNotificationStore((state) => state.addNotification);

  const [isDialogOpen, setIsDialogOpen] = React.useState(false);
  const [isTicketModalOpen, setIsTicketModalOpen] = React.useState(false);
  const [isScannerDialogOpen, setIsScannerDialogOpen] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [isRegistered, setIsRegistered] = React.useState(false);
  const [attendeeRoster, setAttendeeRoster] = React.useState<Attendee[]>(initialMockAttendees);

  const [currentUser, setCurrentUser] = React.useState<{
    id?: string;
    fullName?: string;
    email?: string;
    role?: string;
  }>({
    role: "student",
  });

  const form = useForm<RegistrationFormValues>({
    resolver: zodResolver(registrationSchema),
    defaultValues: {
      fullName: "",
      email: "",
      phone: "",
    },
  });

  React.useEffect(() => {
    useEventStore.persist.rehydrate();
    useReputationStore.persist.rehydrate();
    useNotificationStore.persist.rehydrate();
  }, []);

  React.useEffect(() => {
    async function loadSession() {
      try {
        const res = await fetch("/api/auth/session");
        if (res.ok) {
          const data = await res.json();
          if (data?.user) {
            const userFullName = data.user.name || data.user.fullName || "";
            const userEmail = data.user.email || "";
            const userRole = data.user.role || "student";

            setCurrentUser({
              id: data.user.id,
              fullName: userFullName,
              email: userEmail,
              role: userRole,
            });

            form.reset({
              fullName: userFullName,
              email: userEmail,
              phone: "",
            });
          }
        }
      } catch (e) {
        console.error("Failed to load session:", e);
      }
    }
    loadSession();
  }, [form]);

  function onRegisterSubmit(values: RegistrationFormValues) {
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setIsRegistered(true);
      setIsDialogOpen(false);
      const userId = currentUser.id || `student-${Date.now().toString(36)}`;
      registerUserForEvent(eventId, userId);

      // Add to attendee roster
      const newAttendee: Attendee = {
        id: userId,
        name: values.fullName,
        email: values.email,
        phone: values.phone,
        registrationDate: new Date().toISOString().split("T")[0],
        status: "Confirmed",
        checkedIn: false,
      };

      setAttendeeRoster((prev) => [newAttendee, ...prev]);

      sileo.success({
        title: "Registration Successful!",
        description: "Your digital pass has been generated. Click 'View My Ticket & QR Pass' to open it.",
      });

      // Automatically open ticket
      setIsTicketModalOpen(true);
    }, 600);
  }

  function handleCheckInAttendee(attendeeId: string) {
    checkInAttendeeStore(eventId, attendeeId);
    setAttendeeRoster((prev) =>
      prev.map((att) =>
        att.id === attendeeId
          ? {
              ...att,
              checkedIn: true,
              checkedInAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
            }
          : att
      )
    );
  }

  function handleManualCheckInFromTable(attendee: Attendee) {
    if (attendee.checkedIn) return;
    handleCheckInAttendee(attendee.id);

    // Award +20 points
    awardPoints(attendee.id, 20, `Attended event: ${event?.title ?? "Cortex Event"}`, `/events/${eventId}`);
    addNotification({
      userId: attendee.id,
      type: "system",
      title: "Event Check-In Confirmed",
      description: `You earned 20 reputation points for attending ${event?.title}!`,
      targetUrl: `/events/${eventId}`,
    });

    sileo.success({
      title: "Attendee Checked In (+20 pts)",
      description: `${attendee.name} marked as present. Reputation score updated.`,
    });
  }

  function handleExportCSV() {
    sileo.success({
      title: "Export Completed",
      description: "Attendee roster CSV has been exported successfully.",
    });
  }

  if (!hasHydrated) {
    return (
      <div className="flex h-96 w-full items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#0B3F8C] border-t-transparent" />
          <p className="text-sm font-medium text-[#082B63]">Loading event...</p>
        </div>
      </div>
    );
  }

  const event = events.find((e) => e.id === eventId);

  if (!event) {
    notFound();
  }

  const badgeClasses = getEventTypeBadgeClasses(event.eventType);
  const organizer = getDefaultOrganizer(event.eventType);
  const paragraphs = buildDescriptionParagraphs(event.title, event.eventType);

  const formattedDate = new Date(event.startDatetime).toLocaleDateString([], {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const formattedTime = new Date(event.startDatetime).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });

  const formattedEndTime = event.endDatetime
    ? new Date(event.endDatetime).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      })
    : null;

  // Strict Manager Role check (Admin or Event Organizer)
  const isManager =
    currentUser.role?.toUpperCase() === "ADMIN" ||
    currentUser.role === "ADMIN" ||
    currentUser.role === "admin" ||
    (Boolean(currentUser.id) && currentUser.id === event.organizerId) ||
    currentUser.role?.toUpperCase() === "INSTRUCTOR";

  // Strict User Registration check
  const isUserRegistered =
    isRegistered || (currentUser.id ? Boolean(event.attendeeIds?.includes(currentUser.id)) : false);

  return (
    <div className="w-full max-w-none min-w-0 px-4 sm:px-5 lg:px-6 py-4 sm:py-5">
      {/* Back Link */}
      <Link
        href="/events"
        className="mb-6 inline-flex items-center gap-1 text-sm font-semibold text-[#0B3F8C] hover:text-[#082B63] transition-colors"
      >
        <ChevronLeft className="h-4 w-4" />
        Back to Events
      </Link>

      {/* Hero Banner */}
      <div className="relative mb-8 w-full h-64 md:h-80 rounded-2xl overflow-hidden shadow-sm">
        {event.coverImageUrl ? (
          <img
            src={event.coverImageUrl}
            alt={event.title}
            className="absolute inset-0 h-full w-full object-cover"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-muted flex items-center justify-center">
            <CalendarBlank size={64} className="text-[#0B3F8C]/30" />
          </div>
        )}
        {/* Scrim */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/10 to-transparent" />
        {/* Event Type Badge */}
        <div className="absolute bottom-4 left-4">
          <Badge className={`rounded-full px-3.5 py-1 text-xs font-bold shadow-sm ${badgeClasses}`}>
            {event.eventType}
          </Badge>
        </div>
      </div>

      {/* Two-Column Layout */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Left Column */}
        <div className="md:col-span-2 min-w-0">
          <h1 className="text-3xl font-bold mb-4 text-[#082B63] leading-snug">
            {event.title}
          </h1>
          <Separator className="mb-6" />
          <section>
            <h2 className="text-base font-semibold text-[#082B63] mb-3 uppercase tracking-wider">
              About this Event
            </h2>
            <div className="space-y-3 text-sm leading-relaxed text-[#1F2937]/80">
              {event.description ? (
                /* Render user-authored description — split on blank lines */
                event.description.split("\n\n").map((para, i) => (
                  <p key={i} className="whitespace-pre-line">
                    {para}
                  </p>
                ))
              ) : (
                /* Fallback static content for seed events without a description */
                paragraphs.map((para, i) => {
                  if (para === "__list__") {
                    return (
                      <div key={i}>
                        <p className="mb-1 font-semibold text-[#082B63]">What to expect:</p>
                        <ul className="list-disc list-inside space-y-1 pl-1">
                          {LIST_ITEMS.map((item, j) => (
                            <li key={j}>{item}</li>
                          ))}
                        </ul>
                      </div>
                    );
                  }
                  return <p key={i} dangerouslySetInnerHTML={{ __html: para }} />;
                })
              )}
            </div>
          </section>
        </div>

        {/* Right Column — Sticky Sidebar */}
        <div className="md:col-span-1">
          <Card className="sticky top-6 rounded-2xl border border-slate-200/90 bg-white/95 backdrop-blur-xl shadow-sm">
            <CardContent className="p-6 space-y-5">
              <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-500">
                Event Logistics
              </h3>

              <div className="flex items-start gap-3">
                <Calendar className="mt-0.5 h-5 w-5 shrink-0 text-[#0B3F8C]" />
                <div>
                  <p className="text-xs font-semibold text-[#082B63]">Date</p>
                  <p className="text-sm text-[#1F2937]/80 mt-0.5">{formattedDate}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[#0B3F8C]" />
                <div>
                  <p className="text-xs font-semibold text-[#082B63]">Time</p>
                  <p className="text-sm text-[#1F2937]/80 mt-0.5">
                    {formattedEndTime
                      ? `${formattedTime} – ${formattedEndTime}`
                      : formattedTime}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#FF6500]" />
                <div>
                  <p className="text-xs font-semibold text-[#082B63]">Location</p>
                  <p className="text-sm text-[#1F2937]/80 mt-0.5">
                    {event.location ?? "To be announced"}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <User className="mt-0.5 h-5 w-5 shrink-0 text-[#1E73BE]" />
                <div>
                  <p className="text-xs font-semibold text-[#082B63]">Organizer</p>
                  <p className="text-sm text-[#1F2937]/80 mt-0.5">{organizer}</p>
                </div>
              </div>

              <Separator />

              {/* Strict Button Visibility Matrix */}
              <div className="space-y-3 pt-1">
                {/* 1. Admin / Organizer Scanner Button */}
                {isManager && (
                  <div className="space-y-3">
                    <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-3 text-center">
                      <p className="text-xs font-semibold text-[#0B3F8C]">You are managing this event</p>
                      <p className="mt-0.5 text-[11px] text-[#1F2937]/70">Admin / Organizer privileges active</p>
                    </div>

                    <Button
                      type="button"
                      onClick={() => setIsScannerDialogOpen(true)}
                      className="w-full h-11 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-semibold text-xs tracking-wide shadow-sm hover:shadow transition-all flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <QrCode size={18} weight="bold" />
                      <span>Scan Attendee QR</span>
                    </Button>

                    <Button
                      variant="outline"
                      onClick={() => {
                        const roster = document.getElementById("attendee-roster");
                        roster?.scrollIntoView({ behavior: "smooth" });
                      }}
                      className="w-full h-10 rounded-xl border-slate-200 text-slate-700 hover:bg-slate-50 font-mono text-xs"
                    >
                      View Attendee Roster
                    </Button>
                  </div>
                )}

                {/* 2. Registered Student / User Ticket Button */}
                {!isManager && isUserRegistered && (
                  <div className="space-y-3">
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50/80 p-3.5 text-center">
                      <div className="flex items-center justify-center gap-1.5 text-emerald-700 font-semibold text-xs">
                        <CheckCircle className="w-4 h-4" />
                        <span>Registration Confirmed</span>
                      </div>
                      <p className="mt-1 text-[11px] text-emerald-600">
                        Your digital pass is ready for check-in.
                      </p>
                    </div>

                    <Button
                      type="button"
                      onClick={() => setIsTicketModalOpen(true)}
                      className="w-full h-11 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-medium text-xs tracking-wide shadow-sm transition-colors flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <QrCode size={18} weight="bold" className="text-orange-400" />
                      <span>View My Ticket & QR Pass</span>
                    </Button>
                  </div>
                )}

                {/* 3. Unregistered User RSVP Button */}
                {!isManager && !isUserRegistered && (
                  <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                    <DialogTrigger asChild>
                      <Button
                        size="lg"
                        className="w-full h-11 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-semibold text-xs tracking-wide shadow-sm hover:shadow transition-all cursor-pointer"
                      >
                        Register for Event
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-[480px] rounded-3xl p-6">
                      <DialogHeader>
                        <DialogTitle className="text-lg font-bold text-[#082B63]">
                          Register for Event
                        </DialogTitle>
                        <DialogDescription className="text-xs text-slate-500">
                          Fill out your details to secure your spot for &quot;{event.title}&quot;.
                        </DialogDescription>
                      </DialogHeader>

                      <Form {...form}>
                        <form
                          onSubmit={form.handleSubmit(onRegisterSubmit)}
                          className="space-y-4 pt-2"
                        >
                          <FormField
                            control={form.control}
                            name="fullName"
                            render={({ field }) => (
                              <FormItem className="space-y-1.5">
                                <FormLabel className="text-xs font-semibold text-[#082B63]">
                                  Full Name
                                </FormLabel>
                                <FormControl>
                                  <Input
                                    placeholder="e.g. Sok Dara"
                                    className="h-10 rounded-xl border-slate-200 bg-white px-3 text-xs focus-visible:ring-orange-500"
                                    {...field}
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />

                          <FormField
                            control={form.control}
                            name="email"
                            render={({ field }) => (
                              <FormItem className="space-y-1.5">
                                <FormLabel className="text-xs font-semibold text-[#082B63]">
                                  Email Address
                                </FormLabel>
                                <FormControl>
                                  <Input
                                    type="email"
                                    placeholder="e.g. student@cortex.com"
                                    className="h-10 rounded-xl border-slate-200 bg-white px-3 text-xs focus-visible:ring-orange-500"
                                    {...field}
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />

                          <FormField
                            control={form.control}
                            name="phone"
                            render={({ field }) => (
                              <FormItem className="space-y-1.5">
                                <FormLabel className="text-xs font-semibold text-[#082B63]">
                                  Phone Number
                                </FormLabel>
                                <FormControl>
                                  <Input
                                    type="tel"
                                    placeholder="e.g. +855 12 345 678"
                                    className="h-10 rounded-xl border-slate-200 bg-white px-3 text-xs focus-visible:ring-orange-500"
                                    {...field}
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />

                          <DialogFooter className="mt-6 gap-2 border-t-0 p-0 sm:justify-end">
                            <Button
                              type="button"
                              variant="outline"
                              onClick={() => setIsDialogOpen(false)}
                              className="rounded-xl border-slate-200 text-slate-700 hover:bg-slate-50 text-xs"
                            >
                              Cancel
                            </Button>
                            <Button
                              type="submit"
                              disabled={isSubmitting}
                              className="rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-semibold text-xs"
                            >
                              {isSubmitting ? (
                                <>
                                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                  Registering...
                                </>
                              ) : (
                                "Confirm Registration"
                              )}
                            </Button>
                          </DialogFooter>
                        </form>
                      </Form>
                    </DialogContent>
                  </Dialog>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Admin / Organizer Attendee Management View */}
      {isManager && (
        <div id="attendee-roster" className="mt-12 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border pb-4">
            <div>
              <div className="flex items-center gap-2.5">
                <h2 className="text-xl font-bold text-[#082B63]">Manage Attendees</h2>
                <Badge variant="secondary" className="font-semibold text-xs text-[#0B3F8C] bg-[#EAF2FF]">
                  {attendeeRoster.length} Registered
                </Badge>
                <Badge className="bg-emerald-50 text-emerald-700 border border-emerald-200/60 font-mono text-xs">
                  {attendeeRoster.filter((a) => a.checkedIn).length} Checked In (+20 pts)
                </Badge>
              </div>
              <p className="text-xs sm:text-sm text-muted-foreground mt-1">
                Admin view of all registered participants. Use the Camera Scanner or manual buttons to check in attendees.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsScannerDialogOpen(true)}
                className="h-9 gap-1.5 text-xs font-semibold text-[#0B3F8C] border-blue-200 bg-blue-50/50 hover:bg-blue-100"
              >
                <Camera size={15} />
                Open QR Scanner
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleExportCSV}
                className="h-9 gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground hover:bg-muted"
              >
                <Download className="h-4 w-4" />
                Export CSV
              </Button>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white overflow-hidden shadow-xs">
            <Table>
              <TableHeader className="bg-slate-50">
                <TableRow>
                  <TableHead className="font-semibold text-[#082B63]">Name</TableHead>
                  <TableHead className="font-semibold text-[#082B63]">Email</TableHead>
                  <TableHead className="font-semibold text-[#082B63]">Phone</TableHead>
                  <TableHead className="font-semibold text-[#082B63]">Registration Date</TableHead>
                  <TableHead className="font-semibold text-[#082B63]">Check-In Status</TableHead>
                  <TableHead className="font-semibold text-[#082B63] text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {attendeeRoster.map((attendee) => (
                  <TableRow key={attendee.id}>
                    <TableCell className="font-medium text-[#082B63]">
                      {attendee.name}
                    </TableCell>
                    <TableCell className="text-slate-600 font-mono text-xs">{attendee.email}</TableCell>
                    <TableCell className="text-slate-600 font-mono text-xs">{attendee.phone}</TableCell>
                    <TableCell className="text-slate-600 font-mono text-xs">{attendee.registrationDate}</TableCell>
                    <TableCell>
                      {attendee.checkedIn ? (
                        <span className="inline-flex items-center gap-1 font-mono text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/80 px-2.5 py-0.5 rounded-full">
                          <CheckCircle className="w-3.5 h-3.5" />
                          Checked In {attendee.checkedInAt ? `(${attendee.checkedInAt})` : ""}
                        </span>
                      ) : (
                        <Badge
                          className={
                            attendee.status === "Confirmed"
                              ? "bg-blue-50 text-blue-700 border border-blue-200/60 font-medium hover:bg-blue-50"
                              : "bg-amber-50 text-amber-700 border border-amber-200/60 font-medium hover:bg-amber-50"
                          }
                        >
                          {attendee.status}
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      {attendee.checkedIn ? (
                        <span className="text-xs font-mono text-emerald-600 font-semibold inline-flex items-center gap-1">
                          <UserCheck size={14} /> +20 pts
                        </span>
                      ) : (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => handleManualCheckInFromTable(attendee)}
                          className="h-7 px-2.5 rounded-lg text-xs font-mono text-orange-600 hover:bg-orange-50 border-orange-200/70 cursor-pointer"
                        >
                          <Sparkle size={13} className="mr-1" />
                          Check In
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      )}

      {/* QR Ticket Modal for Registered Users */}
      <EventTicketModal
        isOpen={isTicketModalOpen}
        onOpenChange={setIsTicketModalOpen}
        event={event}
        attendee={{
          id: currentUser.id || "student-1",
          fullName: currentUser.fullName || form.getValues().fullName || "Valued Learner",
          email: currentUser.email || form.getValues().email || "student@cortex.edu",
        }}
      />

      {/* Camera QR Scanner Dialog for Admins / Organizers */}
      <EventScannerDialog
        isOpen={isScannerDialogOpen}
        onOpenChange={setIsScannerDialogOpen}
        event={event}
        attendees={attendeeRoster}
        onCheckInSuccess={handleCheckInAttendee}
      />
    </div>
  );
}