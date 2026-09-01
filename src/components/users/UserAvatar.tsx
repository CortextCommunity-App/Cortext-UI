"use client";

import { useState } from "react";
import Image from "next/image";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

type UserAvatarProps = {
  name?: string | null;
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

function getInitials(name?: string | null) {
  if (!name || typeof name !== "string") {
    return "U";
  }
  const clean = name.trim();
  if (!clean) return "U";

  const parts = clean.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "U";
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function UserAvatar({
  name,
  imageUrl,
  size = "md",
  className,
  fallbackClassName,
}: UserAvatarProps) {
  const [prevImageUrl, setPrevImageUrl] = useState(imageUrl);
  const [imageError, setImageError] = useState(false);

  if (prevImageUrl !== imageUrl) {
    setPrevImageUrl(imageUrl);
    setImageError(false);
  }

  return (
    <Avatar
      size={size === "lg" ? "lg" : size === "sm" ? "sm" : "default"}
      className={cn(
        "overflow-hidden border border-[#E9EEF5] bg-[#0B3F8C] text-white ring-2 ring-white shadow-sm",
        sizeClasses[size],
        className,
      )}
    >
      {imageUrl && !imageError ? (
        <Image
          src={imageUrl}
          alt={name || "User Avatar"}
          width={96}
          height={96}
          unoptimized
          onError={() => setImageError(true)}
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
