import type { ReactNode } from "react";
import Link from "next/link";
import { DotPattern } from "@/components/landing/DotPattern";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

type StatusPageProps = {
  statusCode?: string;
  title: string;
  description: string;
  icon?: ReactNode;
  primaryActionLabel: string;
  primaryActionHref?: string;
  onPrimaryAction?: () => void;
  secondaryActionLabel?: string;
  secondaryActionHref?: string;
  onSecondaryAction?: () => void;
};

export function StatusPage({
  statusCode,
  title,
  description,
  icon,
  primaryActionLabel,
  primaryActionHref,
  onPrimaryAction,
  secondaryActionLabel,
  secondaryActionHref,
  onSecondaryAction,
}: StatusPageProps) {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#F8FAFC] px-6 py-16">
      <div className="pointer-events-none absolute left-[8%] top-24 h-28 w-28 rounded-full bg-[#6FA8DC]/12 blur-3xl" />
      <div className="pointer-events-none absolute right-[12%] top-20 h-36 w-36 rounded-full bg-[#F58220]/10 blur-3xl" />
      <div className="pointer-events-none absolute bottom-20 left-[18%] h-24 w-24 rounded-3xl bg-[#F6D5B5]/35 blur-2xl" />
      <DotPattern className="absolute left-[6%] top-24 hidden opacity-80 md:grid" />
      <DotPattern className="absolute right-[8%] bottom-20 hidden opacity-70 md:grid" />

      <Card className="relative z-10 w-full max-w-2xl rounded-[32px] border border-[#E9EEF5] bg-white/96 py-0 shadow-[0_24px_80px_rgba(8,43,99,0.08)] backdrop-blur">
        <CardContent className="px-8 py-10 text-center sm:px-12 sm:py-12">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-[#082B63] text-white shadow-sm">
            {icon}
          </div>
          {statusCode ? (
            <p className="mt-6 text-sm font-bold uppercase tracking-[0.28em] text-[#F58220]">
              {statusCode}
            </p>
          ) : null}
          <h1 className="mt-4 text-3xl font-black tracking-[-0.03em] text-[#082B63] md:text-5xl">
            {title}
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-base leading-7 text-[#1F2937]/72 md:text-lg">
            {description}
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            {primaryActionHref ? (
              <Button
                asChild
                className="rounded-xl bg-[#0B3F8C] px-6 py-3 font-semibold !text-white hover:bg-[#082B63] hover:!text-white"
              >
                <Link href={primaryActionHref}>{primaryActionLabel}</Link>
              </Button>
            ) : (
              <Button
                type="button"
                onClick={onPrimaryAction}
                className="rounded-xl bg-[#0B3F8C] px-6 py-3 font-semibold !text-white hover:bg-[#082B63] hover:!text-white"
              >
                {primaryActionLabel}
              </Button>
            )}

            {secondaryActionLabel ? (
              secondaryActionHref ? (
                <Button
                  asChild
                  variant="outline"
                  className="rounded-xl border border-[#E9EEF5] bg-white px-6 py-3 font-semibold text-[#1F2937] hover:bg-[#F8FAFC]"
                >
                  <Link href={secondaryActionHref}>{secondaryActionLabel}</Link>
                </Button>
              ) : (
                <Button
                  type="button"
                  variant="outline"
                  onClick={onSecondaryAction}
                  className="rounded-xl border border-[#E9EEF5] bg-white px-6 py-3 font-semibold text-[#1F2937] hover:bg-[#F8FAFC]"
                >
                  {secondaryActionLabel}
                </Button>
              )
            ) : null}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
