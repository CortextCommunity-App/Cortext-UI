"use client";

import { CortexMarkdownEditor } from "@/components/questions/CortexMarkdownEditor";

type MarkdownEditorFieldProps = {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  height?: number;
  label?: string;
  helperText?: string;
  badgeText?: string;
};

export function MarkdownEditorField({
  value,
  onChange,
  placeholder,
  height = 320,
  label = "Description",
  helperText = "Explain your problem clearly and include code if needed.",
  badgeText,
}: MarkdownEditorFieldProps) {
  return (
    <CortexMarkdownEditor
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      minHeight={height}
      label={label}
      description={helperText}
      tips={badgeText ? [badgeText, "Use triple backticks for code blocks"] : undefined}
      mode="full"
    />
  );
}
