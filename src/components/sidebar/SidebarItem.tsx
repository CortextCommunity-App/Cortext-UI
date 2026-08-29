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
  onNavigate?: () => void;
};

export function SidebarItem({
  icon: Icon,
  label,
  href,
  badge,
  collapsed = false,
  onNavigate,
}: SidebarItemProps) {
  const pathname = usePathname();
  const active = pathname === href || pathname.startsWith(`${href}/`);

  const item = (
    <Link
      href={href}
      onClick={onNavigate}
      className={cn(
        "relative flex min-w-0 items-center rounded-2xl py-3 text-sm font-medium transition-all duration-150 ease-in-out active:scale-[0.98]",
        collapsed ? "justify-center px-0" : "gap-3 px-4",
        active
          ? "bg-[var(--color-light-gray)] text-[var(--color-primary-blue)] font-semibold shadow-2xs"
          : "text-[var(--color-dark-text)] opacity-80 hover:bg-[color:rgb(233_238_245_/_0.72)] hover:opacity-100 transition-colors duration-150",
      )}
      aria-current={active ? "page" : undefined}
    >
      <Icon size={22} weight={active ? "fill" : "regular"} />
      {collapsed ? <span className="sr-only">{label}</span> : <span className="min-w-0 flex-1 truncate">{label}</span>}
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
