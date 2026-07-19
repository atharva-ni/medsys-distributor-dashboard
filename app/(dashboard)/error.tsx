"use client";

import { Button } from "@/components/ui/button";
import { ErrorState } from "@/components/error-state";

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex flex-col items-center gap-4">
      <ErrorState
        title="Something went wrong"
        description={error.message || "An unexpected error occurred."}
      />
      <Button onClick={reset}>Try again</Button>
    </div>
  );
}
