"use client";

import type { ComponentType } from "react";
import type { IconProps } from "@phosphor-icons/react";
import { CheckCircle } from "@phosphor-icons/react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type RoleCardProps = {
  title: string;
  description: string;
  icon: ComponentType<IconProps>;
  selected: boolean;
  onSelect: () => void;
};

export function RoleCard({
  title,
  description,
  icon: Icon,
  selected,
  onSelect,
}: RoleCardProps) {
  return (
    <button type="button" onClick={onSelect} className="w-full text-left">
      <Card
        className={cn(
          "rounded-[28px] border py-0 shadow-sm ring-0 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl",
          selected
            ? "border-[#0B3F8C] bg-[rgb(233_238_245_/_0.6)]"
            : "border-[#E9EEF5] bg-white hover:border-[#1E73BE]"
        )}
      >
        <CardContent className="flex items-start gap-4 px-5 py-5 sm:px-6 sm:py-6">
          <div
            className={cn(
              "flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl",
              selected
                ? "bg-[#0B3F8C] text-white"
                : "bg-[#F8FAFC] text-[#0B3F8C]"
            )}
          >
            <Icon size={24} weight={selected ? "fill" : "regular"} />
          </div>
          <div className="flex-1">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-lg font-bold text-[#082B63]">
                {title}
              </h3>
              {selected ? (
                <CheckCircle size={22} weight="fill" className="text-[#0B3F8C]" />
              ) : null}
            </div>
            <p className="mt-2 text-sm leading-6 text-[#1F2937]/66">
              {description}
            </p>
          </div>
        </CardContent>
      </Card>
    </button>
  );
}
