"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import type { UserRole } from "@/types/auth";
import { TopNavbar } from "@/components/layout/TopNavbar";
import { Sidebar } from "@/components/sidebar/Sidebar";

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

  return (
    <div className="flex h-screen overflow-hidden bg-[var(--color-page-background)]">
      <Sidebar
        role={role}
        userId={userId}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
      />
      <div
        className={cn(
          "flex h-screen flex-1 flex-col overflow-hidden transition-all duration-300",
          sidebarCollapsed ? "ml-[88px]" : "ml-[288px]",
        )}
      >
        <TopNavbar
          role={role}
          userId={userId}
          userName={userName}
          userImageUrl={userImageUrl}
          userTitle={userTitle}
        />
        <main className="scrollbar-hide flex-1 overflow-y-auto bg-[#F8FAFC] p-5">
          {children}
        </main>
      </div>
    </div>
  );
}
