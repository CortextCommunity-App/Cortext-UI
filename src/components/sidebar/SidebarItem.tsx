"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ComponentType } from "react";
import type { IconProps } from "@phosphor-icons/react";
import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

type SidebarItemProps = {
  icon: ComponentType<IconProps>;
  label: string;
  href: string;
  badge?: string;
  collapsed?: boolean;
};

export function SidebarItem({
  icon: Icon,
  label,
  href,
  badge,
  collapsed = false,
}: SidebarItemProps) {
  const pathname = usePathname();
  const active = pathname === href || pathname.startsWith(`${href}/`);

  const item = (
    <Link
      href={href}
      className={cn(
        "relative flex items-center rounded-2xl py-3 text-sm font-medium transition-all duration-200",
        collapsed ? "justify-center px-0" : "gap-3 px-4",
        active
          ? "bg-[var(--color-light-gray)] text-[var(--color-primary-blue)]"
          : "text-[var(--color-dark-text)] opacity-80 hover:bg-[color:rgb(233_238_245_/_0.72)] hover:opacity-100",
      )}
      aria-current={active ? "page" : undefined}
    >
      <Icon size={22} weight={active ? "fill" : "regular"} />
      {collapsed ? <span className="sr-only">{label}</span> : <span className="flex-1">{label}</span>}
      {badge ? (
        <Badge
          variant={active ? "secondary" : "outline"}
          className={cn(
            "rounded-full border-0 text-xs font-semibold",
            collapsed ? "absolute right-2 top-2 min-w-4 px-1.5 py-0" : "px-2 py-0.5",
            active
              ? "bg-white text-[var(--color-primary-blue)]"
              : "bg-[var(--color-light-gray)] text-[var(--color-section-title)]",
          )}
        >
          {badge}
        </Badge>
      ) : null}
    </Link>
  );

  if (!collapsed) {
    return item;
  }

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>{item}</TooltipTrigger>
        <TooltipContent side="right" align="center">
          {label}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
