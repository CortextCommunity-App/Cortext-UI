'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { WarningCircle } from '@phosphor-icons/react';
import { sileo } from 'sileo';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { PasswordInput } from '@/components/auth/PasswordInput';
import { loginSchema, type LoginInput } from '@/lib/validations/auth';
import { loginWithApi } from '@/services/auth.service';

export function LoginForm() {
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
      email: '',
      password: '',
    },
  });

  const passwordField = register('password');
  const callbackUrl = searchParams.get('callbackUrl');

  function getSafeRedirectPath(value: string | null) {
    if (!value || !value.startsWith('/') || value.startsWith('//')) {
      return null;
    }
    return value;
  }

  const onSubmit = handleSubmit(async (values) => {
    setIsLoading(true);
    setErrorMessage(null);

    try {
      const response = await loginWithApi({
        email: values.email.trim(),
        password: values.password,
      });

      if (response && response.accessToken) {
        sileo.success({
          title: 'Login successful',
          description: 'Redirecting...',
        });

        const nextPath =
          getSafeRedirectPath(callbackUrl) || response.redirectTo || '/questions';
        router.push(nextPath);
      }
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        (err instanceof Error ? err.message : null) ||
        'Invalid email or password.';

      sileo.error({
        title: 'Login Failed',
        description: message,
      });
      setErrorMessage(message);
    } finally {
      setIsLoading(false);
    }
  });

  return (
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
          {...register('email')}
          className={`h-12 rounded-2xl bg-white shadow-sm placeholder:text-[#1F2937]/40 focus:border-[#0B3F8C] focus:ring-[color:rgb(11_63_140_/_0.16)] ${
            errors.email ? 'border-[#F58220]' : 'border-[#E9EEF5]'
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
        className={errors.password ? 'border-[#F58220]' : undefined}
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
        <div className="flex items-center gap-2.5 rounded-xl border border-red-200 bg-red-50/80 px-4 py-3 text-sm font-medium text-red-700 shadow-sm animate-in fade-in duration-200">
          <WarningCircle size={20} weight="fill" className="shrink-0 text-red-500" />
          <span>{errorMessage}</span>
        </div>
      ) : null}

      <Button
        type="submit"
        disabled={isLoading}
        className="h-12 w-full rounded-2xl bg-[#0B3F8C] font-semibold !text-white shadow-sm transition hover:bg-[#082B63] hover:!text-white"
      >
        {isLoading ? 'Logging in...' : 'Login'}
      </Button>
    </form>
  );
}

export default LoginForm;
