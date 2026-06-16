"use client";

import { WarningCircle } from "@phosphor-icons/react";
import { StatusPage } from "@/components/shared/StatusPage";

export default function Error({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <StatusPage
      icon={<WarningCircle size={28} weight="fill" />}
      title="Something went wrong"
      description="We couldn't load this page. Please try again."
      primaryActionLabel="Try Again"
      onPrimaryAction={reset}
      secondaryActionLabel="Go Home"
      secondaryActionHref="/"
    />
  );
}
