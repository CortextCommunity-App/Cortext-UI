"use client";

import { CortexMarkdownEditor } from "@/components/questions/CortexMarkdownEditor";

type MarkdownEditorProps = {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  height?: number;
};

export function MarkdownEditor({
  value,
  onChange,
  placeholder = "Describe your question",
  height = 320,
}: MarkdownEditorProps) {
  return (
    <CortexMarkdownEditor
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      minHeight={height}
      mode="compact"
    />
  );
}
