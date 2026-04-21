interface FeedbackBannerProps {
  status?: string;
  message?: string;
}

export function FeedbackBanner({ status, message }: FeedbackBannerProps) {
  if (!status || !message) {
    return null;
  }

  const isError = status === "error";

  return (
    <div className={`rounded-3xl px-4 py-3 text-sm font-medium ${isError ? "bg-rose-50 text-rose-700" : "bg-emerald-50 text-emerald-700"}`}>
      {message}
    </div>
  );
}
