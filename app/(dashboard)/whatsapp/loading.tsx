import { Skeleton } from "@/components/ui/skeleton";

export default function WhatsappLoading() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <Skeleton className="h-7 w-48" />
        <Skeleton className="h-4 w-72" />
      </div>
      <Skeleton className="h-[calc(100svh-9.5rem)] w-full rounded-xl" />
    </div>
  );
}
