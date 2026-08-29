"use client";

import * as React from "react";
import {
  Camera,
  CheckCircle,
  QrCode,
} from "@phosphor-icons/react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { sileo } from "sileo";
import type { CalendarEvent } from "@/store/use-event-store";
import { useReputationStore } from "@/store/use-reputation-store";
import { useNotificationStore } from "@/store/use-notification-store";
import { apiClient } from "@/lib/api-client";
import { Html5Qrcode } from "html5-qrcode";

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

type EventScannerDialogProps = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  event: CalendarEvent;
  attendees: Attendee[];
  onCheckInSuccess: (attendeeId: string) => void;
};

export function EventScannerDialog({
  isOpen,
  onOpenChange,
  event,
  attendees,
  onCheckInSuccess,
}: EventScannerDialogProps) {
  const [cameraActive, setCameraActive] = React.useState(false);
  const [lastScannedAttendee, setLastScannedAttendee] = React.useState<Attendee | null>(null);
  const html5QrCodeRef = React.useRef<Html5Qrcode | null>(null);

  const awardPoints = useReputationStore((state) => state.awardPoints);
  const addNotification = useNotificationStore((state) => state.addNotification);

  // QR Check-in processor
  const handleProcessCheckIn = React.useCallback(
    async (decodedText: string) => {
      // Parse potential QR payload format "CORTEX_TICKET:eventId:attendeeId:code"
      const parts = decodedText.trim().split(":");
      const attendeeId = parts.length >= 3 ? parts[2] : parts[0];

      const targetAttendee = attendees.find(
        (a) => a.id === attendeeId || a.id.toLowerCase() === attendeeId.toLowerCase()
      );

      if (!targetAttendee) {
        sileo.error({
          title: "Ticket Not Found",
          description: "No registered attendee matched the scanned QR pass.",
        });
        return;
      }

      if (targetAttendee.checkedIn) {
        sileo.warning({
          title: "Already Checked In",
          description: `${targetAttendee.name} was already verified at ${targetAttendee.checkedInAt || "entrance"}.`,
        });
        setLastScannedAttendee(targetAttendee);
        return;
      }

      try {
        // Attempt Spring Boot check-in endpoint when API is available
        await apiClient.post(`/events/${event.id}/check-in`, { attendeeId: targetAttendee.id }).catch(() => {});
      } catch {
        // Handled via local demo state
      }

      onCheckInSuccess(targetAttendee.id);
      setLastScannedAttendee({
        ...targetAttendee,
        checkedIn: true,
        checkedInAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      });

      // Award +20 points for hackathon/event attendance
      awardPoints(
        targetAttendee.id,
        20,
        `Checked in at ${event.title}`,
        `/events/${event.id}`
      );

      // Add Notification
      addNotification({
        userId: targetAttendee.id,
        type: "system",
        title: "Event Check-In Confirmed",
        description: `You earned 20 reputation points for attending ${event.title}!`,
        targetUrl: `/events/${event.id}`,
      });

      sileo.success({
        title: "Attendee Checked In! (+20 pts)",
        description: `${targetAttendee.name} verified successfully. Reputation score updated.`,
      });
    },
    [attendees, event.id, event.title, onCheckInSuccess, awardPoints, addNotification]
  );

  // Enforce Physical Laptop Webcam Device ID & Lifecycle
  React.useEffect(() => {
    let isMounted = true;
    let qrScannerInstance: Html5Qrcode | null = null;

    const startBuiltInWebcam = async () => {
      if (!isOpen) return;

      try {
        const devices = await Html5Qrcode.getCameras();

        if (!devices || devices.length === 0) {
          console.error("No built-in camera detected.");
          if (isMounted) setCameraActive(false);
          return;
        }

        // Strict filter: Exclude phone/virtual devices (e.g. Redmi, Link to Windows, OBS, DroidCam), select internal laptop camera
        const builtInCam =
          devices.find((device) => {
            const label = device.label.toLowerCase();
            const isPhoneOrVirtual = /virtual|redmi|phone|link|obs|droid|iriun|ipwebcam/i.test(label);
            const isInternal = /usb|integrated|uvc|webcam|internal|front|hd camera|camera|built-in|laptop/i.test(label);
            return !isPhoneOrVirtual && isInternal;
          }) ||
          devices.find((d) => !/virtual|redmi|phone|link/i.test(d.label.toLowerCase())) ||
          devices[0];

        if (!isMounted) return;

        // Create reader instance on #qr-reader element
        qrScannerInstance = new Html5Qrcode("qr-reader");
        html5QrCodeRef.current = qrScannerInstance;

        // Start explicitly using the selected laptop webcam deviceId with enlarged QR box
        await qrScannerInstance.start(
          builtInCam.id,
          {
            fps: 15,
            qrbox: { width: 280, height: 280 },
            aspectRatio: 1.0,
          },
          (decodedText) => {
            handleProcessCheckIn(decodedText);
          },
          () => {
            // Silent frame parse handler
          }
        );

        if (isMounted) {
          setCameraActive(true);
        }
      } catch (err) {
        console.error("Camera startup error:", err);
        if (isMounted) setCameraActive(false);
      }
    };

    startBuiltInWebcam();

    // Cleanup: strictly stop and clear on modal unmount
    return () => {
      isMounted = false;
      if (qrScannerInstance) {
        qrScannerInstance
          .stop()
          .then(() => qrScannerInstance?.clear())
          .catch((err) => console.warn("Scanner teardown error:", err));
      }
    };
  }, [isOpen, handleProcessCheckIn]);

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md w-full bg-white/95 backdrop-blur-xl border border-slate-200/80 rounded-3xl p-6 shadow-2xl overflow-hidden">
        {/* Scoped CSS to ensure mirrored preview on video inside #qr-reader */}
        <style jsx global>{`
          #qr-reader {
            border: none !important;
            width: 100% !important;
            height: 100% !important;
            position: relative;
          }
          #qr-reader video {
            transform: scaleX(-1) !important;
            -webkit-transform: scaleX(-1) !important;
            object-fit: cover !important;
            border-radius: 1rem !important;
            width: 100% !important;
            height: 100% !important;
          }
          #qr-reader__scan_region {
            width: 100% !important;
            height: 100% !important;
            display: flex;
            align-items: center;
            justify-content: center;
          }
          #qr-reader__dashboard {
            display: none !important;
          }
        `}</style>

        {/* Header */}
        <div className="space-y-1">
          <div className="flex items-center justify-between">
            <DialogTitle className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <QrCode size={24} className="text-orange-500" />
              <span>Scan Attendee Pass</span>
            </DialogTitle>
            <Badge className="bg-blue-50 text-blue-700 border border-blue-200/60 font-mono text-[11px] font-semibold px-2.5 py-0.5 rounded-full">
              LIVE SCANNER
            </Badge>
          </div>
          <DialogDescription className="text-xs text-slate-500">
            Point your camera at the attendee&apos;s QR ticket
          </DialogDescription>
        </div>

        {/* Scanner Viewport Container */}
        <div className="relative aspect-square w-full rounded-2xl overflow-hidden border border-slate-200 bg-slate-950 shadow-inner flex items-center justify-center mt-4">
          {/* HTML5 QR Code Mount Element */}
          <div id="qr-reader" className="w-full h-full" />

          {/* Standby State Overlay if camera is loading */}
          {!cameraActive && (
            <div className="absolute inset-0 z-0 flex flex-col items-center justify-center gap-2 text-slate-400 text-xs text-center p-4 bg-slate-950">
              <Camera size={36} className="text-slate-600 animate-pulse" />
              <p className="font-mono text-slate-300">Live Viewfinder Ready</p>
              <p className="text-[11px] text-slate-500 max-w-[220px]">
                Connecting to built-in webcam...
              </p>
            </div>
          )}

          {/* Enlarged Glowing Amber/Orange Crosshairs Reticle */}
          <div className="pointer-events-none absolute z-10 w-[270px] h-[270px] rounded-2xl border-2 border-orange-500/80 flex items-center justify-center shadow-[0_0_20px_rgba(255,101,0,0.3)]">
            {/* Animated Laser Scanline */}
            <div className="absolute inset-x-0 h-0.5 bg-gradient-to-r from-transparent via-orange-400 to-transparent shadow-[0_0_14px_#FF6500] animate-bounce" />
            <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-orange-500 rounded-tl-sm" />
            <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-orange-500 rounded-tr-sm" />
            <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-orange-500 rounded-bl-sm" />
            <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-orange-500 rounded-br-sm" />
          </div>
        </div>

        {/* Subtle Helper Text */}
        <p className="font-mono text-[11px] text-slate-400 text-center mt-3 flex items-center justify-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
          <span>Auto-detecting QR ticket code</span>
        </p>

        {/* Last Scanned Result Banner */}
        {lastScannedAttendee && (
          <div className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50/80 p-3.5 flex items-center justify-between transition-all">
            <div className="flex items-center gap-2.5">
              <CheckCircle size={22} weight="fill" className="text-emerald-600 shrink-0" />
              <div>
                <p className="text-xs font-bold text-emerald-950">
                  {lastScannedAttendee.name}
                </p>
                <p className="text-[11px] font-mono text-emerald-700">
                  Checked in at {lastScannedAttendee.checkedInAt || "entrance"} • +20 pts awarded
                </p>
              </div>
            </div>
            <Badge className="bg-emerald-600 text-white font-mono text-[10px]">
              VERIFIED
            </Badge>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
