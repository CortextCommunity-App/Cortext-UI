"use client";

import { JetBrains_Mono } from "next/font/google";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { useTranslation } from "@/providers/TranslationProvider";

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

type QuestionFiltersProps = {
  activeTab: string;
  onTabChange: (tab: string) => void;
  activeTopic: string | null;
  onTopicChange: (topic: string | null) => void;
  topics: readonly string[];
  isInstructor?: boolean;
};

const standardTabs = [
  { id: "Latest", key: "latest" },
  { id: "Unanswered", key: "unanswered" },
  { id: "Answered", key: "answered" },
  { id: "Popular", key: "popular" },
] as const;

export function QuestionFilters({
  activeTab,
  onTabChange,
  activeTopic,
  onTopicChange,
  topics,
  isInstructor = false,
}: QuestionFiltersProps) {
  const { dict } = useTranslation();

  return (
    <div className="sticky top-0 z-20 flex flex-col gap-3 bg-[#F8FAFC]/95 py-2.5 backdrop-blur border-b border-slate-200 sm:flex-row sm:items-center sm:justify-between">
      {/* Terminal-Style Sub-Filter Tabs with Active Blue Underlines */}
      <nav className="flex items-center space-x-1 overflow-x-auto scrollbar-hide">
        {standardTabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onTabChange(tab.id)}
              className={cn(
                "flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono font-medium transition-all duration-150 active:scale-[0.98] cursor-pointer whitespace-nowrap border-b-2 rounded-t-lg",
                isActive
                  ? "border-blue-600 text-blue-600 font-bold bg-blue-50/50"
                  : "border-transparent text-slate-500 hover:text-slate-900 hover:bg-slate-100/60",
                jetbrainsMono.className,
              )}
            >
              <span>{dict.feed[tab.key as keyof typeof dict.feed] || tab.id}</span>
            </button>
          );
        })}
        {isInstructor && (
          <button
            type="button"
            onClick={() => onTabChange("Needs Attention")}
            className={cn(
              "flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono font-medium transition-all duration-150 active:scale-[0.98] cursor-pointer whitespace-nowrap border-b-2 rounded-t-lg",
              activeTab === "Needs Attention"
                ? "border-blue-600 text-blue-600 font-bold bg-blue-50/50"
                : "border-transparent text-slate-500 hover:text-slate-900 hover:bg-slate-100/60",
              jetbrainsMono.className,
            )}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-red-500 animate-pulse" />
            <span>{dict.feed.needs_attention}</span>
          </button>
        )}
      </nav>

      {/* Horizontal scrolling Topic Badges */}
      <div className="scrollbar-hide flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
        <Badge
          variant={activeTopic === null ? "default" : "secondary"}
          onClick={() => onTopicChange(null)}
          className={cn(
            "cursor-pointer font-mono text-xs transition-all duration-150 ease-in-out active:scale-[0.96] rounded-md px-2.5 py-0.5",
            activeTopic === null
              ? "bg-orange-500 text-white hover:bg-orange-600 shadow-2xs border-orange-500 font-medium"
              : "bg-slate-100 text-slate-600 border border-slate-200/80 hover:bg-slate-200/70",
            jetbrainsMono.className,
          )}
        >
          {dict.feed.all_topics}
        </Badge>
        {topics.map((topic) => {
          const isActive = activeTopic === topic;
          return (
            <Badge
              key={topic}
              variant={isActive ? "default" : "secondary"}
              onClick={() => onTopicChange(topic)}
              className={cn(
                "cursor-pointer font-mono text-xs transition-all duration-150 ease-in-out active:scale-[0.96] rounded-md px-2.5 py-0.5",
                isActive
                  ? "bg-orange-500 text-white hover:bg-orange-600 shadow-2xs border-orange-500 font-medium"
                  : "bg-slate-100 text-slate-600 border border-slate-200/80 hover:bg-slate-200/70",
                jetbrainsMono.className,
              )}
            >
              {topic}
            </Badge>
          );
        })}
      </div>
    </div>
  );
}
