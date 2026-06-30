"use client";

import Link from "next/link";
import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, EnvelopeSimple, Info } from "@phosphor-icons/react";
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

export default function ForgotPasswordPage() {
  const [submittedEmail, setSubmittedEmail] = useState("");
  const [sent, setSent] = useState(false);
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
              Enter your email and we&apos;ll mock a reset OTP flow for now.
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <Card className="rounded-[24px] border border-[#E9EEF5] bg-[#F8FAFC] py-0 ring-0 shadow-sm">
            <CardContent className="flex items-start gap-4 px-4 py-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-white text-[#0B3F8C] shadow-sm">
                <Info size={18} weight="fill" />
              </div>
              <div>
                <p className="text-sm font-semibold text-[#082B63]">Reset access</p>
                <p className="mt-1 text-sm leading-6 text-[#1F2937]/62">
                  We&apos;ll simulate sending a reset OTP so you can continue testing the public auth flow.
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

          <Button
            type="button"
            onClick={handleSubmit((values) => {
              setSubmittedEmail(values.email);
              setSent(true);
              sileo.success({
                title: "Reset OTP sent",
                description: `Mock reset instructions prepared for ${values.email}.`,
              });
            })}
            className="h-12 w-full rounded-2xl bg-[#0B3F8C] font-semibold !text-white shadow-sm transition hover:bg-[#082B63] hover:!text-white"
          >
            <EnvelopeSimple size={18} />
            Send Reset OTP
          </Button>

          {sent ? (
            <Card className="rounded-2xl border border-[#E9EEF5] bg-[#F8FAFC] py-0 ring-0 shadow-sm">
              <CardContent className="px-4 py-4 text-sm leading-6 text-[#1F2937]/65">
                Reset instructions will be sent when backend integration is ready for{" "}
                <span className="font-medium text-[#1F2937]">
                  <span className="break-all">{submittedEmail || "your email"}</span>
                </span>.
              </CardContent>
            </Card>
          ) : null}

          <p className="text-sm text-[#1F2937]/62">
            Remembered your password?{" "}
            <Link href="/login" className="font-semibold text-[#0B3F8C] hover:text-[#082B63]">
              Back to Login
            </Link>
          </p>
        </div>
      </div>
    </AuthShell>
  );
}
