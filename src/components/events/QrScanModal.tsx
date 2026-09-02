"use client";

import React, { useState } from "react";
import { Scanner } from "@yudiel/react-qr-scanner";
import { X, Camera, CheckCircle2, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import api from "@/lib/axios";

import { type EventAttendee } from "@/services/event.service";

interface DetectedCode { rawValue?: string; }

interface QrScanModalProps {
  eventId: string | number;
  isOpen: boolean;
  onOpenChange?: (open: boolean) => void;
  onClose?: () => void;
  onSuccess?: () => void;
  onCheckInSuccess?: (ticketCode?: string, userId?: string) => void;
  attendees?: EventAttendee[];
}

export default function QrScanModal({ eventId, isOpen, onOpenChange, onClose, onSuccess, onCheckInSuccess, attendees }: QrScanModalProps) {
  const [isProcessing, setIsProcessing] = useState(false);
  const [scanStatus, setScanStatus] = useState<"idle" | "success" | "error">("idle");
  const close = () => { onOpenChange?.(false); onClose?.(); };
  if (!isOpen) return null;

  const handleScan = async (detectedCodes: DetectedCode[]) => {
    if (isProcessing || detectedCodes.length === 0) return;
    const rawValue = detectedCodes[0]?.rawValue;
    if (!rawValue) return;
    setIsProcessing(true);
    try {
      let ticketCode = rawValue.trim();
      let userId: string | undefined;
      try {
        const parsed: unknown = JSON.parse(rawValue);
        if (parsed && typeof parsed === "object") {
          const payload = parsed as { ticketCode?: string; code?: string; userId?: string };
          ticketCode = payload.ticketCode || payload.code || ticketCode;
          userId = payload.userId;
        }
      } catch { /* Plain ticket code. */ }
      await api.patch(`/events/${eventId}/check-in`, { ticketCode });
      setScanStatus("success");
      toast.success("Attendee Verified & Checked In! ✓");
      onSuccess?.();
      onCheckInSuccess?.(ticketCode, userId);
      window.setTimeout(() => { close(); setScanStatus("idle"); setIsProcessing(false); }, 1200);
    } catch (error: unknown) {
      console.error("Check-in error:", error);
      setScanStatus("error");
      const message = (error as { response?: { data?: { message?: string } } }).response?.data?.message;
      toast.error(message || "Invalid ticket or check-in failed");
      window.setTimeout(() => { setIsProcessing(false); setScanStatus("idle"); }, 2000);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="relative w-full max-w-md overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900">
        <div className="relative bg-gradient-to-r from-blue-700 to-indigo-800 p-6 text-center text-white">
          <button type="button" onClick={close} aria-label="Close scanner" className="absolute right-4 top-4 rounded-full bg-white/10 p-1.5 transition-colors hover:bg-white/20"><X className="h-5 w-5" /></button>
          <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold uppercase tracking-wider"><Camera className="h-3.5 w-3.5" />Live Scanner</div>
          <h3 className="text-xl font-bold">Scan Attendee Ticket</h3>
          <p className="mt-1 text-xs text-blue-100">Point camera at the QR code ticket on phone or paper pass.</p>
        </div>
        <div className="p-6">
          <div className="relative flex aspect-square w-full items-center justify-center overflow-hidden rounded-2xl border border-slate-800 bg-black shadow-inner">
            <Scanner onError={(error) => console.error("Scanner error:", error)} onScan={handleScan} constraints={{ facingMode: "user" }} styles={{ container: { width: "100%", height: "100%" }, video: { width: "100%", height: "100%", objectFit: "cover" } }} components={{ finder: true }} />
            {scanStatus === "success" && <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-emerald-950/80 text-white backdrop-blur-xs animate-in zoom-in-95 duration-150"><CheckCircle2 className="h-16 w-16 text-emerald-400" /><span className="text-base font-semibold">Verified & Checked In!</span></div>}
            {scanStatus === "error" && <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-rose-950/80 text-white backdrop-blur-xs animate-in zoom-in-95 duration-150"><AlertCircle className="h-16 w-16 text-rose-400" /><span className="text-base font-semibold">Verification Failed</span></div>}
          </div>
          <button type="button" onClick={close} className="mt-5 w-full rounded-xl border border-slate-200 py-3 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800">Cancel & Close</button>
        </div>
      </div>
    </div>
  );
}

export { QrScanModal };
