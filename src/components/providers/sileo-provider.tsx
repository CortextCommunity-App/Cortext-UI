"use client";

import { Toaster } from "sileo";

export function SileoProvider() {
  return (
    <Toaster
      position="top-right"
      offset={{ top: 72, right: 24 }}
      theme="light"
      options={{
        fill: "#FFFFFF",
        roundness: 18,
        styles: {
          title: "font-semibold text-[#082B63]",
          description: "text-[#6B7280]",
          badge: "rounded-full bg-[#EAF2FF] text-[#0B3F8C]",
          button: "rounded-full bg-[#0B3F8C] text-white hover:bg-[#082B63]",
        },
      }}
    />
  );
}
