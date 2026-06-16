"use client";

import Image from "next/image";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

type UserAvatarProps = {
  name: string;
  imageUrl?: string | null;
  size?: "sm" | "md" | "lg";
  className?: string;
  fallbackClassName?: string;
};

const sizeClasses: Record<NonNullable<UserAvatarProps["size"]>, string> = {
  sm: "h-8 w-8",
  md: "h-10 w-10",
  lg: "h-12 w-12",
};

function getInitials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function UserAvatar({
  name,
  imageUrl,
  size = "md",
  className,
  fallbackClassName,
}: UserAvatarProps) {
  return (
    <Avatar
      size={size === "lg" ? "lg" : size === "sm" ? "sm" : "default"}
      className={cn(
        "overflow-hidden border border-[#E9EEF5] bg-[#0B3F8C] text-white ring-2 ring-white shadow-sm",
        sizeClasses[size],
        className,
      )}
    >
      {imageUrl ? (
        <Image
          src={imageUrl}
          alt={name}
          width={96}
          height={96}
          className="h-full w-full object-cover"
        />
      ) : (
        <AvatarFallback
          className={cn(
            "bg-[#0B3F8C] text-xs font-semibold text-white",
            fallbackClassName,
          )}
        >
          {getInitials(name)}
        </AvatarFallback>
      )}
    </Avatar>
  );
}
