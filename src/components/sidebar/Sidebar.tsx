"use client";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  Info,
  CaretLeft,
  CaretRight,
  SignOut,
  X,
} from "@phosphor-icons/react";
import { sileo } from "sileo";
import { cn } from "@/lib/utils";
import { getNavigationByRole } from "@/config/navigation";
import type { UserRole } from "@/types/auth";
import { authService } from "@/services/auth.service";
import { messageService } from "@/services/message.service";
import { useTranslation } from "@/providers/TranslationProvider";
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
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
  onToggleCollapse: () => void;
};

export function Sidebar({
  role,
  userId,
  collapsed,
  mobileOpen = false,
  onCloseMobile,
  onToggleCollapse,
}: SidebarProps) {
  const router = useRouter();
  const [logoutOpen, setLogoutOpen] = useState(false);
  const [totalUnread, setTotalUnread] = useState(0);
  const hasHydrated = true;

  useEffect(() => {
    let active = true;
    if (!userId) return;
    void messageService.getConversations().then((conversations) => {
      if (active) setTotalUnread(conversations.reduce((sum, conversation) => sum + (conversation.unreadCount ?? 0), 0));
    }).catch(() => { if (active) setTotalUnread(0); });
    return () => { active = false; };
  }, [userId]);

  useEffect(() => {
    if (!mobileOpen) {
      return;
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onCloseMobile?.();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileOpen, onCloseMobile]);

  const { dict } = useTranslation();
  const effectiveCollapsed = collapsed && !mobileOpen;

  const getSectionTitle = (title: string) => {
    switch (title.toLowerCase()) {
      case "general":
        return dict.nav.general;
      case "learning":
        return dict.nav.learning;
      case "admin":
        return dict.nav.admin_tools;
      default:
        return title;
    }
  };

  const getItemLabel = (href: string, fallback: string) => {
    switch (href) {
      case "/questions":
        return dict.nav.questions;
      case "/messages":
        return dict.nav.messages;
      case "/leaderboard":
        return dict.nav.leaderboard;
      case "/events":
        return dict.nav.events;
      case "/admin":
        return dict.nav.dashboard;
      case "/admin/users":
        return dict.nav.user_management;
      default:
        return fallback;
    }
  };

  const menuSections = useMemo(
    () =>
      getNavigationByRole(role).map((section) => ({
        ...section,
        title: getSectionTitle(section.title),
        items: section.items.map((item) => {
          const translatedLabel = getItemLabel(item.href, item.label);
          if (item.href !== "/messages") {
            return {
              ...item,
              label: translatedLabel,
            };
          }

          return {
            ...item,
            label: translatedLabel,
            badge:
              hasHydrated && totalUnread > 0
                ? String(totalUnread)
                : hasHydrated
                  ? undefined
                  : item.badge,
          };
        }),
      })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [dict, hasHydrated, role, totalUnread],
  );

  async function handleLogout() {
    try {
      await authService.logout();

      if (typeof window !== "undefined") {
        localStorage.removeItem("cortex_messages_store");
        localStorage.removeItem("cortex_questions_store");
        localStorage.removeItem("cortex_events_store");
        localStorage.removeItem("cortex_notifications_store");
        localStorage.removeItem("cortex_reputation_store");
      }

      if (typeof document !== "undefined") {
        document.cookie = "cortex_auth=; path=/; max-age=0";
        document.cookie = "cortex_access_token=; path=/; max-age=0";
      }

      await signOut({ redirect: false, callbackUrl: "/login" });

      sileo.success({
        title: "Signed out",
        description: "You’ve been logged out safely.",
      });

      setLogoutOpen(false);
      router.push("/login");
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
      role={mobileOpen ? "dialog" : undefined}
      aria-modal={mobileOpen ? true : undefined}
      aria-label="Primary navigation"
      className={cn(
        "fixed left-0 top-0 z-50 flex h-dvh w-[288px] max-w-[calc(100vw-2rem)] flex-col border-r border-[var(--color-light-gray)] bg-white shadow-2xl transition-all duration-300 lg:z-40 lg:max-w-none lg:shadow-none",
        mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0",
        effectiveCollapsed ? "lg:w-[88px]" : "lg:w-[288px]",
      )}
    >
      <Button
        type="button"
        variant="outline"
        size="icon"
        aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        onClick={onToggleCollapse}
        className="absolute -right-5 top-10 z-50 hidden rounded-full border-[var(--color-light-gray)] bg-white text-[var(--color-primary-blue)] shadow-sm hover:bg-[var(--color-light-gray)] hover:text-[var(--color-primary-blue)] lg:inline-flex"
      >
        {collapsed ? <CaretRight size={18} weight="bold" /> : <CaretLeft size={18} weight="bold" />}
      </Button>

      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label="Close sidebar"
        onClick={onCloseMobile}
        className="absolute right-4 top-4 z-50 h-10 w-10 rounded-full text-[#082B63] hover:bg-[#E9EEF5]/70 lg:hidden"
      >
        <X size={20} />
      </Button>

      <div className={cn("shrink-0", effectiveCollapsed ? "lg:px-4 lg:py-6 px-6 py-5" : "px-6 py-5")}>
        <div className={cn("flex items-center", effectiveCollapsed ? "lg:justify-center justify-start" : "justify-start")}>
          <CortexLogo
            size="md"
            variant={effectiveCollapsed ? "icon" : "full"}
            className={cn(effectiveCollapsed && "lg:mx-auto")}
          />
        </div>
      </div>
      {!effectiveCollapsed && (
        <div className="mx-6 border-b border-slate-200/80 mb-2" />
      )}

      <ScrollArea className={cn("flex-1 pb-6", effectiveCollapsed ? "lg:px-2 px-2" : "px-0")}>
        <nav className="space-y-0">
          {menuSections.map((section) => (
            <SidebarSection key={section.title} title={section.title} collapsed={effectiveCollapsed}>
              {section.items.map((item) => (
                <SidebarItem
                  key={item.href}
                  icon={item.icon}
                  label={item.label}
                  href={item.href}
                  badge={item.badge}
                  subItems={item.children}
                  collapsed={effectiveCollapsed}
                  onNavigate={onCloseMobile}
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
                      effectiveCollapsed ? "lg:justify-center lg:px-0 items-center justify-start gap-3 px-4" : "items-center justify-start gap-3 px-4",
                    )}
                  >
                    <SignOut size={20} />
                    {effectiveCollapsed ? <span className="lg:sr-only">{dict.common.logout}</span> : <span>{dict.common.logout}</span>}
                  </Button>
                </AlertDialogTrigger>
              </TooltipTrigger>
              {effectiveCollapsed ? (
                <TooltipContent side="right" align="center">
                  {dict.common.logout}
                </TooltipContent>
              ) : null}
            </Tooltip>

            <AlertDialogContent>
              <AlertDialogHeader>
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-[rgb(245_130_32_/_0.10)] text-[#F58220]">
                  <Info size={22} weight="fill" />
                </div>
                <AlertDialogTitle>{dict.auth.logout_confirm_title}</AlertDialogTitle>
                <AlertDialogDescription>
                  {dict.auth.logout_confirm_desc}
                </AlertDialogDescription>
              </AlertDialogHeader>

              <AlertDialogFooter>
                <AlertDialogCancel>{dict.auth.cancel}</AlertDialogCancel>
                <AlertDialogAction asChild>
                  <Button
                    type="button"
                    onClick={() => void handleLogout()}
                    className="rounded-xl bg-[#0B3F8C] text-white hover:bg-[#082B63]"
                  >
                    {dict.auth.log_out}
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
