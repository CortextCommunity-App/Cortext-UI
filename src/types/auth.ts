export type UserRole = "student" | "instructor" | "admin";

export type PublicRegistrationRole = Exclude<UserRole, "admin">;
