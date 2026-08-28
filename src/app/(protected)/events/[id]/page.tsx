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
import { CalendarBlank } from "@phosphor-icons/react";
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

const mockAttendees = [
  {
    id: "att-1",
    name: "Sarah Connor",
    email: "sarah.c@cortex.edu",
    phone: "+1 (555) 234-5678",
    registrationDate: "2026-08-20",
    status: "Confirmed",
  },
  {
    id: "att-2",
    name: "Alex Rivera",
    email: "alex.r@cortex.edu",
    phone: "+1 (555) 876-5432",
    registrationDate: "2026-08-22",
    status: "Confirmed",
  },
  {
    id: "att-3",
    name: "David Kim",
    email: "david.k@cortex.edu",
    phone: "+1 (555) 345-6789",
    registrationDate: "2026-08-24",
    status: "Waitlisted",
  },
  {
    id: "att-4",
    name: "Elena Rostova",
    email: "elena.r@cortex.edu",
    phone: "+1 (555) 987-6543",
    registrationDate: "2026-08-25",
    status: "Confirmed",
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
  const hasHydrated = useEventStore((state) => state.hasHydrated);

  const [isDialogOpen, setIsDialogOpen] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [isRegistered, setIsRegistered] = React.useState(false);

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

  function onRegisterSubmit() {
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setIsRegistered(true);
      setIsDialogOpen(false);
      registerUserForEvent(eventId, currentUser.id || "student-1");
      sileo.success({
        title: "Registration Successful!",
        description: "Please check your email for your ticket and QR code.",
      });
    }, 800);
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

  const isAdmin = currentUser.role?.toUpperCase() === "ADMIN" || currentUser.role === "ADMIN" || currentUser.role === "admin";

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
      <div className="relative mb-8 w-full h-64 md:h-80 rounded-xl overflow-hidden">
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
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
        {/* Event Type Badge */}
        <div className="absolute bottom-4 left-4">
          <Badge className={`rounded-full px-3 py-1 text-xs font-bold shadow-sm ${badgeClasses}`}>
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
          <Card className="sticky top-6 rounded-2xl border border-[#E9EEF5] bg-white shadow-xs">
            <CardContent className="p-6 space-y-5">
              <h3 className="text-sm font-bold uppercase tracking-wider text-[#082B63]/70">
                Event Details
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
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#F58220]" />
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

              {/* RSVP / Registration Button & Dialog or Admin Management */}
              {isAdmin ? (
                <div className="space-y-3">
                  <div className="rounded-xl border border-[#0B3F8C]/20 bg-[#EAF2FF]/60 p-3 text-center">
                    <p className="text-xs font-semibold text-[#0B3F8C]">You are managing this event</p>
                    <p className="mt-0.5 text-[11px] text-[#1F2937]/70">Admin / Organizer privileges active</p>
                  </div>
                  <Button
                    onClick={() => {
                      const roster = document.getElementById("attendee-roster");
                      roster?.scrollIntoView({ behavior: "smooth" });
                    }}
                    className="w-full rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 font-semibold tracking-wide"
                  >
                    View Attendee Roster
                  </Button>
                </div>
              ) : isRegistered || (currentUser.id && event.attendeeIds?.includes(currentUser.id)) ? (
                <Button
                  className="w-full bg-emerald-600 hover:bg-emerald-600 opacity-100 font-semibold tracking-wide text-white cursor-default"
                  disabled
                >
                  <CheckCircle className="w-4 h-4 mr-2" /> Registered
                </Button>
              ) : (
                <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                  <DialogTrigger asChild>
                    <Button
                      size="lg"
                      className="w-full rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 font-semibold tracking-wide"
                    >
                      Register Event
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-[480px]">
                    <DialogHeader>
                      <DialogTitle>Register for Event</DialogTitle>
                      <DialogDescription>
                        Fill out your details to secure your spot for {event.title}.
                      </DialogDescription>
                    </DialogHeader>

                    <Form {...form}>
                      <form
                        onSubmit={form.handleSubmit(onRegisterSubmit)}
                        className="space-y-4 px-4 py-2 sm:px-6"
                      >
                        <FormField
                          control={form.control}
                          name="fullName"
                          render={({ field }) => (
                            <FormItem className="space-y-1.5">
                              <FormLabel className="text-sm font-semibold text-[#082B63]">
                                Full Name
                              </FormLabel>
                              <FormControl>
                                <Input
                                  placeholder="e.g. Sok Dara"
                                  className="h-10 rounded-xl border-[#E9EEF5] bg-white px-3 text-sm focus-visible:ring-[#0B3F8C]"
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
                              <FormLabel className="text-sm font-semibold text-[#082B63]">
                                Email Address
                              </FormLabel>
                              <FormControl>
                                <Input
                                  type="email"
                                  placeholder="e.g. student@cortex.com"
                                  className="h-10 rounded-xl border-[#E9EEF5] bg-white px-3 text-sm focus-visible:ring-[#0B3F8C]"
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
                              <FormLabel className="text-sm font-semibold text-[#082B63]">
                                Phone Number
                              </FormLabel>
                              <FormControl>
                                <Input
                                  type="tel"
                                  placeholder="e.g. +855 12 345 678"
                                  className="h-10 rounded-xl border-[#E9EEF5] bg-white px-3 text-sm focus-visible:ring-[#0B3F8C]"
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
                            className="rounded-xl border-[#E9EEF5] text-[#082B63] hover:bg-[#E9EEF5]/60"
                          >
                            Cancel
                          </Button>
                          <Button
                            type="submit"
                            disabled={isSubmitting}
                            className="rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 font-semibold"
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
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Admin-only Attendee Management View */}
      {isAdmin && (
        <div className="mt-12 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border pb-4">
            <div>
              <div className="flex items-center gap-2.5">
                <h2 className="text-xl font-bold text-[#082B63]">Manage Attendees</h2>
                <Badge variant="secondary" className="font-semibold text-xs text-[#0B3F8C] bg-[#EAF2FF]">
                  {mockAttendees.length} Attendees
                </Badge>
              </div>
              <p className="text-xs sm:text-sm text-muted-foreground mt-1">
                Admin view of all registered participants for this event.
              </p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleExportCSV}
              className="h-9 gap-1.5 self-start sm:self-auto text-xs font-semibold text-muted-foreground hover:text-foreground hover:bg-muted"
            >
              <Download className="h-4 w-4" />
              Export CSV
            </Button>
          </div>

          <div className="rounded-2xl border border-[#E9EEF5] bg-white overflow-hidden shadow-xs">
            <Table>
              <TableHeader className="bg-[#F8FAFC]">
                <TableRow>
                  <TableHead className="font-semibold text-[#082B63]">Name</TableHead>
                  <TableHead className="font-semibold text-[#082B63]">Email</TableHead>
                  <TableHead className="font-semibold text-[#082B63]">Phone</TableHead>
                  <TableHead className="font-semibold text-[#082B63]">Registration Date</TableHead>
                  <TableHead className="font-semibold text-[#082B63] text-right">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {mockAttendees.map((attendee) => (
                  <TableRow key={attendee.id}>
                    <TableCell className="font-medium text-[#082B63]">
                      {attendee.name}
                    </TableCell>
                    <TableCell className="text-[#1F2937]/80">{attendee.email}</TableCell>
                    <TableCell className="text-[#1F2937]/80">{attendee.phone}</TableCell>
                    <TableCell className="text-[#1F2937]/80">{attendee.registrationDate}</TableCell>
                    <TableCell className="text-right">
                      <Badge
                        className={
                          attendee.status === "Confirmed"
                            ? "bg-emerald-100 text-emerald-700 border border-emerald-200/60 font-medium hover:bg-emerald-100"
                            : "bg-amber-100 text-amber-700 border border-amber-200/60 font-medium hover:bg-amber-100"
                        }
                      >
                        {attendee.status}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      )}
    </div>
  );
}