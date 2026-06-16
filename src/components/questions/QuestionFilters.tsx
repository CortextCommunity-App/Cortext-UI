"use client";

import { FunnelSimple, Tag } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

type QuestionFiltersProps = {
  activeTab: string;
  onTabChange: (tab: string) => void;
  activeTopic: string | null;
  onTopicChange: (topic: string | null) => void;
  topics: readonly string[];
};

const tabs = ["Latest", "Unanswered", "Answered", "Popular"] as const;

export function QuestionFilters({
  activeTab,
  onTabChange,
  activeTopic,
  onTopicChange,
  topics,
}: QuestionFiltersProps) {
  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-[#E9EEF5] bg-[#F8FAFC] p-2">
        <div className="flex flex-wrap gap-2">
          {tabs.map((tab) => {
            const isActive = activeTab === tab;

            return (
              <button
                key={tab}
                type="button"
                onClick={() => onTabChange(tab)}
                className={cn(
                  "rounded-xl border px-4 py-2 text-sm font-medium transition-all duration-200 ease-out active:scale-[0.99] motion-reduce:transition-none motion-reduce:transform-none",
                  isActive
                    ? "border-[#0B3F8C] bg-[#0B3F8C] text-white shadow-sm"
                    : "border-[#E9EEF5] bg-white text-[#082B63] hover:bg-[#E9EEF5]/60",
                )}
              >
                {tab}
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-2">
        <div className="inline-flex items-center gap-2 text-sm font-medium text-[#082B63]">
          <FunnelSimple size={16} className="text-[#1E73BE]" />
          Filter by topic
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onTopicChange(null)}
            className={cn(
              "rounded-xl border px-3 py-2 text-sm font-medium transition-all duration-200 ease-out active:scale-[0.99] motion-reduce:transition-none motion-reduce:transform-none",
              activeTopic === null
                ? "border-[#1E73BE] bg-[#1E73BE] text-white shadow-sm"
                : "border-[#E9EEF5] bg-white text-[#1F2937]/75 hover:bg-[#F8FAFC]",
            )}
          >
            <span className="inline-flex items-center gap-1.5">
              <Tag size={14} />
              All Topics
            </span>
          </button>
          {topics.map((topic) => {
            const isActive = activeTopic === topic;

            return (
              <button
                key={topic}
                type="button"
                onClick={() => onTopicChange(topic)}
                className={cn(
                  "rounded-xl border px-3 py-2 text-sm font-medium transition-all duration-200 ease-out active:scale-[0.99] motion-reduce:transition-none motion-reduce:transform-none",
                  isActive
                    ? "border-[#0B3F8C] bg-[#0B3F8C] text-white shadow-sm"
                    : "border-[#E9EEF5] bg-white text-[#1F2937]/75 hover:bg-[#F8FAFC]",
                )}
              >
                {topic}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
