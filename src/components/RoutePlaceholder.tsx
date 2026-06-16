import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type RoutePlaceholderProps = {
  title: string;
  description: string;
};

export function RoutePlaceholder({
  title,
  description,
}: RoutePlaceholderProps) {
  return (
    <Card className="rounded-2xl border border-[var(--color-light-gray)] bg-white py-0 shadow-sm ring-0">
      <CardHeader className="px-8 pt-8">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[var(--color-tech-blue)]">
          Cortex Community
        </p>
        <CardTitle className="mt-4 text-3xl font-semibold tracking-[-0.03em] text-[var(--color-deep-navy)]">
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="px-8 pb-8 pt-0">
        <p className="mt-3 max-w-2xl text-base leading-7 text-[var(--color-section-title)]">
          {description}
        </p>
      </CardContent>
    </Card>
  );
}
