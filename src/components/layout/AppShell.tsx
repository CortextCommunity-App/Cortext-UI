"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import type { UserRole } from "@/types/auth";
import { TopNavbar } from "@/components/layout/TopNavbar";
import { Sidebar } from "@/components/sidebar/Sidebar";
import { useAuthStore } from "@/store/useAuthStore";

type AppShellProps = {
  role: UserRole;
  userId?: string;
  userName?: string;
  userImageUrl?: string;
  userTitle?: string;
  children: ReactNode;
};

export function AppShell({
  role,
  userId,
  userName,
  userImageUrl,
  userTitle,
  children,
}: AppShellProps) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const authUser = useAuthStore((s) => s.user);

  const activeUserName = authUser
    ? `${authUser.firstName || ""} ${authUser.lastName || ""}`.trim() ||
      authUser.username ||
      userName
    : userName;

  const rawRole = authUser?.role
    ? authUser.role.toLowerCase().replace("role_", "")
    : role;

  const activeRole: UserRole =
    rawRole === "admin" || rawRole === "instructor" ? rawRole : "student";

  const activeUserId = authUser?.id || userId;

  return (
    <div className="flex h-dvh overflow-hidden bg-[var(--color-page-background)]">
      <button
        type="button"
        aria-label="Close sidebar"
        className={cn(
          "fixed inset-0 z-40 bg-[#082B63]/42 backdrop-blur-[2px] transition-opacity lg:hidden",
          mobileSidebarOpen ? "opacity-100" : "pointer-events-none opacity-0",
        )}
        onClick={() => setMobileSidebarOpen(false)}
      />
      <Sidebar
        role={activeRole}
        userId={activeUserId}
        collapsed={sidebarCollapsed}
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
        onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
      />
      <div
        className={cn(
          "flex h-dvh min-w-0 flex-1 flex-col overflow-hidden transition-all duration-300",
          sidebarCollapsed ? "lg:ml-[88px]" : "lg:ml-[288px]",
        )}
      >
        <TopNavbar
          role={activeRole}
          userId={activeUserId}
          userName={activeUserName}
          userImageUrl={userImageUrl}
          userTitle={userTitle}
          onMenuClick={() => setMobileSidebarOpen(true)}
        />
        <main className="scrollbar-hide flex-1 overflow-y-auto bg-[#F8FAFC] px-4 py-4 sm:px-5 sm:py-5 lg:px-6 animate-in fade-in duration-200">
          {children}
        </main>
      </div>
    </div>
  );
}
