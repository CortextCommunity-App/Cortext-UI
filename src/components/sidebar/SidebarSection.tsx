import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

type SidebarSectionProps = {
  title: string;
  children: ReactNode;
  collapsed?: boolean;
};

export function SidebarSection({ title, children, collapsed = false }: SidebarSectionProps) {
  return (
    <section className={cn("last:mb-0", collapsed ? "mb-3" : "mb-6")}>
      {collapsed ? null : (
        <h2 className="px-4 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--color-section-title)] mb-1">
          {title}
        </h2>
      )}
      <div className="space-y-0.5">{children}</div>
    </section>
  );
}
