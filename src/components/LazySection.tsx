import { Suspense } from "react";
import SectionLoader from "../ui/SectionLoader";
import { useInViewOnce } from "../hooks/useInViewOnce";

interface LazySectionProps {
  children: React.ReactNode;
  offset?: string;
}

export default function LazySection({
  children,
  offset = "200px",
}: LazySectionProps) {
  const { ref, isVisible } = useInViewOnce(offset);

  return (
    <div ref={ref}>
      {isVisible && (
        <Suspense fallback={<SectionLoader />}>
          {children}
        </Suspense>
      )}
    </div>
  );
}
