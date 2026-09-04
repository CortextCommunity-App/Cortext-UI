import Image from "next/image";
import { cn } from "@/lib/utils";

interface CortexLogoIconProps {
  className?: string;
  size?: number | string;
  [key: string]: any;
}

export function CortexLogoIcon({
  className,
  size = 22,
  ...props
}: CortexLogoIconProps) {
  const numericSize = typeof size === "number" ? size : parseInt(String(size), 10) || 22;

  return (
    <Image
      src="/Logo_Notext.svg"
      alt="Cortex Community AI"
      width={numericSize}
      height={numericSize}
      className={cn("shrink-0 object-contain", className)}
      {...props}
    />
  );
}

export default CortexLogoIcon;
