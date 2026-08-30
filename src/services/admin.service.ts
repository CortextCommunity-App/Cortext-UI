import { apiClient } from "@/lib/api-client";

export interface AdminStats {
  totalUsers: number;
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

export interface AdminUserItem {
  id: string;
  name: string;
  email: string;
  role: string;
  status: "ACTIVE" | "SUSPENDED" | "BANNED" | "PENDING";
  createdAt: string;
  questionsCount?: number;
  answersCount?: number;
  reputation?: number;
}

export interface AuditLogItem {
  id: string;
  action: string;
  actor: string;
  target: string;
  details?: string;
  timestamp: string;
}

export const adminService = {
  // Fetch platform KPI statistics from GET /api/v1/admin/stats using native Fetch
  async getAdminStats(): Promise<AdminStats> {
    return apiClient.get<AdminStats>("/admin/stats");
  },

  // Fetch paginated user management list from GET /api/v1/admin/users
  async getUsers(params?: AdminUserQueryParams) {
    return apiClient.get<AdminUserItem[] | { content: AdminUserItem[] }>("/admin/users", {
      params: params as Record<string, string | number | boolean | undefined | null>,
    });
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
