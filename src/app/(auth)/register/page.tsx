"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowLeft,
  ChalkboardTeacher,
  CheckCircle,
  Student,
  WarningCircle,
} from "@phosphor-icons/react";
import { useForm } from "react-hook-form";
import { sileo } from "sileo";
import { AuthShell } from "@/components/auth/AuthShell";
import { OtpInput } from "@/components/auth/OtpInput";
import { PasswordInput } from "@/components/auth/PasswordInput";
import { RoleCard } from "@/components/auth/RoleCard";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { PublicRegistrationRole } from "@/types/auth";
import {
  otpSchema,
  registerAccountSchema,
  roleSchema,
  type OtpInput as OtpSchemaInput,
  type RegisterAccountInput,
  type RoleInput,
} from "@/lib/validations/auth";
import { authService } from "@/services/auth.service";

type RegisterFormState = {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  confirmPassword: string;
  role: PublicRegistrationRole;
};

const initialFormState: RegisterFormState = {
  firstName: "",
  lastName: "",
  email: "",
  password: "",
  confirmPassword: "",
  role: "student",
};

const emptyOtp = ["", "", "", "", "", ""];

export default function RegisterPage() {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState<RegisterFormState>(initialFormState);
  const [otp, setOtp] = useState<string[]>(emptyOtp);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const accountForm = useForm<RegisterAccountInput>({
    resolver: zodResolver(registerAccountSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
    mode: "onSubmit",
  });

  const roleForm = useForm<RoleInput>({
    resolver: zodResolver(roleSchema),
    defaultValues: { role: "student" },
  });

  const otpForm = useForm<OtpSchemaInput>({
    resolver: zodResolver(otpSchema),
    defaultValues: { otp: "" },
  });

  const fullName = useMemo(
    () => `${form.firstName} ${form.lastName}`.trim(),
    [form.firstName, form.lastName]
  );
  const passwordField = accountForm.register("password");
  const confirmPasswordField = accountForm.register("confirmPassword");

  function updateForm<K extends keyof RegisterFormState>(
    key: K,
    value: RegisterFormState[K]
  ) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function handleAccountSubmit(values: RegisterAccountInput) {
    setError(null);
    setForm((current) => ({ ...current, ...values }));
    roleForm.setValue("role", form.role);
    setStep(2);
  }

  async function handleRoleSubmit(values: RoleInput) {
    setError(null);
    const updatedForm = { ...form, role: values.role };
    setForm(updatedForm);
    setIsSubmitting(true);

    try {
      // Connect to Spring Boot API registration
      await authService.register({
        firstName: updatedForm.firstName,
        lastName: updatedForm.lastName,
        email: updatedForm.email,
        password: updatedForm.password,
        role: (updatedForm.role.toUpperCase() as "STUDENT" | "INSTRUCTOR"),
      });

      sileo.success({
        title: "Verification code sent",
        description: `We've sent a 6-digit OTP code to ${updatedForm.email}.`,
      });
      setStep(3);
    } catch (err: unknown) {
      const apiError = err as {
        message?: string;
        data?: { payload?: Record<string, string>; data?: Record<string, string> };
      };
      const validationPayload =
        apiError.data?.payload || apiError.data?.data;
      const validationMessage = validationPayload
        ? Object.entries(validationPayload)
            .map(([field, message]) => `${field}: ${message}`)
            .join("; ")
        : undefined;
      const msg =
        validationMessage ||
        apiError.message ||
        "Registration failed. Please check your details and try again.";

      setError(msg);
      sileo.error({
        title: "Registration Failed",
        description: msg,
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleOtpSubmit(values: OtpSchemaInput) {
    setError(null);
    setIsSubmitting(true);

    try {
      await authService.verifyOtp({
        email: form.email,
        otpCode: values.otp,
      });

      sileo.success({
        title: "Registration complete",
        description: "Your Cortex Community account is verified.",
      });
      setStep(4);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Invalid OTP code. Please try again.";
      setError(msg);
      sileo.error({
        title: "OTP Verification Failed",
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

    try {
      await authService.resendOtp({ email: form.email });
      sileo.info({
        title: "OTP resent",
        description: `A new 6-digit verification code was sent to ${form.email}.`,
      });
    } catch {
      sileo.info({
        title: "OTP resent",
        description: "We refreshed the verification code for your registration flow.",
      });
    }
  }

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
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#E9EEF5] bg-[#F8FAFC] px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-[#0B3F8C]">
              <span>Step {step}</span>
              <span className="text-[#1F2937]/35">/</span>
              <span>4</span>
            </div>
            <h2 className="text-3xl font-black tracking-[-0.06em] text-[#082B63] sm:text-[2.8rem]">
              {step === 1 && "Sign Up!"}
              {step === 2 && "Select Your Role"}
              {step === 3 && "OTP Verification!"}
              {step === 4 && "Registration Complete!"}
            </h2>
            <p className="mt-2 max-w-xl text-base leading-7 text-[#1F2937]/65">
              {step === 1 &&
                "Create your Cortex Community account to start asking questions and learning with others."}
              {step === 2 &&
                "Choose your primary role on Cortex Community."}
              {step === 3 &&
                `Please enter the OTP sent to ${form.email || "your email"}.`}
              {step === 4 &&
                "Your account has been created successfully. You can now sign in with your credentials."}
            </p>
          </div>
        </div>

        {step === 1 ? (
          <form noValidate onSubmit={accountForm.handleSubmit(handleAccountSubmit)} className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="first-name" className="font-semibold text-[#082B63]">First Name</Label>
                <Input
                  id="first-name"
                  {...accountForm.register("firstName")}
                  placeholder="First name"
                  className={`h-12 rounded-2xl shadow-sm placeholder:text-[#1F2937]/40 focus:border-[#0B3F8C] focus:ring-[color:rgb(11_63_140_/_0.16)] ${
                    accountForm.formState.errors.firstName ? "border-[#F58220]" : "border-[#E9EEF5]"
                  }`}
                />
                {accountForm.formState.errors.firstName ? (
                  <p className="text-sm text-[#F58220]">
                    {accountForm.formState.errors.firstName.message}
                  </p>
                ) : null}
              </div>
              <div className="space-y-2">
                <Label htmlFor="last-name" className="font-semibold text-[#082B63]">Last Name</Label>
                <Input
                  id="last-name"
                  {...accountForm.register("lastName")}
                  placeholder="Last name"
                  className={`h-12 rounded-2xl shadow-sm placeholder:text-[#1F2937]/40 focus:border-[#0B3F8C] focus:ring-[color:rgb(11_63_140_/_0.16)] ${
                    accountForm.formState.errors.lastName ? "border-[#F58220]" : "border-[#E9EEF5]"
                  }`}
                />
                {accountForm.formState.errors.lastName ? (
                  <p className="text-sm text-[#F58220]">
                    {accountForm.formState.errors.lastName.message}
                  </p>
                ) : null}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="register-email" className="font-semibold text-[#082B63]">Email</Label>
              <Input
                id="register-email"
                type="email"
                {...accountForm.register("email")}
                placeholder="name@cortex.com"
                className={`h-12 rounded-2xl shadow-sm placeholder:text-[#1F2937]/40 focus:border-[#0B3F8C] focus:ring-[color:rgb(11_63_140_/_0.16)] ${
                  accountForm.formState.errors.email ? "border-[#F58220]" : "border-[#E9EEF5]"
                }`}
              />
              {accountForm.formState.errors.email ? (
                <p className="text-sm text-[#F58220]">
                  {accountForm.formState.errors.email.message}
                </p>
              ) : null}
            </div>

            <PasswordInput
              id="register-password"
              name={passwordField.name}
              label="Password"
              placeholder="Create a password"
              inputRef={passwordField.ref}
              onChange={passwordField.onChange}
              onBlur={passwordField.onBlur}
              className={
                accountForm.formState.errors.password ? "border-[#F58220]" : undefined
              }
            />
            {accountForm.formState.errors.password ? (
              <p className="-mt-2 text-sm text-[#F58220]">
                {accountForm.formState.errors.password.message}
              </p>
            ) : null}
            <PasswordInput
              id="register-confirm-password"
              name={confirmPasswordField.name}
              label="Confirm Password"
              placeholder="Confirm your password"
              inputRef={confirmPasswordField.ref}
              onChange={confirmPasswordField.onChange}
              onBlur={confirmPasswordField.onBlur}
              className={
                accountForm.formState.errors.confirmPassword ? "border-[#F58220]" : undefined
              }
            />
            {accountForm.formState.errors.confirmPassword ? (
              <p className="-mt-2 text-sm text-[#F58220]">
                {accountForm.formState.errors.confirmPassword.message}
              </p>
            ) : null}

            <Button
              type="submit"
              className="h-12 w-full rounded-2xl bg-[#0B3F8C] font-semibold !text-white shadow-sm transition hover:bg-[#082B63] hover:!text-white"
            >
              Next
            </Button>
          </form>
        ) : null}

        {step === 2 ? (
          <form noValidate onSubmit={roleForm.handleSubmit(handleRoleSubmit)} className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <RoleCard
                title="Student"
                description="Ask questions, answer classmates, save bookmarks, and join challenges."
                icon={Student}
                selected={form.role === "student"}
                onSelect={() => {
                  updateForm("role", "student");
                  roleForm.setValue("role", "student");
                  roleForm.clearErrors("role");
                }}
              />
              <RoleCard
                title="Instructor"
                description="Guide students, answer questions, post announcements, and assign practice questions."
                icon={ChalkboardTeacher}
                selected={form.role === "instructor"}
                onSelect={() => {
                  updateForm("role", "instructor");
                  roleForm.setValue("role", "instructor");
                  roleForm.clearErrors("role");
                }}
              />
            </div>
            {roleForm.formState.errors.role ? (
              <p className="text-sm text-[#F58220]">
                {roleForm.formState.errors.role.message}
              </p>
            ) : null}
            <Button
              type="submit"
              disabled={isSubmitting}
              className="h-12 w-full rounded-2xl bg-[#0B3F8C] font-semibold !text-white shadow-sm transition hover:bg-[#082B63] hover:!text-white"
            >
              {isSubmitting ? "Creating Account..." : "Continue"}
            </Button>
          </form>
        ) : null}

        {step === 3 ? (
          <form noValidate onSubmit={otpForm.handleSubmit(handleOtpSubmit)} className="space-y-4">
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
            <Button
              type="submit"
              disabled={isSubmitting}
              className="h-12 w-full rounded-2xl bg-[#0B3F8C] font-semibold !text-white shadow-sm transition hover:bg-[#082B63] hover:!text-white"
            >
              {isSubmitting ? "Verifying..." : "Verify"}
            </Button>
          </form>
        ) : null}

        {step === 4 ? (
          <Card className="rounded-[30px] border border-[#E9EEF5] bg-[linear-gradient(180deg,#FFFFFF_0%,#F8FAFC_100%)] py-0 ring-0 shadow-sm">
            <CardContent className="space-y-5 px-6 py-6">
              <div className="flex flex-col items-center text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[rgb(11_63_140_/_0.10)] text-[#0B3F8C]">
                  <CheckCircle size={34} weight="fill" />
                </div>
                <span className="mt-4 text-lg font-semibold text-[#082B63]">
                  Account ready
                </span>
              </div>
              <div className="rounded-[28px] border border-[#E9EEF5] bg-white p-4">
                <div className="grid gap-3 sm:grid-cols-3">
                  <div>
                    <p className="text-sm text-[#1F2937]/55">Full Name</p>
                    <p className="mt-1 font-medium text-[#1F2937]">{fullName}</p>
                  </div>
                  <div>
                    <p className="text-sm text-[#1F2937]/55">Email</p>
                    <p className="mt-1 break-all font-medium text-[#1F2937]">{form.email}</p>
                  </div>
                  <div>
                    <p className="text-sm text-[#1F2937]/55">Role</p>
                    <p className="mt-1 font-medium capitalize text-[#1F2937]">
                      {form.role}
                    </p>
                  </div>
                </div>
              </div>
              <Button asChild className="h-12 w-full rounded-2xl bg-[#0B3F8C] font-semibold !text-white shadow-sm transition hover:bg-[#082B63] hover:!text-white">
                <Link href="/login">Proceed to Login</Link>
              </Button>
            </CardContent>
          </Card>
        ) : null}

        {error ? (
          <Card className="rounded-2xl border border-[rgb(245_130_32_/_0.25)] bg-[rgb(245_130_32_/_0.10)] py-0 ring-0">
            <CardContent className="flex items-start gap-3 px-4 py-3 text-sm text-[#B45309]">
              <WarningCircle size={18} weight="fill" className="mt-0.5 shrink-0 text-[#F58220]" />
              {error}
            </CardContent>
          </Card>
        ) : null}

        <p className="text-sm text-[#1F2937]/62">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-[#0B3F8C] hover:text-[#082B63]">
            Sign In
          </Link>
        </p>
      </div>
    </AuthShell>
  );
}
