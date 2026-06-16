"use client";

import Link from "next/link";
import { useState } from "react";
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
import { loginWithCredentials } from "@/services/auth.service";

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [serverError, setServerError] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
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
      return "/questions";
    }

    if (!value.startsWith("/") || value.startsWith("//")) {
      return "/questions";
    }

    return value;
  }

  const onSubmit = handleSubmit(async (values) => {
    setServerError("");

    const result = await loginWithCredentials(values);

    if (!result.success || !result.redirectTo) {
      setServerError(result.message);
      sileo.error({
        title: "Login failed",
        description: result.message,
      });
      return;
    }

    const nextPath = getSafeRedirectPath(callbackUrl) || result.redirectTo || "/questions";
    sileo.success({
      title: "Login successful",
      description: `Redirecting you to ${nextPath.replace("/", "") || "questions"}.`,
    });
    router.replace(nextPath);
    router.refresh();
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
            <h2 className="text-4xl font-black tracking-[-0.06em] text-[#082B63] sm:text-[2.8rem]">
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

          {serverError ? (
            <Card className="rounded-2xl border border-[rgb(245_130_32_/_0.25)] bg-[rgb(245_130_32_/_0.10)] py-0 ring-0">
              <CardContent className="flex items-start gap-3 px-4 py-3 text-sm text-[#B45309]">
                <WarningCircle size={18} weight="fill" className="mt-0.5 shrink-0 text-[#F58220]" />
                {serverError}
              </CardContent>
            </Card>
          ) : null}

          <Button
            type="submit"
            disabled={isSubmitting}
            className="h-12 w-full rounded-2xl bg-[#0B3F8C] font-semibold !text-white shadow-sm transition hover:bg-[#082B63] hover:!text-white"
          >
            {isSubmitting ? "Logging in..." : "Login"}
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
