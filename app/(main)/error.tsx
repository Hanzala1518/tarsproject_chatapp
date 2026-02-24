"use client";

export default function Error({
  error,
  reset,
}: {
  error: Error;
  reset: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center h-full gap-4">
      <p className="text-gray-500">Something went wrong.</p>
      <button
        onClick={reset}
        className="text-blue-600 underline text-sm focus-visible:ring-2 focus-visible:ring-blue-500 rounded"
      >
        Try again
      </button>
    </div>
  );
}
