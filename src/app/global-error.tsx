"use client";

import { Bug } from "@phosphor-icons/react";
import { StatusPage } from "@/components/shared/StatusPage";

export default function GlobalError() {
  return (
    <html lang="en">
      <body className="min-h-screen bg-white antialiased">
        <StatusPage
          icon={<Bug size={28} weight="fill" />}
          title="Application Error"
          description="Cortex Community ran into an unexpected problem."
          primaryActionLabel="Reload Page"
          onPrimaryAction={() => window.location.reload()}
        />
      </body>
    </html>
  );
}
