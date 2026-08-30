"use client";

import Link from "next/link";
import { Suspense, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, CheckCircle, Key, WarningCircle } from "@phosphor-icons/react";
import { useForm } from "react-hook-form";
import { sileo } from "sileo";
import { AuthShell } from "@/components/auth/AuthShell";
import { PasswordInput } from "@/components/auth/PasswordInput";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  resetPasswordSchema,
  type ResetPasswordInput,
} from "@/lib/validations/auth";
import { authService } from "@/services/auth.service";

function ResetPasswordContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const defaultEmail = searchParams.get("email") || "";

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isResetComplete, setIsResetComplete] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetPasswordInput>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      email: defaultEmail,
      otpCode: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  const passwordField = register("newPassword");
  const confirmPasswordField = register("confirmPassword");

  const onSubmit = handleSubmit(async (values) => {
    setError(null);
    setIsSubmitting(true);

    try {
      await authService.resetPassword({
        email: values.email,
        otpCode: values.otpCode,
        newPassword: values.newPassword,
        confirmPassword: values.confirmPassword,
      });

      setIsResetComplete(true);
      sileo.success({
        title: "Password reset successful",
        description: "Your password has been changed. You can now log in.",
      });
      setTimeout(() => router.push("/login"), 1500);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Password reset failed. Please check your OTP.";
      setError(msg);
      sileo.error({
        title: "Reset Failed",
        description: msg,
      });
    } finally {
      setIsSubmitting(false);
    }
  });

  return (
    <div className="space-y-6 lg:space-y-7">
      <div className="space-y-4">
        <Button
          asChild
          variant="ghost"
          className="-ml-3 w-fit rounded-xl px-3 text-[#0B3F8C] hover:bg-transparent hover:text-[#082B63]"
        >
          <Link href="/login">
            <ArrowLeft size={18} />
            Back to Login
          </Link>
        </Button>
        <div>
          <h2 className="text-3xl font-black tracking-[-0.06em] text-[#082B63] sm:text-[2.8rem]">
            Reset Password
          </h2>
          <p className="mt-2 max-w-xl text-base leading-7 text-[#1F2937]/65">
            Enter the 6-digit OTP code sent to your email and your new password.
          </p>
        </div>
      </div>

      {!isResetComplete ? (
        <form noValidate onSubmit={onSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="reset-email" className="font-semibold text-[#082B63]">
              Email Address
            </Label>
            <Input
              id="reset-email"
              type="email"
              {...register("email")}
              placeholder="name@cortex.com"
              className={`h-12 rounded-2xl shadow-sm placeholder:text-[#1F2937]/40 focus:border-[#0B3F8C] focus:ring-[color:rgb(11_63_140_/_0.16)] ${
                errors.email ? "border-[#F58220]" : "border-[#E9EEF5]"
              }`}
            />
            {errors.email ? (
              <p className="text-sm text-[#F58220]">{errors.email.message}</p>
            ) : null}
          </div>

          <div className="space-y-2">
            <Label htmlFor="reset-otp" className="font-semibold text-[#082B63]">
              6-Digit OTP Code
            </Label>
            <Input
              id="reset-otp"
              type="text"
              maxLength={6}
              {...register("otpCode")}
              placeholder="••••••"
              className={`h-12 rounded-2xl font-mono text-center tracking-[0.25em] text-lg shadow-sm placeholder:text-[#1F2937]/30 focus:border-[#0B3F8C] focus:ring-[color:rgb(11_63_140_/_0.16)] ${
                errors.otpCode ? "border-[#F58220]" : "border-[#E9EEF5]"
              }`}
            />
            {errors.otpCode ? (
              <p className="text-sm text-[#F58220]">{errors.otpCode.message}</p>
            ) : null}
          </div>

          <PasswordInput
            id="newPassword"
            name={passwordField.name}
            label="New Password"
            placeholder="Enter new password"
            autoComplete="new-password"
            inputRef={passwordField.ref}
            onChange={passwordField.onChange}
            onBlur={passwordField.onBlur}
            className={errors.newPassword ? "border-[#F58220]" : undefined}
          />
          {errors.newPassword ? (
            <p className="-mt-2 text-sm text-[#F58220]">{errors.newPassword.message}</p>
          ) : null}

          <PasswordInput
            id="confirmPassword"
            name={confirmPasswordField.name}
            label="Confirm New Password"
            placeholder="Confirm new password"
            autoComplete="new-password"
            inputRef={confirmPasswordField.ref}
            onChange={confirmPasswordField.onChange}
            onBlur={confirmPasswordField.onBlur}
            className={errors.confirmPassword ? "border-[#F58220]" : undefined}
          />
          {errors.confirmPassword ? (
            <p className="-mt-2 text-sm text-[#F58220]">{errors.confirmPassword.message}</p>
          ) : null}

          {error ? (
            <Card className="rounded-2xl border border-[rgb(245_130_32_/_0.25)] bg-[rgb(245_130_32_/_0.10)] py-0 ring-0">
              <CardContent className="flex items-start gap-3 px-4 py-3 text-sm text-[#B45309]">
                <WarningCircle size={18} weight="fill" className="mt-0.5 shrink-0 text-[#F58220]" />
                {error}
              </CardContent>
            </Card>
          ) : null}

          <Button
            type="submit"
            disabled={isSubmitting}
            className="h-12 w-full rounded-2xl bg-[#0B3F8C] font-semibold !text-white shadow-sm transition hover:bg-[#082B63] hover:!text-white"
          >
            <Key size={18} />
            {isSubmitting ? "Resetting Password..." : "Update Password"}
          </Button>

          <p className="text-sm text-[#1F2937]/62">
            Remembered your password?{" "}
            <Link href="/login" className="font-semibold text-[#0B3F8C] hover:text-[#082B63]">
              Back to Login
            </Link>
          </p>
        </form>
      ) : (
        <Card className="rounded-[30px] border border-[#E9EEF5] bg-[linear-gradient(180deg,#FFFFFF_0%,#F8FAFC_100%)] py-0 ring-0 shadow-sm">
          <CardContent className="space-y-4 px-6 py-6 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[rgb(11_63_140_/_0.10)] text-[#0B3F8C]">
              <CheckCircle size={34} weight="fill" />
            </div>
            <h3 className="text-lg font-semibold text-[#082B63]">
              Password Reset Complete!
            </h3>
            <p className="text-sm text-[#1F2937]/65">
              Your password has been updated successfully. Redirecting to login...
            </p>
            <Button asChild className="h-12 w-full rounded-2xl bg-[#0B3F8C] font-semibold !text-white shadow-sm transition hover:bg-[#082B63] hover:!text-white">
              <Link href="/login">Proceed to Login</Link>
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <AuthShell>
      <Suspense fallback={<div className="h-64 flex items-center justify-center text-slate-400">Loading...</div>}>
        <ResetPasswordContent />
      </Suspense>
    </AuthShell>
  );
}
