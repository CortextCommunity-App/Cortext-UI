import { signIn } from "next-auth/react";
import { findMockUserByEmail } from "@/lib/mock-users";
import { getRoleRedirectPath } from "@/lib/role-redirect";
import type { LoginInput } from "@/lib/validations/auth";

// TODO: Later replace this mock/NextAuth local flow with a Spring Boot API call:
// POST /api/auth/login
export async function loginWithCredentials(values: LoginInput) {
  const result = await signIn("credentials", {
    email: values.email,
    password: values.password,
    redirect: false,
  });

  if (result?.error) {
    return {
      success: false,
      message: "Invalid email or password.",
      redirectTo: null,
    };
  }

  const user = findMockUserByEmail(values.email);

  if (!user) {
    return {
      success: false,
      message: "Unable to find user role.",
      redirectTo: null,
    };
  }

  return {
    success: true,
    message: "Login successful.",
    redirectTo: getRoleRedirectPath(user.role),
  };
}
