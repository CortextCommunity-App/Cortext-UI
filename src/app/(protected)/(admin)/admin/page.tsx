"use client";

import { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { JetBrains_Mono } from "next/font/google";
import { adminService, type AdminStats, type AdminUserItem, type AdminUserPage, type AuditLogItem } from "@/services/admin.service";
import {
  Search,
  MoreHorizontal,
  Shield,
  Ban,
  Trash2,
  Unlock,
  Users,
  GraduationCap,
  ShieldCheck,
  UserX,
  Filter,
  User as UserIcon,
  ChevronLeft,
  ChevronRight,
  Calendar,
  MessageSquare,
  MessageCircle,
} from "lucide-react";
import { sileo } from "sileo";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { cn } from "@/lib/utils";

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

// ── Types & Mock Data ──────────────────────────────────────────────

interface UserItem {
  id: string;
  fullName: string;
  username: string;
  email: string;
  role: "student" | "instructor" | "admin";
  status: "Active" | "Suspended";
  joinedDate: string;
  avatarUrl?: string | null;
}

interface ActivityItem {
  id: string;
  description: string;
  type: string;
  badgeStyle: string;
  time: string;
  targetUrl: string;
}

// ── Main Page Component ────────────────────────────────────────────

export default function AdminDashboardPage() {
  // Tab state
  const [activeTab, setActiveTab] = useState<"users" | "activity">("users");

  // User management state
  const [users, setUsers] = useState<UserItem[]>([]);
  const [liveStats, setLiveStats] = useState<AdminStats | null>(null);
  const [totalUserCount, setTotalUserCount] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  // Dialog states
  const [userToEdit, setUserToEdit] = useState<UserItem | null>(null);
  const [newRole, setNewRole] = useState<"student" | "instructor" | "admin">("student");
  const [userToSuspend, setUserToSuspend] = useState<UserItem | null>(null);
  const [userToDelete, setUserToDelete] = useState<UserItem | null>(null);
  const [updatingUserId, setUpdatingUserId] = useState<string | null>(null);

  // Fetch live stats, filtered users, and audit activity from Spring Boot.
  useEffect(() => {
    let isCurrent = true;
    async function loadAdminData() {
      try {
        const [statsRes, usersRes, auditRes] = await Promise.allSettled([
          adminService.getAdminStats(),
          adminService.getUsers({
            page: currentPage - 1,
            size: itemsPerPage,
            role: roleFilter === "all" ? undefined : roleFilter.toUpperCase(),
            search: searchQuery.trim() || undefined,
          }),
          adminService.getAuditLogs({ page: 0, size: 20 }),
        ]);

        if (statsRes.status === "fulfilled" && statsRes.value && isCurrent) {
          setLiveStats(statsRes.value);
        }

        if (usersRes.status === "fulfilled" && usersRes.value && isCurrent) {
          const raw = usersRes.value as any;
          const userList: any[] = Array.isArray(raw)
            ? raw
            : Array.isArray(raw?.content)
            ? raw.content
            : Array.isArray(raw?.data)
            ? raw.data
            : [];

          const normalized: UserItem[] = userList.map((u: any) => ({
              id: String(u.id),
              fullName: u.fullName || u.name || `${u.firstName || ""} ${u.lastName || ""}`.trim() || u.username || "User",
              username: u.username || u.name || "user",
              email: u.email || "",
              role: String(u.role || u.roleName || "student").toLowerCase().includes("instructor")
                ? "instructor"
                : String(u.role || u.roleName || "student").toLowerCase().includes("admin")
                ? "admin"
                : "student",
              status: u.active || u.status === "ACTIVE" || u.accountStatus === "ACTIVE" ? "Active" : "Suspended",
              joinedDate: u.createdAt ? new Date(u.createdAt).toISOString().split("T")[0] : (u.joinedDate || new Date().toISOString().split("T")[0]),
              avatarUrl: u.avatarUrl || u.avatar_url || u.profileImage || u.profile_image || u.avatar || null,
          }));
          setUsers(normalized);
          setTotalUserCount(raw?.totalElements ?? normalized.length);
          setTotalPages(Math.max(1, raw?.totalPages ?? 1));
        }

        if (auditRes.status === "fulfilled" && isCurrent) {
          const raw = auditRes.value as any;
          const list: any[] = Array.isArray(raw)
            ? raw
            : Array.isArray(raw?.content)
            ? raw.content
            : Array.isArray(raw?.data)
            ? raw.data
            : [];

          setActivities(list.map((item: any) => ({
            id: String(item.id || Math.random()),
            description: item.details || item.action || "Platform activity event",
            type: item.targetType || item.action || "System",
            badgeStyle: String(item.targetType || item.action || "").toUpperCase().includes("SECURITY")
              ? "bg-rose-50 text-rose-700 border-rose-200"
              : String(item.targetType || item.action || "").toUpperCase().includes("EVENT")
              ? "bg-blue-50 text-blue-700 border-blue-200"
              : "bg-slate-50 text-slate-700 border-slate-200",
            time: item.timestamp ? new Date(item.timestamp).toLocaleString() : new Date().toLocaleString(),
            targetUrl: "/admin",
          })));
        }
      } catch (err) {
        console.warn("Spring Boot Admin API notice:", err);
      }
    }
    loadAdminData();
    return () => {
      isCurrent = false;
    };
  }, [currentPage, roleFilter, searchQuery]);

  // Stats
  const stats = useMemo(() => {
    if (liveStats) {
      return {
        total: liveStats.totalUsers,
        students: liveStats.totalStudents || users.filter((u) => u.role === "student").length,
        instructors: liveStats.totalInstructors || users.filter((u) => u.role === "instructor").length,
        active: (liveStats.totalUsers - (liveStats.bannedUsers || 0)) || users.filter((u) => u.status === "Active").length,
      };
    }
    const total = users.length;
    const students = users.filter((u) => u.role === "student").length;
    const instructors = users.filter((u) => u.role === "instructor").length;
    const active = users.filter((u) => u.status === "Active").length;
    return { total, students, instructors, active };
  }, [liveStats, users]);

  // Search & filter handlers
  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setCurrentPage(1);
  };

  const handleRoleFilterChange = (role: string) => {
    setRoleFilter(role);
    setCurrentPage(1);
  };

  // Filtered & paginated users
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const paginatedUsers = users;

  // Action handlers
  const handleEditRoleClick = (user: UserItem) => {
    setUserToEdit(user);
    setNewRole(user.role);
  };

  const handleSaveRole = async () => {
    if (!userToEdit || updatingUserId) return;
    const targetId = userToEdit.id;
    const targetName = userToEdit.fullName;
    const previousRole = userToEdit.role;
    const updatedRole = newRole;

    setUserToEdit(null);
    setUpdatingUserId(targetId);

    setUsers((prev) =>
      prev.map((u) => (u.id === targetId ? { ...u, role: updatedRole } : u))
    );

    if (typeof document !== "undefined") {
      document.body.style.pointerEvents = "";
    }

    try {
      await adminService.updateUserRole(targetId, updatedRole.toUpperCase());
      sileo.success({
        title: "Role Updated",
        description: `Successfully updated ${targetName}'s role to ${updatedRole.toUpperCase()}.`,
      });
    } catch (err: any) {
      console.error("Failed to update user role:", err);
      setUsers((prev) =>
        prev.map((u) => (u.id === targetId ? { ...u, role: previousRole } : u))
      );
      sileo.error({
        title: "Update Failed",
        description: err?.message || "Failed to update user role.",
      });
    } finally {
      setUpdatingUserId(null);
      if (typeof document !== "undefined") {
        document.body.style.pointerEvents = "";
      }
    }
  };

  const handleSuspendClick = (user: UserItem) => {
    setUserToSuspend(user);
  };

  const handleConfirmSuspendToggle = async () => {
    if (!userToSuspend || updatingUserId) return;
    const targetId = userToSuspend.id;
    const targetName = userToSuspend.fullName;
    const isSuspending = userToSuspend.status === "Active";
    const nextStatus = isSuspending ? "Suspended" : "Active";
    const nextBackendStatus = isSuspending ? "SUSPENDED" : "ACTIVE";

    // Close dialog immediately to release pointer events and DOM overlay
    setUserToSuspend(null);
    setUpdatingUserId(targetId);

    // Optimistically update UI state
    setUsers((prev) =>
      prev.map((u) => (u.id === targetId ? { ...u, status: nextStatus } : u))
    );

    if (typeof document !== "undefined") {
      document.body.style.pointerEvents = "";
    }

    try {
      await adminService.updateUserStatus(targetId, nextBackendStatus);
      if (isSuspending) {
        sileo.success({
          title: "Account Suspended",
          description: `Access has been suspended for ${targetName}.`,
        });
      } else {
        sileo.success({
          title: "Account Restored",
          description: `Access has been restored for ${targetName}.`,
        });
      }
    } catch (err: any) {
      console.error("Failed to update user status:", err);
      setUsers((prev) =>
        prev.map((u) => (u.id === targetId ? { ...u, status: isSuspending ? "Active" : "Suspended" } : u))
      );
      sileo.error({
        title: "Status Update Failed",
        description: err?.message || "Failed to update user status.",
      });
    } finally {
      setUpdatingUserId(null);
      if (typeof document !== "undefined") {
        document.body.style.pointerEvents = "";
      }
    }
  };

  const handleDeleteClick = (user: UserItem) => {
    setUserToDelete(user);
  };

  const handleDeleteConfirm = async () => {
    if (!userToDelete || updatingUserId) return;
    const targetId = userToDelete.id;
    const targetName = userToDelete.fullName;

    setUserToDelete(null);
    setUpdatingUserId(targetId);

    setUsers((prev) => prev.filter((u) => u.id !== targetId));

    if (typeof document !== "undefined") {
      document.body.style.pointerEvents = "";
    }

    try {
      await adminService.deleteUser(targetId);
      sileo.success({
        title: "User Account Deleted",
        description: `Successfully deleted account for ${targetName}.`,
      });
    } catch (err: any) {
      console.error("Failed to delete user:", err);
      sileo.error({
        title: "Deletion Failed",
        description: err?.message || "Failed to delete user account.",
      });
    } finally {
      setUpdatingUserId(null);
      if (typeof document !== "undefined") {
        document.body.style.pointerEvents = "";
      }
    }
  };

  const getRoleBadge = (role: string) => {
    switch (role) {
      case "student":
        return (
          <span className={cn("inline-flex items-center gap-1 font-mono text-[11px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200/60 px-2.5 py-0.5 rounded-md", jetbrainsMono.className)}>
            <GraduationCap className="h-3 w-3 text-indigo-600" />
            student
          </span>
        );
      case "instructor":
        return (
          <span className={cn("inline-flex items-center gap-1 font-mono text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200/60 px-2.5 py-0.5 rounded-md", jetbrainsMono.className)}>
            <ShieldCheck className="h-3 w-3 text-amber-600" />
            instructor
          </span>
        );
      case "admin":
        return (
          <span className={cn("inline-flex items-center gap-1 font-mono text-[11px] font-semibold bg-purple-50 text-purple-700 border border-purple-200/60 px-2.5 py-0.5 rounded-md", jetbrainsMono.className)}>
            <Shield className="h-3 w-3 text-purple-600" />
            admin
          </span>
        );
      default:
        return <Badge variant="outline" className="font-mono text-xs">{role}</Badge>;
    }
  };

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((part) => part[0])
      .slice(0, 2)
      .join("")
      .toUpperCase();
  };

  return (
    <div className="relative w-full max-w-none space-y-6">
      {/* ── Frosted KPI Cards ─────────────────────────────────── */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-6">
        {/* Total Users */}
        <div className="relative overflow-hidden bg-white/90 backdrop-blur-xl border border-white/80 rounded-2xl p-5 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_12px_36px_rgb(0,0,0,0.07)] hover:-translate-y-0.5 transition-all duration-300">
          <div className="pointer-events-none absolute top-2 right-2 h-12 w-12 bg-[radial-gradient(#cbd5e1_1.5px,transparent_1.5px)] [background-size:6px_6px] opacity-40" />
          <div className="relative z-10">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-xs text-slate-500 tracking-wide uppercase">Total Users</span>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-100 bg-white shadow-[0_2px_8px_rgba(0,0,0,0.06)]">
                <Users className="h-[18px] w-[18px] text-blue-600" />
              </div>
            </div>
            <div className={cn("text-3xl font-extrabold text-slate-900 mt-2", jetbrainsMono.className)}>
              {(liveStats?.totalUsers ?? 0).toLocaleString()}
            </div>
            <div className="mt-2.5">
              <span className="inline-flex items-center rounded-full border border-blue-100/60 bg-blue-50/80 px-2.5 py-0.5 text-xs font-medium text-blue-700">
                +12% monthly
              </span>
            </div>
          </div>
        </div>

        {/* Active Events */}
        <div className="relative overflow-hidden bg-white/90 backdrop-blur-xl border border-white/80 rounded-2xl p-5 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_12px_36px_rgb(0,0,0,0.07)] hover:-translate-y-0.5 transition-all duration-300">
          <div className="pointer-events-none absolute top-2 right-2 h-12 w-12 bg-[radial-gradient(#cbd5e1_1.5px,transparent_1.5px)] [background-size:6px_6px] opacity-40" />
          <div className="relative z-10">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-xs text-slate-500 tracking-wide uppercase">Active Events</span>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-100 bg-white shadow-[0_2px_8px_rgba(0,0,0,0.06)]">
                <Calendar className="h-[18px] w-[18px] text-orange-500" />
              </div>
            </div>
            <div className={cn("text-3xl font-extrabold text-slate-900 mt-2", jetbrainsMono.className)}>
              {(liveStats?.activeEvents ?? 0).toLocaleString()}
            </div>
            <div className="mt-2.5">
              <span className="inline-flex items-center rounded-full border border-orange-100/60 bg-orange-50/80 px-2.5 py-0.5 text-xs font-medium text-orange-700">
                50% total ratio
              </span>
            </div>
          </div>
        </div>

        {/* Total Questions */}
        <div className="relative overflow-hidden bg-white/90 backdrop-blur-xl border border-white/80 rounded-2xl p-5 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_12px_36px_rgb(0,0,0,0.07)] hover:-translate-y-0.5 transition-all duration-300">
          <div className="pointer-events-none absolute top-2 right-2 h-12 w-12 bg-[radial-gradient(#cbd5e1_1.5px,transparent_1.5px)] [background-size:6px_6px] opacity-40" />
          <div className="relative z-10">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-xs text-slate-500 tracking-wide uppercase">Total Questions</span>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-100 bg-white shadow-[0_2px_8px_rgba(0,0,0,0.06)]">
                <MessageSquare className="h-[18px] w-[18px] text-emerald-500" />
              </div>
            </div>
            <div className={cn("text-3xl font-extrabold text-slate-900 mt-2", jetbrainsMono.className)}>
              {(liveStats?.totalQuestions ?? 0).toLocaleString()}
            </div>
            <div className="mt-2.5">
              <span className="inline-flex items-center rounded-full border border-emerald-100/60 bg-emerald-50/80 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
                100% verified
              </span>
            </div>
          </div>
        </div>

        {/* Active Conversations */}
        <div className="relative overflow-hidden bg-white/90 backdrop-blur-xl border border-white/80 rounded-2xl p-5 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_12px_36px_rgb(0,0,0,0.07)] hover:-translate-y-0.5 transition-all duration-300">
          <div className="pointer-events-none absolute top-2 right-2 h-12 w-12 bg-[radial-gradient(#cbd5e1_1.5px,transparent_1.5px)] [background-size:6px_6px] opacity-40" />
          <div className="relative z-10">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-xs text-slate-500 tracking-wide uppercase">Conversations</span>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-100 bg-white shadow-[0_2px_8px_rgba(0,0,0,0.06)]">
                <MessageCircle className="h-[18px] w-[18px] text-purple-500" />
              </div>
            </div>
            <div className={cn("text-3xl font-extrabold text-slate-900 mt-2", jetbrainsMono.className)}>
              {(liveStats?.conversations ?? 0).toLocaleString()}
            </div>
            <div className="mt-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-purple-100/60 bg-purple-50/80 px-2.5 py-0.5 text-xs font-medium text-purple-700">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-purple-400 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-purple-500" />
                </span>
                99.9% live
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ── Unified IDE Workspace Window ───────────────────────── */}
      <div className="w-full overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
        {/* IDE Title Bar */}
        <div className="flex h-10 items-center justify-between border-b border-slate-200/80 bg-slate-100/80 px-4">
          <div className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-rose-400/60 border border-rose-300/40" />
            <span className="h-3 w-3 rounded-full bg-amber-400/60 border border-amber-300/40" />
            <span className="h-3 w-3 rounded-full bg-emerald-400/60 border border-emerald-300/40" />
          </div>
          <div className={cn("text-xs font-mono text-slate-500 font-medium", jetbrainsMono.className)}>
            ~/cortex/admin/workspace.tsx
          </div>
          <div className={cn("flex items-center gap-1.5 text-[11px] font-mono text-slate-400", jetbrainsMono.className)}>
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="hidden sm:inline">records // live</span>
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center border-b border-slate-200/80 bg-slate-50/60">
          <button
            type="button"
            onClick={() => setActiveTab("users")}
            className={cn(
              "relative px-4 py-2.5 text-xs font-mono font-medium transition-colors",
              activeTab === "users"
                ? "text-slate-800 bg-white border-b-2 border-orange-500"
                : "text-slate-500 hover:text-slate-700 hover:bg-white/50",
              jetbrainsMono.className,
            )}
          >
            users.json
            <span className={cn(
              "ml-1.5 text-[10px] px-1.5 py-0.5 rounded-md",
              activeTab === "users"
                ? "bg-orange-100 text-orange-700"
                : "bg-slate-100 text-slate-500",
            )}>
              {stats.total}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("activity")}
            className={cn(
              "relative px-4 py-2.5 text-xs font-mono font-medium transition-colors",
              activeTab === "activity"
                ? "text-slate-800 bg-white border-b-2 border-orange-500"
                : "text-slate-500 hover:text-slate-700 hover:bg-white/50",
              jetbrainsMono.className,
            )}
          >
            activity.log
            <span className={cn(
              "ml-1.5 text-[10px] px-1.5 py-0.5 rounded-md",
              activeTab === "activity"
                ? "bg-orange-100 text-orange-700"
                : "bg-slate-100 text-slate-500",
            )}>
              {activities.length}
            </span>
          </button>
        </div>

        {/* ── Tab Content: users.json ───────────────────────── */}
        {activeTab === "users" && (
          <>
            {/* Search & Filter Toolbar */}
            <div className="flex flex-col gap-3 p-4 sm:p-5 border-b border-slate-100 bg-white sm:flex-row sm:items-center sm:justify-between">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <Input
                  placeholder="Search by name, username, or email..."
                  className="h-9 rounded-xl border-slate-200 bg-slate-50/50 pl-9 pr-4 shadow-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/10 text-xs sm:text-sm text-slate-800"
                  value={searchQuery}
                  onChange={(e) => handleSearchChange(e.target.value)}
                />
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span className={cn("hidden md:inline-flex items-center gap-1 text-[11px] font-mono font-semibold text-slate-400 uppercase tracking-wider mr-1", jetbrainsMono.className)}>
                  <Filter className="h-3 w-3" />
                  role:
                </span>
                {[
                  { id: "all", label: "All Roles" },
                  { id: "student", label: "Students" },
                  { id: "instructor", label: "Instructors" },
                  { id: "admin", label: "Admins" },
                ].map((tab) => {
                  const isActive = roleFilter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => handleRoleFilterChange(tab.id)}
                      className={cn(
                        "rounded-lg px-3 py-1 text-xs font-mono transition-all duration-150 active:scale-[0.96] border cursor-pointer font-medium",
                        isActive
                          ? "bg-orange-500 hover:bg-orange-600 border-orange-500 text-white shadow-sm font-semibold"
                          : "bg-slate-50 border-slate-200/80 text-slate-700 hover:bg-slate-100 hover:text-slate-900 font-normal",
                        jetbrainsMono.className,
                      )}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Data Table */}
            <div className="overflow-x-auto">
              {paginatedUsers.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow className="bg-slate-50/70 hover:bg-slate-50/70 border-b border-slate-200/80">
                      <TableHead className={cn("py-3 text-xs font-mono font-bold text-slate-500 uppercase tracking-wider pl-5", jetbrainsMono.className)}>User</TableHead>
                      <TableHead className={cn("py-3 text-xs font-mono font-bold text-slate-500 uppercase tracking-wider", jetbrainsMono.className)}>Email</TableHead>
                      <TableHead className={cn("py-3 text-xs font-mono font-bold text-slate-500 uppercase tracking-wider", jetbrainsMono.className)}>Role</TableHead>
                      <TableHead className={cn("py-3 text-xs font-mono font-bold text-slate-500 uppercase tracking-wider", jetbrainsMono.className)}>Status</TableHead>
                      <TableHead className={cn("py-3 text-xs font-mono font-bold text-slate-500 uppercase tracking-wider", jetbrainsMono.className)}>Joined</TableHead>
                      <TableHead className={cn("py-3 text-xs font-mono font-bold text-slate-500 uppercase tracking-wider text-right pr-6", jetbrainsMono.className)}>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {paginatedUsers.map((user) => (
                      <TableRow key={user.id} className="border-b border-slate-100 hover:bg-slate-50/50 transition-colors">
                        <TableCell className="py-3.5 pl-5">
                          <div className="flex items-center gap-3">
                            <Avatar className="h-8 w-8 ring-1 ring-slate-200 shrink-0">
                              {user.avatarUrl && (
                                <AvatarImage src={user.avatarUrl} alt={user.fullName} className="object-cover" />
                              )}
                              <AvatarFallback className={cn("bg-slate-100 text-slate-700 font-bold text-xs", jetbrainsMono.className)}>
                                {getInitials(user.fullName)}
                              </AvatarFallback>
                            </Avatar>
                            <div className="flex flex-col min-w-0">
                              <Link
                                href={`/users/${user.username}`}
                                className="font-semibold text-sm text-[#082B63] hover:text-blue-600 transition-colors truncate"
                              >
                                {user.fullName}
                              </Link>
                              <span className={cn("text-xs text-slate-400 font-mono truncate", jetbrainsMono.className)}>
                                @{user.username}
                              </span>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="py-3.5">
                          <span className={cn("font-mono text-xs text-slate-600", jetbrainsMono.className)}>{user.email}</span>
                        </TableCell>
                        <TableCell className="py-3.5">{getRoleBadge(user.role)}</TableCell>
                        <TableCell className="py-3.5">
                          <div className="flex items-center gap-1.5">
                            <span className={cn("h-2 w-2 rounded-full", user.status === "Active" ? "bg-emerald-500" : "bg-rose-500")} />
                            <span className={cn("text-xs font-mono font-medium", user.status === "Active" ? "text-emerald-700" : "text-rose-600", jetbrainsMono.className)}>
                              {user.status}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="py-3.5">
                          <span className={cn("font-mono text-xs text-slate-500", jetbrainsMono.className)}>{user.joinedDate}</span>
                        </TableCell>
                        <TableCell className="py-3.5 text-right pr-6">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-7 w-7 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer">
                                <span className="sr-only">Open menu</span>
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent
                              align="end"
                              className="w-48 rounded-xl border-slate-200 shadow-md p-1"
                              onCloseAutoFocus={(e) => {
                                e.preventDefault();
                                if (typeof document !== "undefined") {
                                  document.body.style.pointerEvents = "";
                                }
                              }}
                            >
                              <DropdownMenuLabel className="px-2.5 py-1 text-[11px] font-mono text-slate-400 uppercase tracking-wider">Manage User</DropdownMenuLabel>
                              <DropdownMenuSeparator className="my-1" />
                              <DropdownMenuItem asChild>
                                <Link href={`/users/${user.username}`} className="flex items-center gap-2 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 rounded-lg cursor-pointer">
                                  <UserIcon className="h-3.5 w-3.5 text-slate-500" />
                                  <span>View Profile</span>
                                </Link>
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => handleEditRoleClick(user)} className="flex items-center gap-2 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 rounded-lg cursor-pointer">
                                <Shield className="h-3.5 w-3.5 text-blue-600" />
                                <span>Change Role</span>
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => handleSuspendClick(user)}
                                className={cn(
                                  "flex items-center gap-2 px-2.5 py-1.5 text-xs font-medium rounded-lg cursor-pointer",
                                  user.status === "Active" ? "text-amber-700 hover:bg-amber-50" : "text-emerald-700 hover:bg-emerald-50"
                                )}
                              >
                                {user.status === "Active" ? (
                                  <><Ban className="h-3.5 w-3.5 text-amber-600" /><span>Suspend Account</span></>
                                ) : (
                                  <><Unlock className="h-3.5 w-3.5 text-emerald-600" /><span>Reactivate Account</span></>
                                )}
                              </DropdownMenuItem>
                              <DropdownMenuSeparator className="my-1" />
                              <DropdownMenuItem onClick={() => handleDeleteClick(user)} className="flex items-center gap-2 px-2.5 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer">
                                <Trash2 className="h-3.5 w-3.5 text-rose-600" />
                                <span>Delete User</span>
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
                  <div className="rounded-2xl bg-slate-100 p-4 text-slate-400 mb-3 border border-slate-200/80">
                    <UserX className="h-8 w-8" />
                  </div>
                  <h3 className="font-semibold text-base text-[#082B63]">No users match your filter</h3>
                  <p className="text-xs text-slate-500 mt-1 max-w-sm">
                    Try searching with a different name, email, or reset the role filter.
                  </p>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setSearchQuery("");
                      setRoleFilter("all");
                    }}
                    className="mt-4 rounded-xl text-xs font-mono"
                  >
                    Clear filters
                  </Button>
                </div>
              )}
            </div>

            {/* Pagination Footer */}
            <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between border-t border-slate-200/80 bg-slate-50/50">
              <p className={cn("text-xs font-mono text-slate-500", jetbrainsMono.className)}>
                Showing {totalUserCount > 0 ? (safeCurrentPage - 1) * itemsPerPage + 1 : 0} to {Math.min(safeCurrentPage * itemsPerPage, totalUserCount)} of {totalUserCount} users
              </p>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={safeCurrentPage <= 1}
                  onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                  className={cn("h-8 rounded-xl px-3 text-xs font-mono border-slate-200 bg-white text-slate-700 hover:bg-slate-100 disabled:opacity-40 transition-all active:scale-[0.98]", jetbrainsMono.className)}
                >
                  <ChevronLeft className="mr-1 h-3.5 w-3.5" />
                  Previous
                </Button>
                <span className={cn("text-xs font-mono text-slate-500 px-1", jetbrainsMono.className)}>
                  Page {safeCurrentPage} of {totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={safeCurrentPage >= totalPages}
                  onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
                  className={cn("h-8 rounded-xl px-3 text-xs font-mono border-slate-200 bg-white text-slate-700 hover:bg-slate-100 disabled:opacity-40 transition-all active:scale-[0.98]", jetbrainsMono.className)}
                >
                  Next
                  <ChevronRight className="ml-1 h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          </>
        )}

        {/* ── Tab Content: activity.log ─────────────────────── */}
        {activeTab === "activity" && (
          <div className="overflow-x-auto">
            {activities.length > 0 ? (
              <Table>
                <TableHeader>
                  <TableRow className="bg-slate-50/70 hover:bg-slate-50/70 border-b border-slate-200/80">
                    <TableHead className={cn("py-3 text-xs font-mono font-bold text-slate-500 uppercase tracking-wider pl-5", jetbrainsMono.className)}>Event</TableHead>
                    <TableHead className={cn("py-3 text-xs font-mono font-bold text-slate-500 uppercase tracking-wider", jetbrainsMono.className)}>Type</TableHead>
                    <TableHead className={cn("py-3 text-xs font-mono font-bold text-slate-500 uppercase tracking-wider", jetbrainsMono.className)}>Time</TableHead>
                    <TableHead className={cn("py-3 text-xs font-mono font-bold text-slate-500 uppercase tracking-wider text-right pr-6", jetbrainsMono.className)}>Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {activities.map((act) => (
                    <TableRow key={act.id} className="border-b border-slate-100 last:border-0 hover:bg-slate-50/50 transition-colors">
                      <TableCell className="font-medium min-w-[280px] pl-5 py-3.5 text-sm text-slate-800">
                        {act.description}
                      </TableCell>
                      <TableCell className="py-3.5">
                        <Badge className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold shadow-none whitespace-nowrap bg-transparent ${act.badgeStyle}`}>
                          {act.type}
                        </Badge>
                      </TableCell>
                      <TableCell className={cn("text-xs text-slate-500 font-mono font-medium py-3.5", jetbrainsMono.className)}>
                        {act.time}
                      </TableCell>
                      <TableCell className="text-right pr-6 py-3.5">
                        <Button
                          asChild
                          variant="ghost"
                          size="sm"
                          className="h-8 rounded-lg text-[#0b3f8c] hover:bg-[#0b3f8c]/10 text-xs font-semibold"
                        >
                          <Link href={act.targetUrl}>Manage</Link>
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <div className="flex flex-col items-center justify-center p-12 text-center bg-white">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 mb-3">
                  <ShieldCheck className="h-6 w-6 text-slate-500" />
                </div>
                <p className="text-sm font-bold text-slate-800 font-mono">No activity records logged yet</p>
                <p className="text-xs text-slate-500 mt-1 max-w-sm">
                  System security, user moderation, and platform events will appear here in real-time.
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* ── Dialogs (Change Role, Suspend, Delete) ─────────── */}

      {/* Edit / Change Role Dialog */}
      <Dialog open={!!userToEdit} onOpenChange={(open) => { if (!open) setUserToEdit(null); }}>
        <DialogContent
          className="max-w-md rounded-2xl"
          onCloseAutoFocus={(e) => {
            e.preventDefault();
            if (typeof document !== "undefined") {
              document.body.style.pointerEvents = "";
            }
          }}
        >
          <DialogHeader>
            <DialogTitle className="text-lg font-bold text-[#082B63]">Change User Role</DialogTitle>
            <DialogDescription className="text-xs text-slate-500">
              Update platform access permissions for <span className="font-semibold text-slate-800">{userToEdit?.fullName}</span>.
            </DialogDescription>
          </DialogHeader>
          <div className="py-3 space-y-3">
            <div className="space-y-1.5">
              <label className="text-xs font-mono font-semibold text-slate-700 block">ASSIGN ROLE</label>
              <Select value={newRole} onValueChange={(val) => setNewRole(val as "student" | "instructor" | "admin")}>
                <SelectTrigger className="w-full bg-slate-50/50 h-10 border-slate-200 text-xs font-mono text-slate-800 rounded-xl">
                  <SelectValue placeholder="Select role" />
                </SelectTrigger>
                <SelectContent className="rounded-xl">
                  <SelectItem value="student">Student (Questions, Forum, Practice)</SelectItem>
                  <SelectItem value="instructor">Instructor (Assignments, Endorsements, Reviews)</SelectItem>
                  <SelectItem value="admin">Admin (Full Platform Control &amp; Moderation)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" onClick={() => setUserToEdit(null)} className="h-9 rounded-xl text-xs font-medium">Cancel</Button>
            <Button onClick={handleSaveRole} className="h-9 rounded-xl bg-blue-600 text-white hover:bg-blue-700 text-xs font-medium shadow-sm transition-all active:scale-[0.98]">Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Suspend / Reactivate Confirmation */}
      <AlertDialog open={!!userToSuspend} onOpenChange={(open) => { if (!open) setUserToSuspend(null); }}>
        <AlertDialogContent
          className="max-w-md rounded-2xl"
          onCloseAutoFocus={(e) => {
            e.preventDefault();
            if (typeof document !== "undefined") {
              document.body.style.pointerEvents = "";
            }
          }}
        >
          <AlertDialogHeader>
            <AlertDialogTitle className={cn("text-lg font-bold", userToSuspend?.status === "Active" ? "text-amber-600" : "text-emerald-600")}>
              {userToSuspend?.status === "Active" ? "Suspend User Account?" : "Reactivate User Account?"}
            </AlertDialogTitle>
            <AlertDialogDescription className="text-xs text-slate-600 leading-relaxed">
              {userToSuspend?.status === "Active" ? (
                <>Are you sure you want to suspend <span className="font-semibold text-slate-900">{userToSuspend?.fullName}</span> (@{userToSuspend?.username})? They will temporarily lose posting and discussion privileges.</>
              ) : (
                <>Are you sure you want to restore full community access for <span className="font-semibold text-slate-900">{userToSuspend?.fullName}</span> (@{userToSuspend?.username})?</>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-2 sm:gap-0">
            <AlertDialogCancel onClick={() => setUserToSuspend(null)} className="rounded-xl text-xs">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmSuspendToggle}
              className={cn("rounded-xl h-9 px-4 text-xs font-semibold text-white shadow-sm", userToSuspend?.status === "Active" ? "bg-amber-600 hover:bg-amber-700" : "bg-emerald-600 hover:bg-emerald-700")}
            >
              {userToSuspend?.status === "Active" ? "Suspend Account" : "Reactivate Account"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Delete User Confirmation */}
      <AlertDialog open={!!userToDelete} onOpenChange={(open) => { if (!open) setUserToDelete(null); }}>
        <AlertDialogContent
          className="max-w-md rounded-2xl"
          onCloseAutoFocus={(e) => {
            e.preventDefault();
            if (typeof document !== "undefined") {
              document.body.style.pointerEvents = "";
            }
          }}
        >
          <AlertDialogHeader>
            <AlertDialogTitle className="text-lg font-bold text-rose-600">Delete User Account</AlertDialogTitle>
            <AlertDialogDescription className="text-xs text-slate-600 leading-relaxed">
              Are you sure you want to permanently delete <span className="font-semibold text-slate-900">{userToDelete?.fullName}</span> (@{userToDelete?.username})? All associated posts and reputation points will be removed. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-2 sm:gap-0">
            <AlertDialogCancel onClick={() => setUserToDelete(null)} className="rounded-xl text-xs">Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteConfirm} className="bg-rose-600 hover:bg-rose-700 text-white rounded-xl h-9 px-4 text-xs font-semibold shadow-sm">Delete Account</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
