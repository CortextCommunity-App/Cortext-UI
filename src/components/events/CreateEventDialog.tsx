"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Calendar, MapPin, Tag, ImagePlus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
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
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useEventStore, type CalendarEvent } from "@/store/use-event-store";
import { sileo } from "sileo";

// ---------------------------------------------------------------------------
// Schema
// ---------------------------------------------------------------------------
const eventSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters"),
  eventType: z.enum(["Hackathon", "Workshop", "Tech Talk", "Seminar"] as const, {
    message: "Please select an event type",
  }),
  startDatetime: z.string().min(1, "Start date and time is required"),
  endDatetime: z.string().optional(),
  location: z.string().optional(),
  description: z.string().optional(),
});

type EventFormValues = z.infer<typeof eventSchema>;

type CreateEventDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedDate?: string; // Format: "YYYY-MM-DD"
  eventToEdit?: CalendarEvent | null;
};

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------
export function CreateEventDialog({
  open,
  onOpenChange,
  selectedDate,
  eventToEdit,
}: CreateEventDialogProps) {
  const addEvent = useEventStore((state) => state.addEvent);
  const updateEvent = useEventStore((state) => state.updateEvent);

  // Cover image local state (preview only — stored as a data URL for the mock)
  const [coverPreview, setCoverPreview] = React.useState<string | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const defaultDatetime = React.useMemo(() => {
    if (selectedDate) return `${selectedDate}T09:00`;
    return "";
  }, [selectedDate]);

  const form = useForm<EventFormValues>({
    resolver: zodResolver(eventSchema),
    defaultValues: {
      title: "",
      eventType: undefined,
      startDatetime: defaultDatetime,
      endDatetime: "",
      location: "",
      description: "",
    },
  });

  // Stable reset function so the effect never calls setState directly
  const resetDialog = React.useCallback(() => {
    if (eventToEdit) {
      form.reset({
        title: eventToEdit.title,
        eventType: eventToEdit.eventType,
        startDatetime: eventToEdit.startDatetime,
        endDatetime: eventToEdit.endDatetime || "",
        location: eventToEdit.location || "",
        description: eventToEdit.description || "",
      });
      setCoverPreview(eventToEdit.coverImageUrl || null);
    } else {
      form.reset({
        title: "",
        eventType: undefined,
        startDatetime: defaultDatetime,
        endDatetime: "",
        location: "",
        description: "",
      });
      setCoverPreview(null);
    }
  }, [form, defaultDatetime, eventToEdit]);

  // Trigger reset whenever the dialog opens or the eventToEdit changes
  const prevOpenRef = React.useRef(false);
  React.useEffect(() => {
    if (open && (!prevOpenRef.current || eventToEdit)) {
      resetDialog();
    }
    prevOpenRef.current = open;
  }, [open, resetDialog, eventToEdit]);

  // Handle file selection — convert to data URL for the mock
  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      setCoverPreview(ev.target?.result as string);
    };
    reader.readAsDataURL(file);
  }

  function handleDropzoneDrop(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (!file || !file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      setCoverPreview(ev.target?.result as string);
    };
    reader.readAsDataURL(file);
  }

  function handleDropzoneDragOver(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
  }

  function removeCover() {
    setCoverPreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  function onSubmit(values: EventFormValues) {
    if (eventToEdit) {
      updateEvent(eventToEdit.id, {
        title: values.title,
        eventType: values.eventType,
        location: values.location || undefined,
        startDatetime: values.startDatetime,
        endDatetime: values.endDatetime || undefined,
        coverImageUrl: coverPreview ?? undefined,
        description: values.description || undefined,
      });

      sileo.success({
        title: "Event Updated",
        description: `"${values.title}" has been successfully updated.`,
      });
    } else {
      addEvent({
        title: values.title,
        eventType: values.eventType,
        location: values.location || undefined,
        startDatetime: values.startDatetime,
        endDatetime: values.endDatetime || undefined,
        coverImageUrl: coverPreview ?? undefined,
        description: values.description || undefined,
      });

      sileo.success({
        title: "Event Created",
        description: `"${values.title}" has been successfully added to the calendar.`,
      });
    }

    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-full sm:max-w-[600px] md:max-w-2xl p-0 gap-0">
        {/* ── Header ────────────────────────────────────────────────────── */}
        <DialogHeader className="px-6 pb-4 pt-6 border-b border-border">
          <DialogTitle className="text-xl font-bold tracking-tight text-[#082B63]">
            {eventToEdit ? "Edit Community Event" : "Create Community Event"}
          </DialogTitle>
          <DialogDescription className="text-sm text-[#1F2937]/70">
            {eventToEdit
              ? "Update event details, timing, and cover image."
              : "Add a new workshop, seminar, hackathon, or tech talk to the calendar."}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            noValidate
          >
            {/* ── Scrollable body ────────────────────────────────────────── */}
            <div className="max-h-[65dvh] overflow-y-auto px-6 py-5 space-y-5">

              {/* 1. Cover Image Dropzone */}
              <div className="space-y-1.5">
                <FormLabel className="text-sm font-semibold text-[#082B63]">
                  Cover Image <span className="font-normal text-muted-foreground">(Optional)</span>
                </FormLabel>

                {coverPreview ? (
                  /* Preview */
                  <div className="relative w-full h-44 overflow-hidden rounded-xl border border-border">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={coverPreview}
                      alt="Cover preview"
                      className="h-full w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={removeCover}
                      className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-black/50 text-white transition hover:bg-black/70"
                      aria-label="Remove cover image"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ) : (
                  /* Dropzone */
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => fileInputRef.current?.click()}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") fileInputRef.current?.click();
                    }}
                    onDrop={handleDropzoneDrop}
                    onDragOver={handleDropzoneDragOver}
                    className="flex w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-border bg-muted/50 p-8 text-center transition hover:border-[#0B3F8C]/40 hover:bg-muted/80"
                  >
                    <ImagePlus className="h-8 w-8 text-muted-foreground" />
                    <p className="text-sm font-medium text-[#082B63]">
                      Click to upload or drag and drop
                    </p>
                    <p className="text-xs text-muted-foreground">
                      PNG, JPG, WEBP — recommended 1200×630px
                    </p>
                  </div>
                )}

                {/* Hidden file input */}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleFileChange}
                />
              </div>

              {/* 2. Title + Event Type (2-col grid) */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem className="space-y-1.5">
                      <FormLabel className="text-sm font-semibold text-[#082B63]">
                        Event Title
                      </FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Tag className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#082B63]/50 pointer-events-none" />
                          <Input
                            placeholder="e.g., Spring Boot Deep Dive"
                            className="h-11 rounded-xl border-[#E9EEF5] bg-white pl-11 pr-4 shadow-none focus:border-[#0B3F8C] focus:ring-[color:rgb(11_63_140_/_0.12)] text-sm text-[#1F2937]"
                            {...field}
                          />
                        </div>
                      </FormControl>
                      <FormMessage className="text-xs text-[#F58220]" />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="eventType"
                  render={({ field }) => (
                    <FormItem className="space-y-1.5">
                      <FormLabel className="text-sm font-semibold text-[#082B63]">
                        Event Type
                      </FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger className="h-11 rounded-xl border-[#E9EEF5] bg-white px-4 text-[#082B63] shadow-none focus:ring-[color:rgb(11_63_140_/_0.12)] text-sm">
                            <SelectValue placeholder="Select type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent className="rounded-xl border border-[#E9EEF5] bg-white p-1 shadow-xl">
                          {(["Hackathon", "Workshop", "Tech Talk", "Seminar"] as const).map(
                            (type) => (
                              <SelectItem
                                key={type}
                                value={type}
                                className="rounded-lg px-3 py-2 text-[#1F2937] focus:bg-[#E9EEF5] focus:text-[#082B63]"
                              >
                                {type}
                              </SelectItem>
                            )
                          )}
                        </SelectContent>
                      </Select>
                      <FormMessage className="text-xs text-[#F58220]" />
                    </FormItem>
                  )}
                />
              </div>

              {/* 3. Start Date, End Date (Optional), Location (3-col → 2-col sm) */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <FormField
                  control={form.control}
                  name="startDatetime"
                  render={({ field }) => (
                    <FormItem className="space-y-1.5">
                      <FormLabel className="text-sm font-semibold text-[#082B63]">
                        Start Date & Time
                      </FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Calendar className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#082B63]/50 pointer-events-none" />
                          <Input
                            type="datetime-local"
                            className="h-11 rounded-xl border-[#E9EEF5] bg-white pl-11 pr-4 shadow-none focus:border-[#0B3F8C] focus:ring-[color:rgb(11_63_140_/_0.12)] text-sm text-[#1F2937]"
                            {...field}
                          />
                        </div>
                      </FormControl>
                      <FormMessage className="text-xs text-[#F58220]" />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="endDatetime"
                  render={({ field }) => (
                    <FormItem className="space-y-1.5">
                      <FormLabel className="text-sm font-semibold text-[#082B63]">
                        End Date & Time{" "}
                        <span className="font-normal text-muted-foreground">(Optional)</span>
                      </FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Calendar className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#082B63]/50 pointer-events-none" />
                          <Input
                            type="datetime-local"
                            className="h-11 rounded-xl border-[#E9EEF5] bg-white pl-11 pr-4 shadow-none focus:border-[#0B3F8C] focus:ring-[color:rgb(11_63_140_/_0.12)] text-sm text-[#1F2937]"
                            {...field}
                          />
                        </div>
                      </FormControl>
                      <FormMessage className="text-xs text-[#F58220]" />
                    </FormItem>
                  )}
                />
              </div>

              {/* 4. Location (full width) */}
              <FormField
                control={form.control}
                name="location"
                render={({ field }) => (
                  <FormItem className="space-y-1.5">
                    <FormLabel className="text-sm font-semibold text-[#082B63]">
                      Location{" "}
                      <span className="font-normal text-muted-foreground">(Optional)</span>
                    </FormLabel>
                    <FormControl>
                      <div className="relative">
                        <MapPin className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#082B63]/50 pointer-events-none" />
                        <Input
                          placeholder="e.g., Room 302 or Online Zoom Link"
                          className="h-11 rounded-xl border-[#E9EEF5] bg-white pl-11 pr-4 shadow-none focus:border-[#0B3F8C] focus:ring-[color:rgb(11_63_140_/_0.12)] text-sm text-[#1F2937]"
                          {...field}
                        />
                      </div>
                    </FormControl>
                    <FormMessage className="text-xs text-[#F58220]" />
                  </FormItem>
                )}
              />

              {/* 5. Description (full width) */}
              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem className="space-y-1.5">
                    <FormLabel className="text-sm font-semibold text-[#082B63]">
                      Event Description{" "}
                      <span className="font-normal text-muted-foreground">(Optional)</span>
                    </FormLabel>
                    <FormControl>
                      <Textarea
                        rows={5}
                        placeholder="Describe the schedule, requirements, and what attendees will learn..."
                        className="rounded-xl border-[#E9EEF5] bg-white shadow-none focus:border-[#0B3F8C] focus:ring-[color:rgb(11_63_140_/_0.12)] text-sm text-[#1F2937] min-h-[120px]"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage className="text-xs text-[#F58220]" />
                  </FormItem>
                )}
              />
            </div>

            {/* ── Footer ─────────────────────────────────────────────────── */}
            <DialogFooter className="px-6 py-4 border-t border-border">
              <Button
                type="button"
                variant="outline"
                className="h-11 rounded-xl border-[#E9EEF5] bg-white px-5 text-[#082B63] hover:bg-[#E9EEF5]/60 text-sm font-semibold"
                onClick={() => onOpenChange(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="h-11 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 px-6 text-sm font-semibold"
              >
                {eventToEdit ? "Save Changes" : "Create Event"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}