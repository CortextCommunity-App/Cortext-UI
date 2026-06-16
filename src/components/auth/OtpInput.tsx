"use client";

import { useRef } from "react";
import { Input } from "@/components/ui/input";

type OtpInputProps = {
  value: string[];
  onChange: (nextValue: string[]) => void;
};

export function OtpInput({ value, onChange }: OtpInputProps) {
  const refs = useRef<Array<HTMLInputElement | null>>([]);

  function updateDigit(index: number, rawValue: string) {
    const nextValue = [...value];
    const digit = rawValue.replace(/\D/g, "").slice(-1);
    nextValue[index] = digit;
    onChange(nextValue);

    if (digit && index < refs.current.length - 1) {
      refs.current[index + 1]?.focus();
    }
  }

  function handleKeyDown(index: number, key: string) {
    if (key === "Backspace" && !value[index] && index > 0) {
      refs.current[index - 1]?.focus();
    }
  }

  return (
    <div className="flex justify-center gap-2 sm:gap-3">
      {value.map((digit, index) => (
        <Input
          key={index}
          ref={(element) => {
            refs.current[index] = element;
          }}
          inputMode="numeric"
          maxLength={1}
          value={digit}
          onChange={(event) => updateDigit(index, event.target.value)}
          onKeyDown={(event) => handleKeyDown(index, event.key)}
          className="h-14 w-14 rounded-2xl border-[#E9EEF5] px-0 text-center text-xl font-bold shadow-sm focus:border-[#0B3F8C] focus:ring-[color:rgb(11_63_140_/_0.16)]"
          aria-label={`OTP digit ${index + 1}`}
        />
      ))}
    </div>
  );
}
