"use client";

import Link from "next/link";
import { useState } from "react";
import axios from "axios";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, WarningCircle } from "@phosphor-icons/react";
import { useForm } from "react-hook-form";
import { useRouter, useSearchParams } from "next/navigation";
import { sileo } from "sileo";
import { AuthShell } from "@/components/auth/AuthShell";
import { PasswordInput } from "@/components/auth/PasswordInput";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { loginSchema, type LoginInput } from "@/lib/validations/auth";
import { useAuthStore } from "@/store/useAuthStore";

import type { UserSummary } from "@/types/api.types";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:8080/api/v1";

function saveClientAuthSession(token: string, user: UserSummary) {
  if (typeof document !== "undefined") {
    document.cookie = `cortex_access_token=${encodeURIComponent(token)}; path=/; max-age=86400; SameSite=Lax`;
    document.cookie = `cortex_auth=true; path=/; max-age=86400; SameSite=Lax`;
  }
  if (typeof window !== "undefined") {
    localStorage.setItem("cortex_access_token", token);
    localStorage.setItem("cortex_auth_token", token);
    localStorage.setItem("cortex_user", JSON.stringify(user));
  }
  useAuthStore.getState().setAuth(user, token);
}

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });
  const passwordField = register("password");
  const callbackUrl = searchParams.get("callbackUrl");

  function getSafeRedirectPath(value: string | null) {
    if (!value) {
      return null;
    }

    if (!value.startsWith("/") || value.startsWith("//")) {
      return null;
    }

    return value;
  }

  const onSubmit = handleSubmit(async (values) => {
    setIsLoading(true);
    setErrorMessage(null);

    try {
      const response = await axios.post(
        `${API_BASE_URL}/auth/login`,
        {
          email: values.email.trim(),
          password: values.password,
        },
        {
          headers: { "Content-Type": "application/json" },
          withCredentials: true,
        }
      );

      const body = response.data;

      // Support both 'payload' (Spring Boot envelope) and 'data' as well as flat object keys
      const token =
        body?.payload?.accessToken ||
        body?.data?.accessToken ||
        body?.payload?.token ||
        body?.data?.token ||
        body?.payload?.access_token ||
        body?.data?.access_token ||
        body?.payload?.jwt ||
        body?.data?.jwt ||
        body?.accessToken ||
        body?.token ||
        body?.access_token ||
        body?.jwt;

      const rawUser =
        body?.payload?.user ||
        body?.data?.user ||
        body?.payload?.userInfo ||
        body?.data?.userInfo ||
        body?.user ||
        body?.payload ||
        body?.data;

      if (!token) {
        console.error("Backend response payload:", body);
        throw new Error(
          "Authentication succeeded but no access token was found in the response envelope."
        );
      }

      // Construct user summary
      const rawRole =
        rawUser?.role ||
        rawUser?.authorities?.[0]?.authority ||
        rawUser?.roles?.[0] ||
        "STUDENT";

      const user: UserSummary = {
        id: String(rawUser?.id || rawUser?.userId || "user-1"),
        firstName:
          rawUser?.firstName ||
          (typeof rawUser?.name === "string" ? rawUser.name.split(" ")[0] : "") ||
          rawUser?.username ||
          "User",
        lastName:
          rawUser?.lastName ||
          (typeof rawUser?.name === "string"
            ? rawUser.name.split(" ").slice(1).join(" ")
            : "") ||
          "",
        username:
          rawUser?.username ||
          (typeof rawUser?.email === "string"
            ? rawUser.email.split("@")[0]
            : "user"),
        email: rawUser?.email || values.email.trim(),
        role:
          (String(rawRole).toUpperCase().replace("ROLE_", "") as
            | "STUDENT"
            | "INSTRUCTOR"
            | "ADMIN") || "STUDENT",
      };

      // 1. Store JWT token in cookies & local storage
      saveClientAuthSession(token, user);

      sileo.success({
        title: "Login successful",
        description: `Welcome back, ${user.firstName}!`,
      });

      // 2. Smooth Client-Side Replace (No hard page reload or concurrent refresh)
      const userRole = String(user.role).toUpperCase();
      const defaultPath =
        userRole === "ADMIN" || userRole === "ROLE_ADMIN"
          ? "/admin"
          : "/questions";
      const destination = getSafeRedirectPath(callbackUrl) || defaultPath;

      router.replace(destination);
    } catch (err: unknown) {
      console.error("Login submission error:", err);
      const axiosErr = err as {
        response?: {
          data?: {
            message?: string;
            errors?: Array<{ message?: string } | string>;
          };
        };
        message?: string;
      };

      const firstError = axiosErr.response?.data?.errors?.[0];
      const errorMsg =
        axiosErr.response?.data?.message ||
        (typeof firstError === "object" ? firstError?.message : firstError) ||
        axiosErr.message ||
        "Invalid email or password.";

      setErrorMessage(errorMsg);
      sileo.error({
        title: "Login Failed",
        description: errorMsg,
      });
      setIsLoading(false);
    }
  });

  return (
    <AuthShell>
      <div className="space-y-6 lg:space-y-7">
        <div className="space-y-4">
          <Button
            asChild
            variant="ghost"
            className="-ml-3 w-fit rounded-xl px-3 text-[#0B3F8C] hover:bg-transparent hover:text-[#082B63]"
          >
            <Link href="/">
              <ArrowLeft size={18} />
              Back to Home
            </Link>
          </Button>
          <div>
            <h2 className="text-3xl font-black tracking-[-0.06em] text-[#082B63] sm:text-[2.8rem]">
              Welcome back
            </h2>
            <p className="mt-2 max-w-xl text-base leading-7 text-[#1F2937]/65">
              Sign in to continue learning, discussing, and collaborating inside Cortex Community.
            </p>
          </div>
        </div>

        <form noValidate onSubmit={onSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email" className="font-semibold text-[#082B63]">
              Email
            </Label>
            <Input
              id="email"
              type="email"
              placeholder="student@cortex.com"
              autoComplete="email"
              {...register("email")}
              className={`h-12 rounded-2xl bg-white shadow-sm placeholder:text-[#1F2937]/40 focus:border-[#0B3F8C] focus:ring-[color:rgb(11_63_140_/_0.16)] ${
                errors.email ? "border-[#F58220]" : "border-[#E9EEF5]"
              }`}
            />
            {errors.email ? (
              <p className="text-sm text-[#F58220]">{errors.email.message}</p>
            ) : null}
          </div>

          <PasswordInput
            id="password"
            name={passwordField.name}
            label="Password"
            placeholder="Enter your password"
            autoComplete="current-password"
            inputRef={passwordField.ref}
            onChange={passwordField.onChange}
            onBlur={passwordField.onBlur}
            className={errors.password ? "border-[#F58220]" : undefined}
          />
          {errors.password ? (
            <p className="-mt-2 text-sm text-[#F58220]">{errors.password.message}</p>
          ) : null}

          <div className="flex items-center justify-end">
            <Link
              href="/forgot-password"
              className="text-sm font-medium text-[var(--color-primary-blue)] hover:text-[var(--color-deep-navy)]"
            >
              Forgot Password?
            </Link>
          </div>

          {errorMessage ? (
            <Card className="rounded-2xl border border-[rgb(245_130_32_/_0.25)] bg-[rgb(245_130_32_/_0.10)] py-0 ring-0">
              <CardContent className="flex items-start gap-3 px-4 py-3 text-sm text-[#B45309]">
                <WarningCircle size={18} weight="fill" className="mt-0.5 shrink-0 text-[#F58220]" />
                {errorMessage}
              </CardContent>
            </Card>
          ) : null}

          <Button
            type="submit"
            disabled={isLoading}
            className="h-12 w-full rounded-2xl bg-[#0B3F8C] font-semibold !text-white shadow-sm transition hover:bg-[#082B63] hover:!text-white"
          >
            {isLoading ? "Logging in..." : "Login"}
          </Button>
        </form>

        <p className="text-sm text-[#1F2937]/62">
          Don&apos;t have an account?{" "}
          <Link href="/register" className="font-semibold text-[#0B3F8C] hover:text-[#082B63]">
            Sign Up
          </Link>
        </p>
      </div>
    </AuthShell>
  );
}
