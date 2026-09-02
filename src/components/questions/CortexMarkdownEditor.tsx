"use client";

import dynamic from "next/dynamic";
import { cn } from "@/lib/utils";
import "@uiw/react-md-editor/markdown-editor.css";
import "@uiw/react-markdown-preview/markdown.css";

const MDEditor = dynamic(() => import("@uiw/react-md-editor"), {
  ssr: false,
});

type CortexMarkdownEditorProps = {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  minHeight?: number;
  label?: string;
  description?: string;
  error?: string;
  tips?: string[];
  className?: string;
  mode?: "full" | "compact";
};

function EditorBody({
  value,
  onChange,
  placeholder,
  minHeight = 320,
}: Pick<
  CortexMarkdownEditorProps,
  "value" | "onChange" | "placeholder" | "minHeight"
>) {
  return (
    <div data-color-mode="light" className="cortex-md-editor">
      <MDEditor
        value={value}
        onChange={(nextValue) => onChange(nextValue ?? "")}
        preview="edit"
        height={minHeight}
        visibleDragbar={false}
        textareaProps={{ placeholder }}
        style={{ border: "none", boxShadow: "none" }}
      />
    </div>
  );
}

export function CortexMarkdownEditor({
  value,
  onChange,
  placeholder = `Describe your question clearly...

What did you try?

\`\`\`js
const token = localStorage.getItem("token");
\`\`\``,
  minHeight = 320,
  label,
  description,
  error,
  tips = [],
  className,
  mode = "full",
}: CortexMarkdownEditorProps) {
  const showHeader =
    mode === "full" || Boolean(label || description || error || tips.length > 0);

  return (
    <div className={cn("space-y-3", className)}>
      {showHeader ? (
        <div className="space-y-3">
          {label || description ? (
            <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
              <div className="space-y-2">
                {label ? (
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-semibold uppercase tracking-[0.28em] text-[#082B63]">
                      {label}
                    </h3>
                    <span className="inline-flex items-center rounded-lg bg-slate-100 border border-slate-200 px-2 py-0.5 text-[11px] font-mono font-medium text-slate-600">
                      Optional
                    </span>
                    <span className="inline-flex items-center rounded-lg bg-[#EAF2FF] border border-blue-200/60 px-2 py-0.5 text-[11px] font-semibold text-[#0B3F8C]">
                      Markdown supported
                    </span>
                  </div>
                ) : null}
                {description ? (
                  <p className="max-w-2xl text-sm leading-6 text-[#1F2937]/70">{description}</p>
                ) : null}
              </div>

              {mode === "full" ? (
                <div className="inline-flex items-center rounded-xl border border-[#E9EEF5] bg-white px-3 py-2 text-xs font-medium text-[#1F2937]/68 shadow-sm">
                  Use triple backticks for code blocks
                </div>
              ) : null}
            </div>
          ) : null}

          {tips.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {tips.map((tip) => (
                <span
                  key={tip}
                  className="rounded-full border border-[#E9EEF5] bg-white px-3 py-1 text-xs font-medium text-[#082B63] shadow-sm"
                >
                  {tip}
                </span>
              ))}
            </div>
          ) : null}

          {error ? <p className="text-sm font-medium text-[#F58220]">{error}</p> : null}
        </div>
      ) : null}

      <div
        className={cn(
          "overflow-hidden rounded-2xl border border-[#E9EEF5] bg-white shadow-sm transition focus-within:border-[#0B3F8C] focus-within:shadow-md",
          mode === "compact" && "shadow-sm",
        )}
      >
        <EditorBody
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          minHeight={minHeight}
        />
      </div>
    </div>
  );
}
