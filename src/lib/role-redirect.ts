import type { UserRole } from "@/types/auth";

export function getRoleRedirectPath(role: UserRole) {
  return role === "admin" ? "/admin" : "/questions";
}
