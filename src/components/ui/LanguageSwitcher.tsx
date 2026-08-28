"use client";

import * as React from "react";
import { Check, Globe } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/providers/TranslationProvider";
import type { Locale } from "@/dictionaries";
import { cn } from "@/lib/utils";

export const LANGUAGE_OPTIONS = [
  {
    code: "en" as Locale,
    label: "English",
    nativeLabel: "English",
    flag: "🇺🇸",
    displayCode: "EN",
  },
  {
    code: "km" as Locale,
    label: "Khmer",
    nativeLabel: "ខ្មែរ",
    flag: "🇰🇭",
    displayCode: "KM",
  },
] as const;

interface LanguageSwitcherProps {
  className?: string;
  align?: "start" | "center" | "end";
  sideOffset?: number;
}

export function LanguageSwitcher({
  className,
  align = "end",
  sideOffset = 8,
}: LanguageSwitcherProps) {
  const { locale, setLocale } = useTranslation();

  const activeOption =
    LANGUAGE_OPTIONS.find((opt) => opt.code === locale) || LANGUAGE_OPTIONS[0];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className={cn(
            "flex h-9 items-center gap-1.5 rounded-xl px-2.5 text-xs font-semibold text-[#1F2937] transition hover:bg-[#E9EEF5]/60 hover:text-[#0B3F8C] focus-visible:ring-2 focus-visible:ring-[#0B3F8C]/20 sm:text-sm",
            className,
          )}
          aria-label="Select language"
        >
          <Globe className="h-4 w-4 shrink-0 text-[#0B3F8C]" />
          <span>{activeOption.displayCode}</span>
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align={align}
        sideOffset={sideOffset}
        className="w-48 rounded-2xl border-[#E9EEF5] bg-white p-1.5 shadow-lg"
      >
        {LANGUAGE_OPTIONS.map((option) => {
          const isSelected = locale === option.code;

          return (
            <DropdownMenuItem
              key={option.code}
              onClick={() => setLocale(option.code)}
              className={cn(
                "flex cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-sm text-[#082B63] transition hover:bg-[#E9EEF5]/60 hover:text-[#0B3F8C] focus:bg-[#E9EEF5]/60 focus:text-[#0B3F8C]",
                isSelected && "bg-[#E9EEF5]/60 font-medium text-[#0B3F8C]",
              )}
            >
              <div className="flex items-center gap-2">
                <span className="text-base" role="img" aria-label={option.label}>
                  {option.flag}
                </span>
                <span>
                  {option.nativeLabel} ({option.displayCode})
                </span>
              </div>
              {isSelected ? (
                <Check className="h-4 w-4 shrink-0 text-[#0B3F8C]" />
              ) : null}
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/**
 * Submenu variant for embedding directly inside existing DropdownMenus (e.g. user menu).
 */
export function LanguageMenuSub() {
  const { locale, setLocale, dict } = useTranslation();

  const activeOption =
    LANGUAGE_OPTIONS.find((opt) => opt.code === locale) || LANGUAGE_OPTIONS[0];

  return (
    <DropdownMenuSub>
      <DropdownMenuSubTrigger className="flex cursor-pointer items-center rounded-xl px-3 py-2.5 text-sm text-[#082B63] transition hover:bg-[#E9EEF5]/60 hover:text-[#0B3F8C] focus:bg-[#E9EEF5]/60 focus:text-[#0B3F8C]">
        <Globe className="mr-2 h-4 w-4 shrink-0 text-[#0B3F8C]" />
        <span className="flex-1 text-left">{dict.common.language}</span>
        <span className="mr-1 text-xs font-semibold uppercase text-muted-foreground">
          {activeOption.displayCode}
        </span>
      </DropdownMenuSubTrigger>

      <DropdownMenuSubContent className="w-48 rounded-2xl border-[#E9EEF5] bg-white p-1.5 shadow-lg">
        {LANGUAGE_OPTIONS.map((option) => {
          const isSelected = locale === option.code;

          return (
            <DropdownMenuItem
              key={option.code}
              onClick={() => setLocale(option.code)}
              className={cn(
                "flex cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-sm text-[#082B63] transition hover:bg-[#E9EEF5]/60 hover:text-[#0B3F8C] focus:bg-[#E9EEF5]/60 focus:text-[#0B3F8C]",
                isSelected && "bg-[#E9EEF5]/60 font-medium text-[#0B3F8C]",
              )}
            >
              <div className="flex items-center gap-2">
                <span className="text-base" role="img" aria-label={option.label}>
                  {option.flag}
                </span>
                <span>
                  {option.nativeLabel} ({option.displayCode})
                </span>
              </div>
              {isSelected ? (
                <Check className="h-4 w-4 shrink-0 text-[#0B3F8C]" />
              ) : null}
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuSubContent>
    </DropdownMenuSub>
  );
}
