"use client";

import * as React from "react";
import { QRCodeSVG } from "qrcode.react";
import { DownloadSimple, QrCode, CheckCircle, CalendarBlank, MapPin, Ticket } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { sileo } from "sileo";

export type EventTicketModalProps = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  event: {
    id: string | number;
    title?: string;
    eventType?: string;
    location?: string;
    startDatetime?: string;
    startDate?: string;
  };
  attendee: {
    id?: string;
    userId?: string;
    fullName?: string;
    email?: string;
    ticketCode?: string;
    ticketId?: string;
  };
};

export function EventTicketModal({
  isOpen,
  onOpenChange,
  event,
  attendee,
}: EventTicketModalProps) {
  const [isDownloading, setIsDownloading] = React.useState(false);

  const eventId = String(event.id || "");
  const attendeeName = attendee.fullName || "Valued Learner";
  const attendeeEmail = attendee.email || "student@cortex.edu";
  const attendeeUserId = attendee.userId || attendee.id || "user";
  const ticketCode =
    attendee.ticketCode ||
    attendee.ticketId ||
    `TKT-CORTEX-${eventId.toUpperCase().slice(-6)}`;

  // JSON payload structure required for live camera scan verification
  const qrJsonPayload = JSON.stringify({
    eventId,
    ticketCode,
    userId: attendeeUserId,
  });

  const rawDate = event.startDatetime || event.startDate;
  const formattedDate = rawDate
    ? new Date(rawDate).toLocaleDateString([], {
        weekday: "short",
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "Date to be announced";

  const formattedTime = rawDate
    ? new Date(rawDate).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      })
    : "";

  async function handleDownloadTicket() {
    setIsDownloading(true);
    try {
      const canvas = document.createElement("canvas");
      canvas.width = 600;
      canvas.height = 780;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      // Background
      ctx.fillStyle = "#ffffff";
      ctx.roundRect(0, 0, 600, 780, 24);
      ctx.fill();

      // Top Header Navy Bar
      ctx.fillStyle = "#082B63";
      ctx.roundRect(0, 0, 600, 110, [24, 24, 0, 0]);
      ctx.fill();

      // Header Text
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 20px sans-serif";
      ctx.fillText("CORTEX COMMUNITY PASS", 36, 48);

      ctx.fillStyle = "#F58220";
      ctx.font = "bold 13px monospace";
      ctx.fillText(`EVENT TICKET // ${(event.eventType || "WORKSHOP").toUpperCase()}`, 36, 78);

      // Event Title
      ctx.fillStyle = "#082B63";
      ctx.font = "bold 22px sans-serif";
      ctx.fillText((event.title || "Event Pass").slice(0, 38), 36, 160);

      // Meta fields
      ctx.fillStyle = "#64748b";
      ctx.font = "12px monospace";
      ctx.fillText("DATE & TIME", 36, 205);
      ctx.fillStyle = "#0f172a";
      ctx.font = "bold 14px sans-serif";
      ctx.fillText(`${formattedDate} • ${formattedTime}`, 36, 225);

      ctx.fillStyle = "#64748b";
      ctx.font = "12px monospace";
      ctx.fillText("VENUE / LOCATION", 36, 265);
      ctx.fillStyle = "#0f172a";
      ctx.font = "bold 14px sans-serif";
      ctx.fillText((event.location || "Online / TBA").slice(0, 42), 36, 285);

      ctx.fillStyle = "#64748b";
      ctx.font = "12px monospace";
      ctx.fillText("ATTENDEE", 36, 325);
      ctx.fillStyle = "#0f172a";
      ctx.font = "bold 14px sans-serif";
      ctx.fillText(`${attendeeName} (${attendeeEmail})`, 36, 345);

      // Perforation Line
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.moveTo(36, 385);
      ctx.lineTo(564, 385);
      ctx.stroke();
      ctx.setLineDash([]);

      // Ticket ID
      ctx.fillStyle = "#64748b";
      ctx.font = "11px monospace";
      ctx.fillText(`TICKET CODE: ${ticketCode}`, 36, 425);
      ctx.fillStyle = "#16a34a";
      ctx.fillText("STATUS: VERIFIED & CONFIRMED", 36, 445);

      // Footer
      ctx.fillStyle = "#94a3b8";
      ctx.font = "11px monospace";
      ctx.textAlign = "center";
      ctx.fillText("Present this QR code at the entrance for barcode scanner check-in", 300, 745);

      const link = document.createElement("a");
      link.download = `cortex-ticket-${eventId}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();

      sileo.success({
        title: "Ticket Downloaded",
        description: "Your digital event pass has been saved.",
      });
    } catch {
      sileo.error({
        title: "Download Failed",
        description: "Could not generate ticket image.",
      });
    } finally {
      setIsDownloading(false);
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md p-0 overflow-hidden border-0 bg-transparent shadow-2xl">
        <DialogTitle className="sr-only">Event Ticket Pass - {event.title || "Community Event"}</DialogTitle>
        <DialogDescription className="sr-only">Digital pass with QR entrance verification</DialogDescription>
        <div className="relative bg-white rounded-3xl overflow-hidden shadow-xl border border-slate-200">
          {/* Top Navy Header Banner */}
          <div className="bg-gradient-to-r from-[#082B63] to-[#0B3F8C] px-6 pt-6 pb-5 text-white relative">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] font-bold uppercase tracking-widest text-[#F58220]">
                EVENT PASS // {event.eventType || "WORKSHOP"}
              </span>
              <Badge className="bg-emerald-500/20 text-emerald-300 border-emerald-400/30 text-[10px] font-mono px-2 py-0.5">
                <CheckCircle size={12} weight="fill" className="mr-1 inline" />
                VERIFIED
              </Badge>
            </div>

            <h2 className="mt-2 text-xl font-bold tracking-tight text-white leading-snug">
              {event.title || "Community Event"}
            </h2>

            {/* Event Meta Pills */}
            <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-blue-100">
              <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1">
                <CalendarBlank size={13} className="text-blue-200" />
                {formattedDate} {formattedTime ? `• ${formattedTime}` : ""}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1">
                <MapPin size={13} className="text-[#F58220]" />
                {event.location || "Online / TBA"}
              </span>
            </div>
          </div>

          {/* Ticket Perforation Notch Decorator */}
          <div className="relative h-6 bg-slate-100 flex items-center justify-between px-[-12px]">
            <div className="w-5 h-5 rounded-full bg-slate-800 -ml-2.5" />
            <div className="border-b-2 border-dashed border-slate-300 w-full mx-2" />
            <div className="w-5 h-5 rounded-full bg-slate-800 -mr-2.5" />
          </div>

          {/* Ticket Body Content */}
          <div className="px-6 py-4 space-y-4">
            {/* Attendee Info Box */}
            <div className="flex items-center justify-between rounded-xl bg-slate-50 p-3.5 border border-slate-100">
              <div>
                <p className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">
                  ATTENDEE
                </p>
                <p className="text-sm font-bold text-slate-800">{attendeeName}</p>
                <p className="text-xs text-slate-500 truncate max-w-[200px]">{attendeeEmail}</p>
              </div>
              <div className="text-right">
                <p className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">
                  TICKET CODE
                </p>
                <span className="inline-flex items-center gap-1 font-mono text-xs font-bold text-[#082B63] bg-blue-50 px-2 py-1 rounded border border-blue-100">
                  <Ticket size={14} className="text-[#0B3F8C]" />
                  {ticketCode}
                </span>
              </div>
            </div>

            {/* Centered QR Code Area */}
            <div className="flex flex-col items-center justify-center p-4 bg-white rounded-2xl border border-slate-200/80 shadow-xs">
              <div className="p-3 bg-white rounded-xl shadow-xs border border-slate-100">
                <QRCodeSVG
                  value={qrJsonPayload}
                  size={180}
                  level="H"
                  includeMargin={false}
                  bgColor="#ffffff"
                  fgColor="#082B63"
                />
              </div>
              <p className="mt-3 text-center text-xs font-medium text-slate-600">
                Present this QR code at the entrance
              </p>
              <p className="text-[11px] text-slate-400 font-mono mt-0.5">
                Barcode scan check-in supported
              </p>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-2 pt-1">
              <Button
                type="button"
                onClick={handleDownloadTicket}
                disabled={isDownloading}
                variant="outline"
                className="flex-1 h-10 rounded-xl border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <DownloadSimple size={15} weight="bold" className="mr-1.5" />
                {isDownloading ? "Generating..." : "Download Pass"}
              </Button>
              <Button
                type="button"
                onClick={() => onOpenChange(false)}
                className="flex-1 h-10 rounded-xl bg-[#0B3F8C] hover:bg-[#082B63] text-xs font-semibold text-white shadow-xs"
              >
                Done
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
export default EventTicketModal;
