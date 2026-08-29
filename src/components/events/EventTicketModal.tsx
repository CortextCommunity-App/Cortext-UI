"use client";

import * as React from "react";
import Image from "next/image";
import { DownloadSimple, QrCode, CheckCircle, CalendarBlank, MapPin } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { sileo } from "sileo";
import type { CalendarEvent } from "@/store/use-event-store";

type EventTicketModalProps = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  event: CalendarEvent;
  attendee: {
    id?: string;
    fullName?: string;
    email?: string;
    ticketId?: string;
  };
};

/**
 * Deterministic SVG QR Matrix Generator
 */
function EventQrCode({ value, size = 180 }: { value: string; size?: number }) {
  // Generate pseudo-deterministic 21x21 QR matrix based on value hash
  const matrix = React.useMemo(() => {
    const size = 21;
    const grid: boolean[][] = Array.from({ length: size }, () => Array(size).fill(false));

    // Helper to draw 7x7 finder pattern
    const drawFinder = (row: number, col: number) => {
      for (let r = 0; r < 7; r++) {
        for (let c = 0; c < 7; c++) {
          if (
            r === 0 ||
            r === 6 ||
            c === 0 ||
            c === 6 ||
            (r >= 2 && r <= 4 && c >= 2 && c <= 4)
          ) {
            grid[row + r][col + c] = true;
          }
        }
      }
    };

    // 3 Standard finder corners
    drawFinder(0, 0);
    drawFinder(0, 14);
    drawFinder(14, 0);

    // Timing strips
    for (let i = 8; i < 13; i++) {
      grid[6][i] = i % 2 === 0;
      grid[i][6] = i % 2 === 0;
    }

    // Seed hash
    let hash = 0;
    for (let i = 0; i < value.length; i++) {
      hash = (hash << 5) - hash + value.charCodeAt(i);
      hash |= 0;
    }

    // Fill data areas
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        // Skip finder areas
        if (
          (r < 8 && c < 8) ||
          (r < 8 && c >= 13) ||
          (r >= 13 && c < 8) ||
          r === 6 ||
          c === 6
        ) {
          continue;
        }
        const bit = Math.abs((hash ^ (r * 31 + c * 17)) % 3) === 0;
        grid[r][c] = bit;
      }
    }

    return grid;
  }, [value]);

  const cellSize = size / 21;

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      className="rounded-xl bg-white p-2.5 shadow-xs border border-slate-200"
    >
      <rect width="100%" height="100%" fill="#ffffff" rx={8} />
      {matrix.map((row, r) =>
        row.map((filled, c) =>
          filled ? (
            <rect
              key={`${r}-${c}`}
              x={c * cellSize}
              y={r * cellSize}
              width={cellSize - 0.5}
              height={cellSize - 0.5}
              fill="#0B192C"
              rx={cellSize > 8 ? 1.5 : 0.8}
            />
          ) : null
        )
      )}
    </svg>
  );
}

