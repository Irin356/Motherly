import { AlertCircle, Inbox, RefreshCw } from 'lucide-react';

interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
}

export function ErrorState({
  title = 'Unable to load clinical coordination data',
  message,
  onRetry,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-[#F6C8C1] bg-[#FDF0EE] p-5 sm:flex-row sm:items-center"
    >
      <div className="flex items-start gap-3">
        <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#DC5442]" />
        <div>
          <h3 className="text-sm font-semibold text-[#8A2619]">{title}</h3>
          <p className="mt-1 text-xs text-[#A83223]">{message}</p>
        </div>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#E7A298] bg-white px-3 py-1.5 text-xs font-semibold text-[#8A2619] transition hover:bg-[#FFF8F7]"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Retry
        </button>
      )}
    </div>
  );
}

interface EmptyStateProps {
  title: string;
  description: string;
}

export function EmptyState({ title, description }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#D8D0C1] bg-[#FAF8F4] px-6 py-10 text-center">
      <Inbox className="h-8 w-8 text-[#5F8D7E]" />
      <h3 className="mt-3 text-sm font-semibold text-[#15282B]">{title}</h3>
      <p className="mt-1 max-w-md text-xs text-[#52676B]">{description}</p>
    </div>
  );
}

export function DashboardSkeleton() {
  return (
    <div className="space-y-6 animate-pulse" aria-busy="true" aria-label="Loading dashboard">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[1, 2, 3, 4].map((idx) => (
          <div
            key={idx}
            className="h-28 rounded-2xl border border-[#E4DDD0] bg-white p-5"
          >
            <div className="h-3 w-28 rounded bg-[#EFEAE0]" />
            <div className="mt-4 h-7 w-16 rounded bg-[#E4DDD0]" />
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="h-80 rounded-2xl border border-[#E4DDD0] bg-white lg:col-span-2" />
        <div className="h-80 rounded-2xl border border-[#E4DDD0] bg-white" />
      </div>
    </div>
  );
}
