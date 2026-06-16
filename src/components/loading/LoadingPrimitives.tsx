import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { DotPattern } from "@/components/landing/DotPattern";
import { cn } from "@/lib/utils";

type LoadingFrameProps = {
  children: ReactNode;
  className?: string;
  contentClassName?: string;
};

type LoadingBarProps = ComponentPropsWithoutRef<"div">;

export function LoadingBackdrop({
  children,
  className,
  contentClassName,
}: LoadingFrameProps) {
  return (
    <div
      className={cn(
        "relative isolate overflow-hidden rounded-[32px] border border-[#DCE6F4] bg-[linear-gradient(180deg,#FFFFFF_0%,#F7FAFE_100%)] shadow-[0_24px_60px_rgba(8,43,99,0.08)]",
        className,
      )}
    >
      <div className="pointer-events-none absolute -left-12 top-8 h-36 w-36 rounded-full bg-[#6FA8DC]/18 blur-3xl cortex-float motion-reduce:animate-none" />
      <div className="pointer-events-none absolute -right-10 top-16 h-28 w-28 rounded-full bg-[#F58220]/10 blur-3xl cortex-float cortex-delay-2 motion-reduce:animate-none" />
      <div className="pointer-events-none absolute bottom-8 right-10 h-16 w-28 rounded-[24px] bg-[#EAF2FF]/80 cortex-float cortex-delay-4 motion-reduce:animate-none" />
      <div className="pointer-events-none absolute right-8 top-8 hidden rounded-[28px] border border-white/70 bg-white/45 lg:block lg:h-24 lg:w-28 cortex-float cortex-delay-1 motion-reduce:animate-none" />
      <div className="pointer-events-none absolute left-8 top-8 hidden lg:block cortex-float cortex-delay-3 motion-reduce:animate-none">
        <DotPattern className="opacity-50" />
      </div>
      <div className={cn("relative z-10", contentClassName)}>{children}</div>
    </div>
  );
}

export function LoadingBar({ className, ...props }: LoadingBarProps) {
  return (
    <div
      className={cn(
        "cortex-shimmer rounded-full bg-[linear-gradient(90deg,#E8EFF8_0%,#F7FAFE_45%,#E8EFF8_100%)] bg-[length:200%_100%]",
        className,
      )}
      {...props}
    />
  );
}

export function LoadingPanel({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-[28px] border border-[#E3ECF8] bg-white/95 p-5 shadow-[0_18px_40px_rgba(8,43,99,0.05)]",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function LoadingDotRow({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center justify-center gap-2", className)}>
      <span className="cortex-dot h-2.5 w-2.5 rounded-full bg-[#0B3F8C] motion-reduce:animate-none" />
      <span
        className="cortex-dot h-2.5 w-2.5 rounded-full bg-[#1E73BE] motion-reduce:animate-none"
        style={{ animationDelay: "150ms" }}
      />
      <span
        className="cortex-dot h-2.5 w-2.5 rounded-full bg-[#F58220] motion-reduce:animate-none"
        style={{ animationDelay: "300ms" }}
      />
    </div>
  );
}
