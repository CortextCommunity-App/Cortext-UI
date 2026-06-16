"use client";

import dynamic from "next/dynamic";
import { cn } from "@/lib/utils";
import "@uiw/react-markdown-preview/markdown.css";

const Markdown = dynamic(
  async () => {
    const mod = await import("@uiw/react-md-editor");
    return mod.default.Markdown;
  },
  { ssr: false },
);

type MarkdownPreviewProps = {
  source: string;
  className?: string;
};

export function MarkdownPreview({ source, className }: MarkdownPreviewProps) {
  return (
    <div
      data-color-mode="light"
      className={cn(
        "cortex-markdown-preview overflow-hidden rounded-2xl border border-[#E9EEF5] bg-white p-5 shadow-sm",
        className,
      )}
    >
      <Markdown source={source} style={{ backgroundColor: "#FFFFFF", color: "#1F2937" }} />
    </div>
  );
}
