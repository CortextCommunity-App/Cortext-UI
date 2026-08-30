"use client";

import Link from "next/link";
import { Suspense, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, CheckCircle, WarningCircle } from "@phosphor-icons/react";
import { useForm } from "react-hook-form";
import { sileo } from "sileo";
import { AuthShell } from "@/components/auth/AuthShell";
import { OtpInput } from "@/components/auth/OtpInput";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { otpSchema, type OtpInput as OtpSchemaInput } from "@/lib/validations/auth";
import { authService } from "@/services/auth.service";

const emptyOtp = ["", "", "", "", "", ""];

function VerifyOtpContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = searchParams.get("email") || "";

  const [otp, setOtp] = useState<string[]>(emptyOtp);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isVerified, setIsVerified] = useState(false);

  const otpForm = useForm<OtpSchemaInput>({
    resolver: zodResolver(otpSchema),
    defaultValues: { otp: "" },
  });

  async function handleVerify(values: OtpSchemaInput) {
    setError(null);
    setIsSubmitting(true);

    try {
      await authService.verifyOtp({
        email,
        otpCode: values.otp,
      });

      setIsVerified(true);
      sileo.success({
        title: "Account verified",
        description: "Your account is active. Redirecting to login...",
      });
      setTimeout(() => router.push("/login"), 1500);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Invalid OTP verification code.";
      setError(msg);
      sileo.error({
        title: "Verification Failed",
        description: msg,
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleResend() {
    setOtp(emptyOtp);
    setError(null);
    otpForm.setValue("otp", "");
    otpForm.clearErrors("otp");

    if (!email) {
      sileo.error({
        title: "Email missing",
        description: "Please specify an email to receive a new OTP code.",
      });
      return;
    }

    try {
      await authService.resendOtp(email);
      sileo.info({
        title: "OTP resent",
        description: `A new verification code was sent to ${email}.`,
      });
    } catch {
      sileo.info({
        title: "OTP resent",
        description: "We refreshed the verification code for your account.",
      });
    }
  }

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
            OTP Verification
          </h2>
          <p className="mt-2 max-w-xl text-base leading-7 text-[#1F2937]/65">
            {email
              ? `Please enter the 6-digit code sent to ${email}.`
              : "Please enter the 6-digit verification code sent to your email."}
          </p>
        </div>
      </div>

      {!isVerified ? (
        <form noValidate onSubmit={otpForm.handleSubmit(handleVerify)} className="space-y-5">
          <OtpInput
            value={otp}
            onChange={(nextOtp) => {
              setOtp(nextOtp);
              otpForm.setValue("otp", nextOtp.join(""), { shouldValidate: false });
              otpForm.clearErrors("otp");
              setError(null);
            }}
          />
          {otpForm.formState.errors.otp ? (
            <p className="text-center text-sm text-[#F58220]">
              {otpForm.formState.errors.otp.message}
            </p>
          ) : null}

          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={handleResend}
              className="text-sm font-semibold text-[#F58220] hover:text-[#d96f11]"
            >
              Resend code
            </button>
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
            {isSubmitting ? "Verifying..." : "Verify & Continue"}
          </Button>
        </form>
      ) : (
        <Card className="rounded-[30px] border border-[#E9EEF5] bg-[linear-gradient(180deg,#FFFFFF_0%,#F8FAFC_100%)] py-0 ring-0 shadow-sm">
          <CardContent className="space-y-4 px-6 py-6 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[rgb(11_63_140_/_0.10)] text-[#0B3F8C]">
              <CheckCircle size={34} weight="fill" />
            </div>
            <h3 className="text-lg font-semibold text-[#082B63]">
              Account Verified!
            </h3>
            <p className="text-sm text-[#1F2937]/65">
              Your email has been confirmed. You can now log in.
            </p>
            <Button asChild className="h-12 w-full rounded-2xl bg-[#0B3F8C] font-semibold !text-white shadow-sm transition hover:bg-[#082B63] hover:!text-white">
              <Link href="/login">Go to Login</Link>
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

export default function VerifyOtpPage() {
  return (
    <AuthShell>
      <Suspense fallback={<div className="h-64 flex items-center justify-center text-slate-400">Loading...</div>}>
        <VerifyOtpContent />
      </Suspense>
    </AuthShell>
  );
}
