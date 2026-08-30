"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, EnvelopeSimple, Info, WarningCircle } from "@phosphor-icons/react";
import { useForm } from "react-hook-form";
import { sileo } from "sileo";
import { AuthShell } from "@/components/auth/AuthShell";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  forgotPasswordSchema,
  type ForgotPasswordInput,
} from "@/lib/validations/auth";
import { authService } from "@/services/auth.service";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordInput>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      email: "",
    },
  });

  const onSubmit = handleSubmit(async (values) => {
    setError(null);
    setIsSubmitting(true);

    try {
      await authService.forgotPassword({ email: values.email });
      sileo.success({
        title: "Reset OTP Sent",
        description: `We've sent a 6-digit password reset code to ${values.email}.`,
      });
      router.push(`/reset-password?email=${encodeURIComponent(values.email)}`);
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : "Failed to send reset code. Please verify your email address.";
      setError(msg);
      sileo.error({
        title: "Request Failed",
        description: msg,
      });
    } finally {
      setIsSubmitting(false);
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
            <Link href="/login">
              <ArrowLeft size={18} />
              Back to Login
            </Link>
          </Button>
          <div>
            <h2 className="text-3xl font-black tracking-[-0.06em] text-[#082B63] sm:text-[2.8rem]">
              Forgot your password?
            </h2>
            <p className="mt-2 max-w-xl text-base leading-7 text-[#1F2937]/65">
              Enter your registered email address and we&apos;ll send a 6-digit verification code to reset your password.
            </p>
          </div>
        </div>

        <form noValidate onSubmit={onSubmit} className="space-y-4">
          <Card className="rounded-[24px] border border-[#E9EEF5] bg-[#F8FAFC] py-0 ring-0 shadow-sm">
            <CardContent className="flex items-start gap-4 px-4 py-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-white text-[#0B3F8C] shadow-sm">
                <Info size={18} weight="fill" />
              </div>
              <div>
                <p className="text-sm font-semibold text-[#082B63]">Password Recovery</p>
                <p className="mt-1 text-sm leading-6 text-[#1F2937]/62">
                  You will receive an OTP code to verify your identity and set a new password.
                </p>
              </div>
            </CardContent>
          </Card>

          <div className="space-y-2">
            <Label htmlFor="forgot-email" className="font-semibold text-[#082B63]">
              Email
            </Label>
            <Input
              id="forgot-email"
              type="email"
              {...register("email")}
              placeholder="student@cortex.com"
              className={`h-12 rounded-2xl shadow-sm placeholder:text-[#1F2937]/40 focus:border-[#0B3F8C] focus:ring-[color:rgb(11_63_140_/_0.16)] ${
                errors.email ? "border-[#F58220]" : "border-[#E9EEF5]"
              }`}
            />
            {errors.email ? (
              <p className="text-sm text-[#F58220]">{errors.email.message}</p>
            ) : null}
          </div>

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
            <EnvelopeSimple size={18} />
            {isSubmitting ? "Sending OTP..." : "Send Reset OTP"}
          </Button>

          <p className="text-sm text-[#1F2937]/62">
            Remembered your password?{" "}
            <Link href="/login" className="font-semibold text-[#0B3F8C] hover:text-[#082B63]">
              Back to Login
            </Link>
          </p>
        </form>
      </div>
    </AuthShell>
  );
}
