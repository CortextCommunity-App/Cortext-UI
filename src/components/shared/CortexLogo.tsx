import Image from "next/image";
import { cn } from "@/lib/utils";

type CortexLogoProps = {
  className?: string;
  textClassName?: string;
  theme?: "brand" | "light";
  size?: "sm" | "md" | "lg";
  variant?: "full" | "icon" | "auth";
  markOnly?: boolean;
};

const sizeStyles = {
  sm: {
    full: { width: 120, height: 36 },
    icon: { width: 32, height: 33 },
    authIcon: "h-8 w-8",
    authTitle: "text-base tracking-[0.26em]",
    authSubtitle: "text-[10px] tracking-[0.24em]",
  },
  md: {
    full: { width: 145, height: 44 },
    icon: { width: 40, height: 41 },
    authIcon: "h-9 w-9",
    authTitle: "text-lg tracking-[0.28em]",
    authSubtitle: "text-[11px] tracking-[0.22em]",
  },
  lg: {
    full: { width: 190, height: 58 },
    icon: { width: 56, height: 57 },
    authIcon: "h-11 w-11",
    authTitle: "text-xl tracking-[0.3em]",
    authSubtitle: "text-xs tracking-[0.24em]",
  },
} as const;

const themeStyles = {
  brand: "bg-transparent shadow-none",
  light:
    "rounded-2xl border border-white/16 bg-white/96 px-3 py-2 shadow-[0_14px_34px_rgba(8,43,99,0.18)] backdrop-blur",
} as const;

const authThemeStyles = {
  brand: {
    title: "text-[#082B63]",
    subtitle: "text-[#F58220]",
    iconShell: "border border-[#DCE6F4] bg-[#F8FBFF]",
  },
  light: {
    title: "text-white",
    subtitle: "text-[#F5A24A]",
    iconShell: "border border-white/18 bg-white/10",
  },
} as const;

export function CortexLogo({
  className,
  textClassName,
  theme = "brand",
  size = "md",
  variant,
  markOnly = false,
}: CortexLogoProps) {
  const resolvedVariant = variant ?? (markOnly ? "icon" : "full");
  const selectedSize = sizeStyles[size];

  if (resolvedVariant === "auth") {
    const authTheme = authThemeStyles[theme];

    return (
      <span className={cn("inline-flex items-center gap-3", className)}>
        <span
          className={cn(
            "flex items-center justify-center rounded-2xl ring-1 ring-inset ring-white/12",
            authTheme.iconShell,
            size === "sm" ? "h-10 w-10" : size === "md" ? "h-12 w-12" : "h-14 w-14",
          )}
        >
          <Image
            src="/Logo_Notext.svg"
            alt="Cortex Community icon"
            width={selectedSize.icon.width}
            height={selectedSize.icon.height}
            className={cn("object-contain", selectedSize.authIcon)}
            priority
          />
        </span>
        <span className={cn("leading-none", textClassName)}>
          <span className={cn("block font-bold", selectedSize.authTitle, authTheme.title)}>
            CORTEX
          </span>
          <span
            className={cn(
              "mt-1 block font-semibold uppercase",
              selectedSize.authSubtitle,
              authTheme.subtitle,
            )}
          >
            COMMUNITY
          </span>
        </span>
      </span>
    );
  }

  const dimensions =
    resolvedVariant === "icon" ? selectedSize.icon : selectedSize.full;

  return (
    <span
      className={cn(
        "inline-flex items-center justify-center",
        themeStyles[theme],
        resolvedVariant === "icon" && theme === "light" ? "rounded-2xl px-2.5 py-2" : null,
        className,
      )}
    >
      <Image
        src={resolvedVariant === "icon" ? "/Logo_Notext.svg" : "/Logo.svg"}
        alt={resolvedVariant === "icon" ? "Cortex Community icon" : "Cortex Community"}
        width={dimensions.width}
        height={dimensions.height}
        className={cn("h-auto object-contain", textClassName)}
        priority={size === "lg"}
      />
    </span>
  );
}
