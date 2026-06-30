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
      <CardHeader className="px-4 pt-5 sm:px-6 sm:pt-6 lg:px-8 lg:pt-8">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[var(--color-tech-blue)]">
          Cortex Community
        </p>
        <CardTitle className="mt-4 break-words text-2xl font-semibold tracking-[-0.03em] text-[var(--color-deep-navy)] sm:text-3xl">
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="px-4 pb-5 pt-0 sm:px-6 sm:pb-6 lg:px-8 lg:pb-8">
        <p className="mt-3 max-w-2xl text-base leading-7 text-[var(--color-section-title)]">
          {description}
        </p>
      </CardContent>
    </Card>
  );
}
