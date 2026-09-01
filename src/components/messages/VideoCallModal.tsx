"use client";

import { ExternalLink, Maximize2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";

type VideoCallModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  roomUrl: string | null;
  displayName: string;
};

export function VideoCallModal({ open, onOpenChange, roomUrl, displayName }: VideoCallModalProps) {
  if (!roomUrl) return null;
  const resolvedDisplayName = displayName.trim() || "Cortex Member";
  const src = `${roomUrl}#userInfo.displayName=${encodeURIComponent(resolvedDisplayName)}&config.prejoinPageEnabled=false&config.preferH264=true&config.disableDeepLinking=true`;
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-6xl w-[96vw] p-3 sm:p-4 bg-neutral-950 border-neutral-800">
        <DialogTitle className="sr-only">Cortex Video and Voice Room</DialogTitle>
        <div className="flex items-center justify-between gap-3 px-1 pb-3 text-white">
          <div><p className="font-semibold text-sm">Cortex Video & Voice Room</p><p className="text-xs text-neutral-400">Camera, microphone, screen sharing, and chat are available.</p><p className="mt-1 text-[11px] text-neutral-500">Tip: Click ⚙ Settings inside the meeting room to choose “Integrated Camera” if your phone is connected.</p></div>
          <div className="flex gap-1">
            <Button variant="ghost" size="icon" className="text-white hover:bg-neutral-800" onClick={() => window.open(roomUrl, "_blank", "noopener,noreferrer")} title="Open in a separate tab"><ExternalLink size={17} /></Button>
            <Button variant="ghost" size="icon" className="text-white hover:bg-neutral-800" onClick={() => document.documentElement.requestFullscreen?.()} title="Maximize"><Maximize2 size={17} /></Button>
            <Button variant="ghost" size="icon" className="text-white hover:bg-neutral-800" onClick={() => onOpenChange(false)} title="Close"><X size={18} /></Button>
          </div>
        </div>
        <iframe
          src={src}
          allow="camera *; microphone *; display-capture *; autoplay *; clipboard-write *; fullscreen *"
          allowFullScreen
          className="w-full h-[70dvh] min-h-[420px] rounded-xl border-0 shadow-2xl bg-neutral-900"
          title="Cortex video meeting"
        />
      </DialogContent>
    </Dialog>
  );
}
