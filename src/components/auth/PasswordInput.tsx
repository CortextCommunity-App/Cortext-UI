"use client";

import { useId, useState } from "react";
import { Eye, EyeSlash } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type PasswordInputProps = {
  id?: string;
  label: string;
  name: string;
  value?: string;
  inputRef?: React.Ref<HTMLInputElement>;
  onChange?: React.ChangeEventHandler<HTMLInputElement>;
  autoComplete?: string;
  placeholder?: string;
  className?: string;
  onBlur?: React.FocusEventHandler<HTMLInputElement>;
};

export function PasswordInput({
  id,
  label,
  name,
  value,
  inputRef,
  onChange,
  autoComplete,
  placeholder,
  className,
  onBlur,
}: PasswordInputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="space-y-2">
      <Label htmlFor={inputId} className="font-semibold text-[#082B63]">
        {label}
      </Label>
      <div className="relative">
        <Input
          ref={inputRef}
          id={inputId}
          name={name}
          type={showPassword ? "text" : "password"}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          autoComplete={autoComplete}
          placeholder={placeholder}
          className={`h-12 rounded-2xl border-[#E9EEF5] bg-white pr-12 shadow-sm placeholder:text-[#1F2937]/40 focus:border-[#0B3F8C] focus:ring-[color:rgb(11_63_140_/_0.16)] ${className ?? ""}`.trim()}
        />
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => setShowPassword((current) => !current)}
          className="absolute right-2 top-1/2 h-8 w-8 -translate-y-1/2 rounded-full text-[#1F2937]/50 hover:bg-transparent hover:text-[#0B3F8C]"
          aria-label={showPassword ? "Hide password" : "Show password"}
        >
          {showPassword ? <Eye size={18} /> : <EyeSlash size={18} />}
        </Button>
      </div>
    </div>
  );
}
