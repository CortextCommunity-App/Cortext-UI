"use server";

import { AuthError } from "next-auth";
import { signIn } from "@/auth";
import { getRoleRedirectPath } from "@/lib/role-redirect";

export type LoginActionState = {
  error: string | null;
};

export async function loginWithCredentials(
  _prevState: LoginActionState,
  formData: FormData
): Promise<LoginActionState> {
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");

  try {
    await signIn("credentials", {
      email,
      password,
      redirectTo: getRoleRedirectPath("student"),
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return {
        error:
          error.type === "CredentialsSignin"
            ? "Invalid email or password."
            : "Unable to sign in right now.",
      };
    }

    throw error;
  }

  return { error: null };
}