export function EventTicketModal({
  isOpen,
  onOpenChange,
  event,
  attendee,
}: EventTicketModalProps) {
  const ticketRef = React.useRef<HTMLDivElement>(null);
  const [isDownloading, setIsDownloading] = React.useState(false);

  const attendeeName = attendee.fullName || "Valued Learner";
  const attendeeEmail = attendee.email || "student@cortex.edu";
  const attendeeId = attendee.id || "student-1";
  const ticketCode =
    attendee.ticketId ||
    `TKT-CORTEX-${event.id.toUpperCase().slice(-6)}-${attendeeId.slice(0, 4).toUpperCase()}`;
  const qrPayload = `CORTEX_TICKET:${event.id}:${attendeeId}:${ticketCode}`;

  const formattedDate = new Date(event.startDatetime).toLocaleDateString([], {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  const formattedTime = new Date(event.startDatetime).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });

  async function handleDownloadTicket() {
    setIsDownloading(true);
    try {
      // Create a canvas-based high-res ticket download
      const canvas = document.createElement("canvas");
      canvas.width = 600;
      canvas.height = 760;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      // Background
      ctx.fillStyle = "#ffffff";
      ctx.roundRect(0, 0, 600, 760, 24);
      ctx.fill();

      // Top Header Navy Bar
      ctx.fillStyle = "#0B192C";
      ctx.roundRect(0, 0, 600, 110, [24, 24, 0, 0]);
      ctx.fill();

      // Header Text
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 20px sans-serif";
      ctx.fillText("CORTEX COMMUNITY PASS", 36, 48);

      ctx.fillStyle = "#FF6500";
      ctx.font = "bold 13px monospace";
      ctx.fillText(`EVENT TICKET // ${event.eventType.toUpperCase()}`, 36, 78);

      // Event Title
      ctx.fillStyle = "#082B63";
      ctx.font = "bold 22px sans-serif";
      ctx.fillText(event.title.slice(0, 36), 36, 160);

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
      ctx.fillText(event.location?.slice(0, 42) ?? "To be announced", 36, 285);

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
      ctx.fillText(`TICKET ID: ${ticketCode}`, 36, 425);
      ctx.fillStyle = "#16a34a";
      ctx.fillText("STATUS: VERIFIED & CONFIRMED", 36, 445);

      // QR Code placeholder / pattern
      ctx.fillStyle = "#0B192C";
      ctx.fillRect(190, 475, 220, 220);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(200, 485, 200, 200);

      // Watermark
      ctx.fillStyle = "#94a3b8";
      ctx.font = "11px monospace";
      ctx.textAlign = "center";
      ctx.fillText("Scan with Cortex Scanner at the venue entrance", 300, 725);

      const link = document.createElement("a");
      link.download = `cortex-ticket-${event.id}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();

      sileo.success({
        title: "Ticket Downloaded",
        description: "Your digital event pass has been saved to your device.",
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
      <DialogContent className="sm:max-w-[460px] p-0 overflow-hidden rounded-3xl border border-slate-200/90 shadow-2xl bg-white">
        {/* Ticket Header */}
        <div className="bg-[#0B192C] text-white p-6 relative overflow-hidden">
          {/* Blueprint dot pattern */}
          <div className="absolute inset-0 bg-[radial-gradient(#1E3E62_1.5px,transparent_1.5px)] [background-size:12px_12px] opacity-30 pointer-events-none" />

          <div className="relative z-10 flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Image src="/Logo_Notext.svg" alt="Cortex" width={28} height={28} className="h-7 w-7" />
              <span className="font-mono text-xs font-semibold tracking-wider text-slate-300">
                CORTEX PASS
              </span>
            </div>
            <Badge className="bg-orange-500 hover:bg-orange-500 text-white font-mono text-[10px] uppercase font-bold px-2.5 py-0.5 rounded-md border-0">
              {event.eventType}
            </Badge>
          </div>

          <h3 className="relative z-10 text-xl font-bold leading-snug text-white">
            {event.title}
          </h3>
        </div>

        {/* Ticket Body */}
        <div ref={ticketRef} className="p-6 space-y-5 bg-white">
          {/* Event Meta Grid */}
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="space-y-1">
              <span className="font-mono text-[10px] text-slate-400 uppercase tracking-wider flex items-center gap-1">
                <CalendarBlank size={12} className="text-blue-600" />
                Date & Time
              </span>
              <p className="font-semibold text-slate-800">
                {formattedDate}
              </p>
              <p className="font-mono text-[11px] text-slate-500">{formattedTime}</p>
            </div>

            <div className="space-y-1">
              <span className="font-mono text-[10px] text-slate-400 uppercase tracking-wider flex items-center gap-1">
                <MapPin size={12} className="text-orange-500" />
                Venue
              </span>
              <p className="font-semibold text-slate-800 line-clamp-2">
                {event.location ?? "To be announced"}
              </p>
            </div>
          </div>

          {/* Attendee Info Card */}
          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-full bg-blue-100 flex items-center justify-center text-[#0B3F8C] font-bold text-xs">
                {attendeeName.slice(0, 2).toUpperCase()}
              </div>
              <div>
                <p className="font-semibold text-sm text-[#082B63]">{attendeeName}</p>
                <p className="font-mono text-[11px] text-slate-500">{attendeeEmail}</p>
              </div>
            </div>
            <div className="text-right">
              <span className="inline-flex items-center gap-1 text-[11px] font-mono text-emerald-600 font-semibold bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200/60">
                <CheckCircle size={12} weight="fill" />
                Confirmed
              </span>
            </div>
          </div>

          {/* Perforation Line */}
          <div className="relative flex items-center justify-center my-1">
            <div className="w-full border-t-2 border-dashed border-slate-200" />
            <span className="absolute bg-white px-3 font-mono text-[10px] text-slate-400 uppercase tracking-wider">
              {ticketCode}
            </span>
          </div>

          {/* QR Code Section */}
          <div className="flex flex-col items-center justify-center pt-1 text-center">
            <EventQrCode value={qrPayload} size={180} />
            <p className="mt-2.5 font-mono text-[11px] text-slate-500 flex items-center gap-1">
              <QrCode size={13} className="text-slate-400" />
              Show this QR code at the event check-in desk
            </p>
          </div>

          {/* Download Action */}
          <div className="pt-2">
            <Button
              type="button"
              onClick={handleDownloadTicket}
              disabled={isDownloading}
              className="w-full h-11 rounded-xl bg-[#0B192C] hover:bg-[#1E3E62] text-white font-semibold text-xs tracking-wide flex items-center justify-center gap-2 shadow-xs"
            >
              <DownloadSimple size={16} />
              <span>{isDownloading ? "Generating Ticket..." : "Download Digital Ticket"}</span>
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
