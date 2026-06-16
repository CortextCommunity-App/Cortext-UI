import { MessagesLoadingSkeleton } from "@/components/loading/MessagesLoadingSkeleton";

export default function MessagesLoading() {
  return (
    <div className="h-[calc(100dvh-112px)] min-h-0 overflow-hidden">
      <MessagesLoadingSkeleton />
    </div>
  );
}
