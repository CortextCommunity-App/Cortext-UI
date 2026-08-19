import * as React from "react";
import { cn } from "@/lib/utils";

const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.ComponentProps<"textarea">
>(({ className, ...props }, ref) => {
  return (
    <textarea
      ref={ref}
      data-slot="textarea"
      className={cn(
        "flex min-h-[80px] w-full rounded-2xl border border-[var(--color-light-gray)] bg-white px-4 py-3 text-sm text-[var(--color-dark-text)] shadow-sm outline-none transition placeholder:text-[var(--color-section-title)] focus:border-[var(--color-tech-blue)] focus:ring-4 focus:ring-[color:rgb(30_115_190_/_0.12)] disabled:cursor-not-allowed disabled:opacity-50 resize-none",
        className
      )}
      {...props}
    />
  );
});

Textarea.displayName = "Textarea";

export { Textarea };