"use client";

import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { useTranslation } from "@/providers/TranslationProvider";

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
    <div className="sticky top-0 z-20 flex flex-col gap-3 bg-background/95 py-2 backdrop-blur border-b border-border sm:flex-row sm:items-center sm:justify-between">
      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={onTabChange} className="w-auto">
        <TabsList className="h-8 bg-muted/60 p-0.5 rounded-lg flex items-center">
          {standardTabs.map((tab) => (
            <TabsTrigger
              key={tab.id}
              value={tab.id}
              className="h-7 px-3 text-xs font-medium data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-xs"
            >
              {dict.feed[tab.key as keyof typeof dict.feed] || tab.id}
            </TabsTrigger>
          ))}
          {isInstructor && (
            <TabsTrigger
              value="Needs Attention"
              className="h-7 px-3 text-xs font-medium data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-xs flex items-center gap-1.5"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-red-500 animate-pulse" />
              <span>{dict.feed.needs_attention}</span>
            </TabsTrigger>
          )}
        </TabsList>
      </Tabs>

      {/* Horizontal scrolling Badges */}
      <div className="scrollbar-hide flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
        <Badge
          variant={activeTopic === null ? "default" : "secondary"}
          onClick={() => onTopicChange(null)}
          className={cn(
            "cursor-pointer text-xs font-medium transition-all duration-150 ease-in-out active:scale-[0.96] hover:opacity-90",
            activeTopic !== null && "bg-muted/50 text-muted-foreground hover:bg-muted"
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
                "cursor-pointer text-xs font-medium transition-all duration-150 ease-in-out active:scale-[0.96] hover:opacity-90",
                !isActive && "bg-muted/50 text-muted-foreground hover:bg-muted"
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
