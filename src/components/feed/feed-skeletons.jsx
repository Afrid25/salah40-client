import { Skeleton } from "@/components/ui/skeleton";
import { useText } from "@/lib/hooks";

/** A loading stand-in for one feed card's content, sized to the loaded card so nothing below it jumps when it arrives. */
function Placeholder({ children, className }) {
  const { t } = useText();
  return (
    <div role="status" className={className}>
      <span className="sr-only">{t("loading")}</span>
      {children}
    </div>
  );
}

export const CountsSkeleton = () => (
  <Placeholder className="grid gap-4">
    <Skeleton className="h-8 rounded-lg" />
    <Skeleton className="h-14 rounded-2xl" />
  </Placeholder>
);

/** The size of the hero notice; older notices arrive below it, after the page's own scroll position. */
export const NoticesSkeleton = () => (
  <Placeholder>
    <Skeleton className="h-52 rounded-2xl md:h-40" />
  </Placeholder>
);

export const FundsSkeleton = () => (
  <Placeholder className="grid gap-3 md:grid-cols-2">
    <Skeleton className="h-47 rounded-xl md:h-50" />
    <Skeleton className="h-47 rounded-xl md:h-50" />
  </Placeholder>
);

export const WeeklyReportsSkeleton = () => (
  <Placeholder>
    <Skeleton className="h-44 rounded-xl md:h-25" />
  </Placeholder>
);
