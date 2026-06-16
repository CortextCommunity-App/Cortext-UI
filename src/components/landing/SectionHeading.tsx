type SectionHeadingProps = {
  eyebrow: string;
  title: string;
  description: string;
  align?: "left" | "center";
};

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
}: SectionHeadingProps) {
  const alignment =
    align === "center" ? "mx-auto max-w-3xl text-center" : "max-w-3xl";

  return (
    <div className={alignment}>
      <p className="text-sm font-bold uppercase tracking-[0.24em] text-[#F58220]">
        {eyebrow}
      </p>
      <h2 className="mt-4 text-3xl font-black tracking-[-0.03em] text-[#082B63] md:text-5xl">
        {title}
      </h2>
      <p className="mt-4 text-base leading-7 text-[#1F2937]/72 md:text-lg">
        {description}
      </p>
    </div>
  );
}
