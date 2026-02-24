"use client";

interface LinkPreviewCardProps {
  preview: {
    url: string;
    title?: string;
    description?: string;
    image?: string;
    domain?: string;
  };
}

export function LinkPreviewCard({ preview }: LinkPreviewCardProps) {
  if (!preview.title && !preview.description) return null;

  return (
    <a
      href={preview.url}
      target="_blank"
      rel="noopener noreferrer"
      className="block mt-1.5 border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden max-w-sm hover:bg-accent/50 transition-colors"
      onClick={(e) => e.stopPropagation()}
    >
      {preview.image && (
        <div className="aspect-video overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={preview.image}
            alt={preview.title ?? "Link preview"}
            className="h-full w-full object-cover"
            loading="lazy"
          />
        </div>
      )}
      <div className="px-3 py-2 space-y-0.5">
        {preview.domain && (
          <p className="text-[10px] text-gray-500 dark:text-gray-400 uppercase tracking-wide">
            {preview.domain}
          </p>
        )}
        {preview.title && (
          <p className="text-xs font-semibold text-gray-900 dark:text-gray-100 line-clamp-2">
            {preview.title}
          </p>
        )}
        {preview.description && (
          <p className="text-[11px] text-gray-500 dark:text-gray-400 line-clamp-3">
            {preview.description}
          </p>
        )}
      </div>
    </a>
  );
}
