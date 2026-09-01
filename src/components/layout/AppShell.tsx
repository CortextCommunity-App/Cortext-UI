"use client";

import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import type { UserRole } from "@/types/auth";
import { TopNavbar } from "@/components/layout/TopNavbar";
import { Sidebar } from "@/components/sidebar/Sidebar";
import { useAuthStore } from "@/store/useAuthStore";
import { profileService } from "@/services/profile.service";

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

  useEffect(() => {
    // Keep shell identity in sync with the latest profile state from the API.
    profileService
      .getMyProfile()
      .then((profile) => {
        const current = useAuthStore.getState().user;
        const [fName, ...lParts] = (profile.fullName || "").trim().split(/\s+/).filter(Boolean);
        useAuthStore.getState().setUser({
          id: profile.id || current?.id || "",
          firstName: fName || current?.firstName || "",
          lastName: lParts.join(" ") || current?.lastName || "",
          username: profile.username || current?.username || "",
          email: profile.email || current?.email || "",
          role: (profile.role || current?.role || "STUDENT") as
            | "STUDENT"
            | "INSTRUCTOR"
            | "ADMIN",
          avatar: profile.avatarUrl || current?.avatar,
          profileImageUrl: profile.avatarUrl || current?.profileImageUrl,
        });
      })
      .catch(() => {
        // Silently ignore if offline or unauthenticated
      });
  }, []);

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
  const activeUserImageUrl = authUser?.avatar || authUser?.profileImageUrl || userImageUrl;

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
          userImageUrl={activeUserImageUrl}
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
