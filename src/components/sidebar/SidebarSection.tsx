import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

type SidebarSectionProps = {
  title: string;
  children: ReactNode;
  collapsed?: boolean;
};

export function SidebarSection({ title, children, collapsed = false }: SidebarSectionProps) {
  return (
    <section className={cn("last:mb-0", collapsed ? "mb-4" : "mb-8")}>
      {collapsed ? null : (
        <h2 className="px-4 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--color-section-title)]">
          {title}
        </h2>
      )}
      <div className={cn("space-y-1.5", collapsed ? "mt-0" : "mt-3")}>{children}</div>
    </section>
  );
}
