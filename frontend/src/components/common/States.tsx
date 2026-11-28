import { Loader2 } from "lucide-react";

export function LoadingState({ message = "جاري التحميل..." }: { message?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <Loader2 className="h-10 w-10 animate-spin text-forest" />
      <p className="mt-3 text-sm font-medium text-dark-text/70">{message}</p>
    </div>
  );
}

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
}: {
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className="card-surface mx-auto max-w-lg px-6 py-12 text-center">
      <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-sage-light/40 text-forest">
        <span className="text-2xl">🌿</span>
      </div>
      <h3 className="text-lg font-bold text-forest">{title}</h3>
      {description && <p className="mt-2 text-sm text-dark-text/70">{description}</p>}
      {actionLabel && onAction && (
        <button onClick={onAction} className="btn-primary mt-5">
          {actionLabel}
        </button>
      )}
    </div>
  );
}

export function ErrorState({
  message = "حدث خطأ أثناء تحميل البيانات.",
  onRetry,
}: {
  message?: string;
  onRetry?: () => void;
}) {
  return (
    <div className="rounded-2xl border border-red-200 bg-red-50 px-6 py-8 text-center text-red-800">
      <p className="font-semibold">{message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="mt-4 rounded-xl bg-red-700 px-5 py-2 text-sm font-semibold text-white hover:bg-red-800 transition"
        >
          إعادة المحاولة
        </button>
      )}
    </div>
  );
}
