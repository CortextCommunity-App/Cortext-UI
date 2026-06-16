import type { ReactNode } from "react";

type ProfileInfoCardProps = {
  label: string;
  value: string;
  icon?: ReactNode;
};

export function ProfileInfoCard({
  label,
  value,
  icon,
}: ProfileInfoCardProps) {
  return (
    <div className="rounded-2xl border border-[#E9EEF5] bg-[#F8FAFC] px-4 py-4">
      <div className="flex items-start gap-3">
        {icon ? (
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#0B3F8C] shadow-sm">
            {icon}
          </div>
        ) : null}
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#0B3F8C]/60">
            {label}
          </p>
          <p className="mt-1 text-sm font-semibold leading-6 text-[#082B63]">
            {value}
          </p>
        </div>
      </div>
    </div>
  );
}
