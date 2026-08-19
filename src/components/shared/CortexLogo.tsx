import Image from "next/image";
import { Plus_Jakarta_Sans } from "next/font/google";
import { cn } from "@/lib/utils";

const logoFont = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
});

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
    icon: { width: 30, height: 31 },
    authIcon: "h-8 w-8",
    cortexText: "text-lg",
    communityText: "text-[11px]",
  },
  md: {
    icon: { width: 38, height: 39 },
    authIcon: "h-9 w-9",
    cortexText: "text-xl",
    communityText: "text-xs",
  },
  lg: {
    icon: { width: 48, height: 49 },
    authIcon: "h-11 w-11",
    cortexText: "text-2xl",
    communityText: "text-sm",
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
    subtitle: "text-orange-500",
    iconShell: "border border-[#DCE6F4] bg-[#F8FBFF]",
  },
  light: {
    title: "text-white",
    subtitle: "text-orange-400",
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

  if (resolvedVariant === "icon") {
    return (
      <span
        className={cn(
          "inline-flex items-center justify-center",
          themeStyles[theme],
          theme === "light" ? "rounded-2xl px-2.5 py-2" : null,
          className,
        )}
      >
        <Image
          src="/Logo_Notext.svg"
          alt="Cortex Community icon"
          width={selectedSize.icon.width}
          height={selectedSize.icon.height}
          className={cn("h-auto object-contain", textClassName)}
          priority={size === "lg"}
        />
      </span>
    );
  }

  if (resolvedVariant === "auth") {
    const authTheme = authThemeStyles[theme];

    return (
      <span className={cn("inline-flex items-center gap-3", logoFont.className, className)}>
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
        <span className={cn("flex flex-col leading-none", textClassName)}>
          <span className={cn("font-extrabold tracking-tight", selectedSize.cortexText, authTheme.title)}>
            Cortex
          </span>
          <span
            className={cn(
              "font-semibold uppercase tracking-wider",
              selectedSize.communityText,
              authTheme.subtitle,
            )}
          >
            Community
          </span>
        </span>
      </span>
    );
  }

  return (
    <span
      className={cn(
        "inline-flex items-center gap-2.5",
        logoFont.className,
        themeStyles[theme],
        className,
      )}
    >
      <Image
        src="/Logo_Notext.svg"
        alt="Cortex Community icon"
        width={selectedSize.icon.width}
        height={selectedSize.icon.height}
        className="h-auto shrink-0 object-contain"
        priority={size === "lg"}
      />
      <span className={cn("flex flex-col leading-none", textClassName)}>
        <span className={cn("font-extrabold text-primary tracking-tight", selectedSize.cortexText)}>
          Cortex
        </span>
        <span className={cn("font-semibold text-orange-500 uppercase tracking-wider", selectedSize.communityText)}>
          Community
        </span>
      </span>
    </span>
  );
}
