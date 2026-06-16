"use client";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { signOut } from "next-auth/react";
import {
  Info,
  CaretLeft,
  CaretRight,
  SignOut,
} from "@phosphor-icons/react";
import { sileo } from "sileo";
import { cn } from "@/lib/utils";
import { getNavigationByRole } from "@/config/navigation";
import type { UserRole } from "@/types/auth";
import { useMessageStore } from "@/store/use-message-store";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { SidebarItem } from "./SidebarItem";
import { SidebarSection } from "./SidebarSection";
import { CortexLogo } from "@/components/shared/CortexLogo";

type SidebarProps = {
  role: UserRole;
  userId?: string;
  collapsed: boolean;
  onToggleCollapse: () => void;
};

export function Sidebar({ role, userId, collapsed, onToggleCollapse }: SidebarProps) {
  const router = useRouter();
  const [logoutOpen, setLogoutOpen] = useState(false);
  const hasHydrated = useMessageStore((state) => state.hasHydrated);
  const getTotalUnreadCount = useMessageStore((state) => state.getTotalUnreadCount);

  useEffect(() => {
    useMessageStore.persist.rehydrate();
  }, []);

  const totalUnread = userId ? getTotalUnreadCount(userId) : 0;
  const menuSections = useMemo(
    () =>
      getNavigationByRole(role).map((section) => ({
        ...section,
        items: section.items.map((item) => {
          if (item.href !== "/messages") {
            return item;
          }

          return {
            ...item,
            badge:
              hasHydrated && totalUnread > 0
                ? String(totalUnread)
                : hasHydrated
                  ? undefined
                  : item.badge,
          };
        }),
      })),
    [hasHydrated, role, totalUnread],
  );

  async function handleLogout() {
    try {
      if (typeof document !== "undefined") {
        document.cookie = "cortex_auth=; path=/; max-age=0";
      }

      await signOut({ redirect: false, callbackUrl: "/" });

      sileo.success({
        title: "Signed out",
        description: "You’ve been logged out safely.",
      });

      setLogoutOpen(false);
      router.replace("/");
      router.refresh();
    } catch (error) {
      console.error("Logout failed:", error);
      sileo.error({
        title: "Logout failed",
        description: "Please try again.",
      });
    }
  }

  return (
    <aside
      className={cn(
        "fixed left-0 top-0 z-40 flex h-screen flex-col border-r border-[var(--color-light-gray)] bg-white transition-all duration-300",
        collapsed ? "w-[88px]" : "w-[288px]",
      )}
    >
      <Button
        type="button"
        variant="outline"
        size="icon"
        aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        onClick={onToggleCollapse}
        className="absolute -right-5 top-10 z-50 rounded-full border-[var(--color-light-gray)] bg-white text-[var(--color-primary-blue)] shadow-sm hover:bg-[var(--color-light-gray)] hover:text-[var(--color-primary-blue)]"
      >
        {collapsed ? <CaretRight size={18} weight="bold" /> : <CaretLeft size={18} weight="bold" />}
      </Button>

      <div className={cn("shrink-0", collapsed ? "px-4 py-6" : "px-6 py-5")}>
        <div className={cn("flex", collapsed ? "justify-center" : "justify-start")}>
          <CortexLogo
            size="md"
            variant={collapsed ? "icon" : "full"}
            className={cn(collapsed ? "mx-auto" : "max-w-[117px]")}
          />
        </div>
      </div>

      <ScrollArea className={cn("flex-1 pb-6", collapsed ? "px-3" : "px-4")}>
        <nav className="space-y-0">
          {menuSections.map((section) => (
            <SidebarSection key={section.title} title={section.title} collapsed={collapsed}>
              {section.items.map((item) => (
                <SidebarItem
                  key={item.href}
                  icon={item.icon}
                  label={item.label}
                  href={item.href}
                  badge={item.badge}
                  collapsed={collapsed}
                />
              ))}
            </SidebarSection>
          ))}
        </nav>
      </ScrollArea>

      <div className="mt-auto shrink-0 border-t border-[#E9EEF5] p-4">
        <TooltipProvider>
          <AlertDialog open={logoutOpen} onOpenChange={setLogoutOpen}>
            <Tooltip>
              <TooltipTrigger asChild>
                <AlertDialogTrigger asChild>
                  <Button
                    type="button"
                    variant="ghost"
                    className={cn(
                      "flex h-auto w-full rounded-xl py-3 text-sm font-semibold text-[#F58220] transition hover:bg-[#F58220]/10 hover:text-[#F58220]",
                      collapsed ? "justify-center px-0" : "items-center justify-start gap-3 px-4",
                    )}
                  >
                    <SignOut size={20} />
                    {collapsed ? <span className="sr-only">Logout</span> : <span>Logout</span>}
                  </Button>
                </AlertDialogTrigger>
              </TooltipTrigger>
              {collapsed ? (
                <TooltipContent side="right" align="center">
                  Logout
                </TooltipContent>
              ) : null}
            </Tooltip>

            <AlertDialogContent>
              <AlertDialogHeader>
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-[rgb(245_130_32_/_0.10)] text-[#F58220]">
                  <Info size={22} weight="fill" />
                </div>
                <AlertDialogTitle>Log out of Cortex Community?</AlertDialogTitle>
                <AlertDialogDescription>
                  You&apos;ll need to sign in again to continue asking questions and joining discussions.
                </AlertDialogDescription>
              </AlertDialogHeader>

              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction asChild>
                  <Button
                    type="button"
                    onClick={() => void handleLogout()}
                    className="rounded-xl bg-[#0B3F8C] text-white hover:bg-[#082B63]"
                  >
                    Log out
                  </Button>
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </TooltipProvider>
      </div>
    </aside>
  );
}
