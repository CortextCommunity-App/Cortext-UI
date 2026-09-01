"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { JetBrains_Mono } from "next/font/google";
import {
  Check,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  ShieldCheck,
} from "lucide-react";
import { sileo } from "sileo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import authService from "@/services/auth.service";

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const changePasswordSchema = z
  .object({
    currentPassword: z
      .string()
      .min(1, "Current password is required"),
    newPassword: z
      .string()
      .min(8, "New password must be at least 8 characters long"),
    confirmPassword: z
      .string()
      .min(1, "Please confirm your new password"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "New password and confirmation do not match",
    path: ["confirmPassword"],
  })
  .refine((data) => data.currentPassword !== data.newPassword, {
    message: "New password must be different from current password",
    path: ["newPassword"],
  });

type ChangePasswordValues = z.infer<typeof changePasswordSchema>;

export function ChangePasswordForm() {
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ChangePasswordValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
    mode: "onTouched",
  });

  const watchedNewPassword = watch("newPassword") || "";

  // Password strength calculation
  const hasMinLength = watchedNewPassword.length >= 8;
  const hasNumberOrSymbol = /[\d\W]/.test(watchedNewPassword);
  const hasMixedCase = /[a-z]/.test(watchedNewPassword) && /[A-Z]/.test(watchedNewPassword);

  let score = 0;
  if (hasMinLength) score += 1;
  if (hasNumberOrSymbol) score += 1;
  if (hasMixedCase) score += 1;
  if (watchedNewPassword.length >= 12) score += 1;

  let label = "Weak";
  let colorClass = "bg-rose-500";
  let textClass = "text-rose-600";
  let percent = 25;

  if (score === 2) {
    label = "Fair";
    colorClass = "bg-amber-500";
    textClass = "text-amber-600";
    percent = 50;
  } else if (score === 3) {
    label = "Good";
    colorClass = "bg-blue-500";
    textClass = "text-blue-600";
    percent = 75;
  } else if (score >= 4) {
    label = "Strong";
    colorClass = "bg-emerald-500";
    textClass = "text-emerald-600";
    percent = 100;
  }

  const strengthMetrics = {
    score,
    label,
    percent,
    colorClass,
    textClass,
    hasMinLength,
    hasNumberOrSymbol,
    hasMixedCase,
  };

  async function onSubmit(values: ChangePasswordValues) {
    try {
      await authService.changePassword({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
        confirmPassword: values.confirmPassword,
      });

      sileo.success({
        title: "Password changed successfully",
        description: "Your security credentials have been updated.",
      });

      reset();
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : "Failed to update password. Please check your current password.";
      sileo.error({
        title: "Failed to update password",
        description: msg,
      });
    }
  }

  return (
    <div className="w-full overflow-hidden rounded-2xl sm:rounded-3xl border border-slate-200 bg-white shadow-2xs">
      {/* Task 2: IDE/Terminal Window Header */}
      <div className="flex h-10 items-center justify-between border-b border-slate-200/80 bg-slate-100/80 px-4">
        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-full bg-rose-400/60 border border-rose-300/40" />
          <span className="h-3 w-3 rounded-full bg-amber-400/60 border border-amber-300/40" />
          <span className="h-3 w-3 rounded-full bg-emerald-400/60 border border-emerald-300/40" />
        </div>

        <div className={cn("text-xs font-mono text-slate-500 font-medium", jetbrainsMono.className)}>
          ~/cortex/settings/security.ts
        </div>

        <div className={cn("hidden sm:flex items-center gap-1.5 text-[11px] font-mono text-slate-400", jetbrainsMono.className)}>
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          <span>security // auth</span>
        </div>
      </div>

      {/* Task 1 & 2: Change Password Form Body */}
      <div className="p-6 sm:p-8 space-y-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <KeyRound className="h-5 w-5 text-primary" />
            <h2 className="text-xl font-bold tracking-tight text-[#082B63]">
              Change Password
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-500">
            Ensure your account is using a strong, unique password to stay protected.
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
          {/* Current Password Field */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label htmlFor="currentPassword" className="text-xs font-semibold text-slate-700">
                Current Password
              </Label>
            </div>
            <div className="relative">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                <Lock className="h-4 w-4" />
              </div>
              <Input
                id="currentPassword"
                type={showCurrentPassword ? "text" : "password"}
                placeholder="Enter current password"
                autoComplete="current-password"
                disabled={isSubmitting}
                className={cn(
                  "h-11 pl-10 pr-10 text-xs sm:text-sm rounded-xl border-slate-200 bg-white focus:border-primary focus:ring-2 focus:ring-primary/10",
                  errors.currentPassword && "border-rose-400 focus:border-rose-500 focus:ring-rose-100",
                )}
                {...register("currentPassword")}
              />
              <button
                type="button"
                onClick={() => setShowCurrentPassword((prev) => !prev)}
                tabIndex={-1}
                aria-label={showCurrentPassword ? "Hide password" : "Show password"}
                className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                {showCurrentPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {errors.currentPassword && (
              <p className="text-xs font-medium text-rose-500">
                {errors.currentPassword.message}
              </p>
            )}
          </div>

          {/* New Password Field */}
          <div className="space-y-1.5">
            <Label htmlFor="newPassword" className="text-xs font-semibold text-slate-700">
              New Password
            </Label>
            <div className="relative">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                <Lock className="h-4 w-4" />
              </div>
              <Input
                id="newPassword"
                type={showNewPassword ? "text" : "password"}
                placeholder="Enter new password"
                autoComplete="new-password"
                disabled={isSubmitting}
                className={cn(
                  "h-11 pl-10 pr-10 text-xs sm:text-sm rounded-xl border-slate-200 bg-white focus:border-primary focus:ring-2 focus:ring-primary/10",
                  errors.newPassword && "border-rose-400 focus:border-rose-500 focus:ring-rose-100",
                )}
                {...register("newPassword")}
              />
              <button
                type="button"
                onClick={() => setShowNewPassword((prev) => !prev)}
                tabIndex={-1}
                aria-label={showNewPassword ? "Hide password" : "Show password"}
                className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                {showNewPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {errors.newPassword && (
              <p className="text-xs font-medium text-rose-500">
                {errors.newPassword.message}
              </p>
            )}

            {/* Password Strength Indicator */}
            {watchedNewPassword.length > 0 && (
              <div className="mt-2.5 space-y-2 rounded-xl border border-slate-100 bg-slate-50/70 p-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-500">Password strength</span>
                  <span className={cn("font-semibold font-mono", strengthMetrics.textClass, jetbrainsMono.className)}>
                    {strengthMetrics.label}
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                  <div
                    className={cn("h-full transition-all duration-300", strengthMetrics.colorClass)}
                    style={{ width: `${strengthMetrics.percent}%` }}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5 pt-1 text-[11px] text-slate-500">
                  <div className="flex items-center gap-1.5">
                    <span
                      className={cn(
                        "size-3.5 rounded-full flex items-center justify-center text-white text-[9px]",
                        strengthMetrics.hasMinLength ? "bg-emerald-500" : "bg-slate-300",
                      )}
                    >
                      <Check className="size-2.5" />
                    </span>
                    <span>8+ characters</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span
                      className={cn(
                        "size-3.5 rounded-full flex items-center justify-center text-white text-[9px]",
                        strengthMetrics.hasMixedCase ? "bg-emerald-500" : "bg-slate-300",
                      )}
                    >
                      <Check className="size-2.5" />
                    </span>
                    <span>Upper & lower</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span
                      className={cn(
                        "size-3.5 rounded-full flex items-center justify-center text-white text-[9px]",
                        strengthMetrics.hasNumberOrSymbol ? "bg-emerald-500" : "bg-slate-300",
                      )}
                    >
                      <Check className="size-2.5" />
                    </span>
                    <span>Number / Symbol</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Confirm New Password Field */}
          <div className="space-y-1.5">
            <Label htmlFor="confirmPassword" className="text-xs font-semibold text-slate-700">
              Confirm New Password
            </Label>
            <div className="relative">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                <Lock className="h-4 w-4" />
              </div>
              <Input
                id="confirmPassword"
                type={showConfirmPassword ? "text" : "password"}
                placeholder="Confirm your new password"
                autoComplete="new-password"
                disabled={isSubmitting}
                className={cn(
                  "h-11 pl-10 pr-10 text-xs sm:text-sm rounded-xl border-slate-200 bg-white focus:border-primary focus:ring-2 focus:ring-primary/10",
                  errors.confirmPassword && "border-rose-400 focus:border-rose-500 focus:ring-rose-100",
                )}
                {...register("confirmPassword")}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword((prev) => !prev)}
                tabIndex={-1}
                aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {errors.confirmPassword && (
              <p className="text-xs font-medium text-rose-500">
                {errors.confirmPassword.message}
              </p>
            )}
          </div>

          {/* Action Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-3 border-t border-slate-100">
            <div className="flex items-center gap-1.5 text-xs text-slate-500">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              <span>Password updates take effect immediately across all sessions.</span>
            </div>

            <Button
              type="submit"
              disabled={isSubmitting}
              className="h-10 rounded-xl bg-[#0B3F8C] hover:bg-[#082B63] text-white px-5 text-xs sm:text-sm font-semibold shadow-2xs shrink-0 cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  <span>Updating password...</span>
                </>
              ) : (
                <span>Update Password</span>
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
