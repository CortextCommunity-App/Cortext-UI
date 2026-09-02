import { apiClient } from "@/lib/api-client";

export interface AdminStats {
  totalUsers: number;
  activeEvents: number;
  conversations: number;
  totalStudents: number;
  totalInstructors: number;
  totalQuestions: number;
  totalAnswers: number;
  totalEvents: number;
  bannedUsers: number;
  activeToday: number;
}

export interface AdminUserQueryParams {
  page?: number;
  size?: number;
  role?: string;
  status?: string;
  search?: string;
}

export interface AdminUserPage {
  content: AdminUserItem[];
  totalElements: number;
  totalPages: number;
  number: number;
}

export interface AdminUserItem {
  id: string;
  fullName?: string;
  name?: string;
  username: string;
  email: string;
  role: string;
  active: boolean;
  status: "ACTIVE" | "SUSPENDED" | "BANNED" | "PENDING";
  createdAt: string;
  questionsCount?: number;
  answersCount?: number;
  reputation?: number;
  avatarUrl?: string;
}

export interface AuditLogItem {
  id: string;
  action: string;
  actorUsername: string;
  targetType: string;
  targetId?: string;
  details: string;
  timestamp: string;
}

export const adminService = {
  // Fetch platform KPI statistics from GET /api/v1/admin/stats using native Fetch
  async getAdminStats(): Promise<AdminStats> {
    return apiClient.get<AdminStats>("/admin/dashboard/stats");
  },

  // Fetch paginated user management list from GET /api/v1/admin/users
  async getUsers(params?: AdminUserQueryParams): Promise<AdminUserPage> {
    return apiClient.get<AdminUserPage>("/admin/users", {
      params: params as Record<string, string | number | boolean | undefined | null>,
    });
  },

  async getAdminUsers(params?: AdminUserQueryParams): Promise<AdminUserPage> {
    return adminService.getUsers(params);
  },

  // Update user status via PATCH /api/v1/admin/users/{id}/status
  async updateUserStatus(userId: string | number, status: string) {
    return apiClient.patch(`/admin/users/${userId}/status`, { status });
  },

  // Update user role via PATCH /api/v1/admin/users/{id}/role
  async updateUserRole(userId: string | number, role: string) {
    return apiClient.patch(`/admin/users/${userId}/role`, { role });
  },

  // Fetch audit log stream from GET /api/v1/admin/audit-logs
  async getAuditLogs(params?: { page?: number; size?: number }) {
    return apiClient.get<AuditLogItem[] | { content: AuditLogItem[] }>("/admin/audit-logs", {
      params: params as Record<string, string | number | boolean | undefined | null>,
    });
  },

  // Delete user via DELETE /api/v1/admin/users/{id}
  async deleteUser(userId: string | number) {
    return apiClient.delete(`/admin/users/${userId}`);
  },
};

export default adminService;
