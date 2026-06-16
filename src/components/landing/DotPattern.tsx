"use client";

type DotPatternProps = {
  className?: string;
};

const dotColors = [
  "bg-[#0B3F8C]/18",
  "bg-[#1E73BE]/18",
  "bg-[#6FA8DC]/20",
  "bg-[#F5A24A]/18",
  "bg-[#F58220]/18",
];

export function DotPattern({ className = "" }: DotPatternProps) {
  return (
    <div
      className={`pointer-events-none grid grid-cols-5 gap-2 ${className}`.trim()}
      aria-hidden="true"
    >
      {Array.from({ length: 25 }).map((_, index) => (
        <span
          key={index}
          className={`h-1.5 w-1.5 rounded-full ${dotColors[index % dotColors.length]}`}
        />
      ))}
    </div>
  );
}
