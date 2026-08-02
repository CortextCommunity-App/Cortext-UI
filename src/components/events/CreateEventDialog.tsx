"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Calendar, MapPin, Tag } from "@phosphor-icons/react";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useEventStore } from "@/store/use-event-store";
import { sileo } from "sileo";

const eventSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters"),
  eventType: z.enum(["Hackathon", "Workshop", "Tech Talk", "Seminar"] as const, {
    message: "Please select an event type",
  }),
  location: z.string().optional(),
  startDatetime: z.string().min(1, "Start date and time is required"),
});

type EventFormValues = z.infer<typeof eventSchema>;

type CreateEventDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedDate?: string; // Format: "YYYY-MM-DD"
};

export function CreateEventDialog({
  open,
  onOpenChange,
  selectedDate,
}: CreateEventDialogProps) {
  const addEvent = useEventStore((state) => state.addEvent);

  const defaultDatetime = React.useMemo(() => {
    if (selectedDate) {
      // Pre-fill date with 09:00 AM by default
      return `${selectedDate}T09:00`;
    }
    return "";
  }, [selectedDate]);

  const form = useForm<EventFormValues>({
    resolver: zodResolver(eventSchema),
    defaultValues: {
      title: "",
      eventType: undefined,
      location: "",
      startDatetime: defaultDatetime,
    },
  });

  // Reset form when dialog opens or selectedDate changes
  React.useEffect(() => {
    if (open) {
      form.reset({
        title: "",
        eventType: undefined,
        location: "",
        startDatetime: defaultDatetime,
      });
    }
  }, [open, defaultDatetime, form]);

  function onSubmit(values: EventFormValues) {
    addEvent({
      title: values.title,
      eventType: values.eventType,
      location: values.location || undefined,
      startDatetime: values.startDatetime,
    });

    sileo.success({
      title: "Event Created",
      description: `"${values.title}" has been successfully added to the calendar.`,
    });

    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg p-0">
        <DialogHeader className="px-6 pb-4 pt-6">
          <DialogTitle className="text-xl font-bold tracking-tight text-[#082B63]">
            Create Community Event
          </DialogTitle>
          <DialogDescription className="text-sm text-[#1F2937]/70">
            Add a new workshop, coding challenge, seminar, or hackathon to the calendar.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 px-6 py-4">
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
                      <Tag className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#082B63]/60" />
                      <Input
                        placeholder="e.g., Spring Boot Deep Dive"
                        className="h-12 rounded-xl border-[#E9EEF5] bg-white pl-12 pr-4 shadow-none focus:border-[#0B3F8C] focus:ring-[color:rgb(11_63_140_/_0.12)] text-sm text-[#1F2937]"
                        {...field}
                      />
                    </div>
                  </FormControl>
                  <FormMessage className="text-xs text-[#F58220]" />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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
                        <SelectTrigger className="h-12 rounded-xl border-[#E9EEF5] bg-white px-4 text-[#082B63] shadow-sm focus:ring-[#0B3F8C] text-sm">
                          <SelectValue placeholder="Select type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent className="rounded-xl border border-[#E9EEF5] bg-white p-1 shadow-xl">
                        <SelectItem
                          value="Hackathon"
                          className="rounded-lg px-3 py-2 text-[#1F2937] focus:bg-[#E9EEF5] focus:text-[#082B63]"
                        >
                          Hackathon
                        </SelectItem>
                        <SelectItem
                          value="Workshop"
                          className="rounded-lg px-3 py-2 text-[#1F2937] focus:bg-[#E9EEF5] focus:text-[#082B63]"
                        >
                          Workshop
                        </SelectItem>
                        <SelectItem
                          value="Tech Talk"
                          className="rounded-lg px-3 py-2 text-[#1F2937] focus:bg-[#E9EEF5] focus:text-[#082B63]"
                        >
                          Tech Talk
                        </SelectItem>
                        <SelectItem
                          value="Seminar"
                          className="rounded-lg px-3 py-2 text-[#1F2937] focus:bg-[#E9EEF5] focus:text-[#082B63]"
                        >
                          Seminar
                        </SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage className="text-xs text-[#F58220]" />
                  </FormItem>
                )}
              />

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
                        <Calendar className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#082B63]/60 pointer-events-none" />
                        <Input
                          type="datetime-local"
                          className="h-12 rounded-xl border-[#E9EEF5] bg-white pl-12 pr-4 shadow-none focus:border-[#0B3F8C] focus:ring-[color:rgb(11_63_140_/_0.12)] text-sm text-[#1F2937]"
                          {...field}
                        />
                      </div>
                    </FormControl>
                    <FormMessage className="text-xs text-[#F58220]" />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="location"
              render={({ field }) => (
                <FormItem className="space-y-1.5">
                  <FormLabel className="text-sm font-semibold text-[#082B63]">
                    Location (Optional)
                  </FormLabel>
                  <FormControl>
                    <div className="relative">
                      <MapPin className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#082B63]/60" />
                      <Input
                        placeholder="e.g., Room 302 or Online Zoom Link"
                        className="h-12 rounded-xl border-[#E9EEF5] bg-white pl-12 pr-4 shadow-none focus:border-[#0B3F8C] focus:ring-[color:rgb(11_63_140_/_0.12)] text-sm text-[#1F2937]"
                        {...field}
                      />
                    </div>
                  </FormControl>
                  <FormMessage className="text-xs text-[#F58220]" />
                </FormItem>
              )}
            />

            <DialogFooter className="pt-4 pb-2">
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
                className="h-11 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 px-5 text-sm font-semibold"
              >
                Create Event
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
