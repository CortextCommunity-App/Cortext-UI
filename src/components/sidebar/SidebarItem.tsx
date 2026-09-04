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

export type SidebarSubItem = {
  label: string;
  href: string;
  badge?: string;
};

type SidebarItemProps = {
  icon: ComponentType<any>;
  label: string;
  href: string;
  badge?: string;
  collapsed?: boolean;
  subItems?: SidebarSubItem[];
  onNavigate?: () => void;
};

export function SidebarItem({
  icon: Icon,
  label,
  href,
  badge,
  collapsed = false,
  subItems,
  onNavigate,
}: SidebarItemProps) {
  const pathname = usePathname();
  const isDirectActive = pathname === href || pathname.startsWith(`${href}/`);
  const isChildActive = subItems?.some(
    (child) => pathname === child.href || pathname.startsWith(`${child.href}/`)
  );
  const active = isDirectActive || isChildActive;

  const item = (
    <Link
      href={href}
      onClick={onNavigate}
      className={cn(
        "relative flex min-w-0 items-center py-2.5 text-sm transition-colors rounded-none border-l-[3px]",
        collapsed ? "justify-center px-0" : "gap-3 px-4",
        active
          ? "border-blue-600 bg-blue-50/70 text-blue-700 font-semibold"
          : "border-transparent text-slate-600 hover:bg-slate-50 hover:text-slate-900"
      )}
      aria-current={active ? "page" : undefined}
    >
      <Icon
        size={20}
        weight={active ? "bold" : "regular"}
        className={cn(
          "shrink-0 transition-colors",
          active ? "text-blue-600" : "text-slate-500 group-hover:text-slate-900"
        )}
      />
      {collapsed ? (
        <span className="sr-only">{label}</span>
      ) : (
        <span className="min-w-0 flex-1 truncate">{label}</span>
      )}
      {badge && !collapsed && (
        <Badge
          variant={active ? "secondary" : "outline"}
          className={cn(
            "rounded-sm border-0 text-xs font-semibold px-2 py-0.5",
            active
              ? "bg-blue-600 text-white shadow-2xs"
              : "bg-slate-100 text-slate-600"
          )}
        >
          {badge}
        </Badge>
      )}
    </Link>
  );

  return (
    <div className="space-y-0">
      {collapsed ? (
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>{item}</TooltipTrigger>
            <TooltipContent side="right" align="center">
              {label}
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      ) : (
        item
      )}

      {/* Sub-navigation links: simple text color, NO vertical bar | */}
      {!collapsed && subItems && subItems.length > 0 && (
        <div className="space-y-0.5 py-0.5">
          {subItems.map((sub, index) => {
            const childActive = pathname === sub.href;
            return (
              <Link
                key={`${sub.href}-${sub.label}-${index}`}
                href={sub.href}
                onClick={onNavigate}
                className={cn(
                  "block pl-9 pr-4 py-1.5 text-[13px] transition-colors rounded-none",
                  childActive
                    ? "text-blue-600 font-semibold"
                    : "text-slate-500 hover:text-slate-900"
                )}
              >
                {sub.label}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
