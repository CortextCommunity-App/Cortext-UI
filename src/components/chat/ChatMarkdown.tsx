"use client";

import { useState } from "react";
import { Check, Copy, FileText } from "lucide-react";
import { cn } from "@/lib/utils";
import Prism from "prismjs";
import "prismjs/components/prism-clike";
import "prismjs/components/prism-javascript";
import "prismjs/components/prism-typescript";
import "prismjs/components/prism-python";
import "prismjs/components/prism-java";
import "prismjs/components/prism-sql";
import "prismjs/components/prism-json";
import "prismjs/components/prism-bash";
import "prismjs/components/prism-css";
import "prismjs/components/prism-markup";

interface ChatMarkdownProps {
  content: string;
}

const LANGUAGE_ALIASES: Record<string, string> = {
  js: "javascript",
  jsx: "javascript",
  ts: "typescript",
  tsx: "typescript",
  py: "python",
  sh: "bash",
  bash: "bash",
  shell: "bash",
  zsh: "bash",
  java: "java",
  sql: "sql",
  json: "json",
  css: "css",
  html: "markup",
  xml: "markup",
  svg: "markup",
};

function getHighlightedHtml(code: string, language: string): string {
  const cleanLang = (language || "").toLowerCase().trim();
  const grammarLang = LANGUAGE_ALIASES[cleanLang] || cleanLang;
  const grammar = Prism.languages[grammarLang] || Prism.languages.clike || Prism.languages.javascript;

  if (grammar) {
    try {
      return Prism.highlight(code, grammar, grammarLang);
    } catch {
      // Fallback on error
    }
  }

  return code
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function CodeBlock({ code, language }: { code: string; language: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard error
    }
  };

  const highlightedHtml = getHighlightedHtml(code, language);

  return (
    <div className="relative my-3.5 overflow-hidden rounded-2xl border border-slate-200/90 bg-[#F8FAFC] shadow-xs">
      {/* Modern Light Editor Header */}
      <div className="flex h-9 items-center justify-between border-b border-slate-200/80 bg-slate-100/75 px-3.5 backdrop-blur-xs">
        <div className="flex items-center gap-2.5">
          {/* Subtle Window Dots matching Dashboard */}
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-400/80 border border-rose-500/20 shadow-2xs" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80 border border-amber-500/20 shadow-2xs" />
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80 border border-emerald-500/20 shadow-2xs" />
          </div>
          <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#0B3F8C] bg-blue-50/90 border border-blue-200/60 px-2 py-0.5 rounded-md">
            {language || "code"}
          </span>
        </div>

        <button
          type="button"
          onClick={handleCopy}
          className="flex items-center gap-1.5 rounded-lg border border-slate-200/90 bg-white px-2.5 py-1 text-[11px] font-mono text-slate-600 shadow-2xs hover:bg-slate-50 hover:text-[#0B3F8C] transition-colors cursor-pointer"
          title="Copy code to clipboard"
        >
          {copied ? (
            <>
              <Check className="h-3 w-3 text-emerald-600" />
              <span className="font-medium text-emerald-600">Copied!</span>
            </>
          ) : (
            <>
              <Copy className="h-3 w-3 text-slate-500" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>

      {/* Modern Light Code Body with Syntax Coloring */}
      <div className="overflow-x-auto p-4 bg-white/70">
        <pre className="font-mono text-xs sm:text-[13px] leading-relaxed selection:bg-blue-100 selection:text-blue-900 code-highlighter">
          <code dangerouslySetInnerHTML={{ __html: highlightedHtml }} />
        </pre>
      </div>
    </div>
  );
}

export function ChatMarkdown({ content }: ChatMarkdownProps) {
  // Split content by fenced code blocks (```lang\ncode```)
  const codeBlockRegex = /```([a-zA-Z0-9_-]*)\n([\s\S]*?)```/g;
  const parts: Array<{ type: "text" | "code"; language?: string; code?: string; text?: string }> = [];

  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = codeBlockRegex.exec(content)) !== null) {
    if (match.index > lastIndex) {
      parts.push({
        type: "text",
        text: content.slice(lastIndex, match.index),
      });
    }

    parts.push({
      type: "code",
      language: match[1] || "text",
      code: match[2].trimEnd(),
    });

    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < content.length) {
    parts.push({
      type: "text",
      text: content.slice(lastIndex),
    });
  }

  return (
    <div className="space-y-2 text-sm leading-relaxed text-slate-700">
      {parts.map((part, index) => {
        if (part.type === "code" && part.code !== undefined) {
          return (
            <CodeBlock
              key={index}
              code={part.code}
              language={part.language || "text"}
            />
          );
        }

        if (part.text) {
          return <TextBlock key={index} text={part.text} />;
        }

        return null;
      })}
    </div>
  );
}

function TextBlock({ text }: { text: string }) {
  const paragraphs = text.split(/\n\s*\n/);

  return (
    <div className="space-y-2.5">
      {paragraphs.map((para, pIdx) => {
        const trimmed = para.trim();
        if (!trimmed) return null;

        // Headings
        if (trimmed.startsWith("### ")) {
          return (
            <h4
              key={pIdx}
              className="mt-3 text-base font-bold tracking-tight text-[#082B63]"
            >
              <InlineText text={trimmed.slice(4)} />
            </h4>
          );
        }

        if (trimmed.startsWith("## ")) {
          return (
            <h3
              key={pIdx}
              className="mt-4 text-lg font-bold tracking-tight text-[#082B63]"
            >
              <InlineText text={trimmed.slice(3)} />
            </h3>
          );
        }

        if (trimmed.startsWith("# ")) {
          return (
            <h2
              key={pIdx}
              className="mt-4 text-xl font-bold tracking-tight text-[#082B63]"
            >
              <InlineText text={trimmed.slice(2)} />
            </h2>
          );
        }

        // Bullet lists
        const lines = trimmed.split("\n");
        const isBulletList = lines.every(
          (l) => l.trim().startsWith("- ") || l.trim().startsWith("* ")
        );
        if (isBulletList && lines.length > 0) {
          return (
            <ul key={pIdx} className="my-2 list-disc space-y-1 pl-5 text-slate-700">
              {lines.map((line, lIdx) => (
                <li key={lIdx}>
                  <InlineText text={line.trim().replace(/^[-*]\s+/, "")} />
                </li>
              ))}
            </ul>
          );
        }

        // Standard paragraph
        return (
          <p key={pIdx} className="leading-relaxed text-slate-700">
            <InlineText text={trimmed} />
          </p>
        );
      })}
    </div>
  );
}

function InlineText({ text }: { text: string }) {
  // Handle [Source: <filename>, page <X>] citations, `code`, and **bold**
  const tokenRegex = /(\[Source:\s*[^\]]+\]|`[^`]+`|\*\*[^*]+\*\*)/g;
  const elements: React.ReactNode[] = [];

  let lastIdx = 0;
  let match: RegExpExecArray | null;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIdx) {
      elements.push(text.slice(lastIdx, match.index));
    }

    const token = match[0];

    // Citation badge
    if (token.startsWith("[Source:") && token.endsWith("]")) {
      const label = token.slice(8, -1).trim();
      elements.push(
        <span
          key={match.index}
          className="inline-flex items-center gap-1.5 rounded-lg border border-orange-200 bg-orange-50 px-2.5 py-1 font-mono text-xs font-semibold text-orange-700 shadow-2xs"
        >
          <FileText className="h-3.5 w-3.5 text-orange-600 shrink-0" />
          <span>Source: {label}</span>
        </span>
      );
    }
    // Inline code
    else if (token.startsWith("`") && token.endsWith("`")) {
      elements.push(
        <code
          key={match.index}
          className="rounded border border-slate-200 bg-slate-100 px-1.5 py-0.5 font-mono text-[12px] text-blue-700"
        >
          {token.slice(1, -1)}
        </code>
      );
    }
    // Bold
    else if (token.startsWith("**") && token.endsWith("**")) {
      elements.push(
        <strong key={match.index} className="font-semibold text-slate-900">
          {token.slice(2, -2)}
        </strong>
      );
    }

    lastIdx = match.index + token.length;
  }

  if (lastIdx < text.length) {
    elements.push(text.slice(lastIdx));
  }

  return <>{elements}</>;
}

export default ChatMarkdown;
