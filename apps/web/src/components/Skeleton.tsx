'use client';

interface JobCardSkeletonProps {
  count?: number;
}

export function JobCardSkeleton({ count = 1 }: JobCardSkeletonProps) {
  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="bg-white border border-[#e8e6e0] rounded-lg p-6 flex flex-col gap-4 animate-pulse"
        >
          {/* Header */}
          <div className="flex justify-between items-start">
            <div className="flex flex-col gap-2">
              <div className="h-6 w-48 bg-[#f0ede6]" />
              <div className="h-4 w-32 bg-[#f0ede6]" />
            </div>
            <div className="h-6 w-16 bg-[#f0ede6] rounded" />
          </div>

          {/* Meta */}
          <div className="flex items-center gap-4">
            <div className="h-4 w-20 bg-[#f0ede6]" />
            <div className="h-4 w-16 bg-[#f0ede6]" />
          </div>

          {/* Actions */}
          <div className="flex gap-3 mt-2">
            <div className="h-10 w-24 bg-[#f0ede6]" />
            <div className="h-10 w-10 bg-[#f0ede6]" />
          </div>
        </div>
      ))}
    </>
  );
}

export function DashboardSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      {Array.from({ length: 4 }).map((_, i) => (
        <div
          key={i}
          className="bg-white p-6 flex items-center justify-between animate-pulse"
        >
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-[#f0ede6] rounded" />
            <div className="flex flex-col gap-2">
              <div className="h-4 w-32 bg-[#f0ede6]" />
              <div className="h-3 w-24 bg-[#f0ede6]" />
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="h-6 w-16 bg-[#f0ede6]" />
            <div className="w-6 h-6 bg-[#f0ede6]" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function CVLabSkeleton() {
  return (
    <div className="flex flex-col gap-8">
      {/* Left side skeleton */}
      <div className="flex flex-col gap-6">
        <div className="bg-white border border-[#e8e6e0] p-8 animate-pulse">
          <div className="h-4 w-32 bg-[#f0ede6] mb-6" />
          <div className="h-10 w-full bg-[#f0ede6] mb-4" />
          <div className="h-6 w-48 bg-[#f0ede6] mb-4" />
          <div className="h-32 w-full bg-[#f0ede6]" />
        </div>

        <div className="bg-white border border-[#e8e6e0] p-8 animate-pulse">
          <div className="h-4 w-40 bg-[#f0ede6] mb-6" />
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div className="h-8 bg-[#f0ede6]" />
            <div className="h-8 bg-[#f0ede6]" />
          </div>
          <div className="h-24 bg-[#f0ede6]" />
        </div>
      </div>

      {/* Right side skeleton - preview */}
      <div className="bg-[#1a1916] p-8 flex-1 animate-pulse">
        <div className="h-4 w-24 bg-white/10 mb-8" />
        <div className="bg-white text-black p-12">
          <div className="h-8 w-48 bg-[#f0ede6] mb-4" />
          <div className="h-4 w-32 bg-[#f0ede6] mb-8" />
          <div className="h-32 w-full bg-[#f0ede6] mb-6" />
          <div className="h-4 w-full bg-[#f0ede6] mb-2" />
          <div className="h-4 w-3/4 bg-[#f0ede6]" />
        </div>
      </div>
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: string;
  title: string;
  description: string;
  action?: { label: string; href?: string; onClick?: () => void };
}) {
  return (
    <div className="py-20 flex flex-col items-center text-center gap-4">
      <span className="material-symbols-outlined text-[48px] text-[#e8e6e0]">{icon}</span>
      <h3 className="text-[16px] font-medium text-[#494740]">{title}</h3>
      <p className="text-[13px] text-[#6b6860] max-w-[300px]">{description}</p>
      {action && (
        action.href ? (
          <a
            href={action.href}
            className="mt-2 text-[11px] font-bold uppercase tracking-widest text-[#1a1916] border-b border-[#1a1916] hover:text-[#494740]"
          >
            {action.label}
          </a>
        ) : (
          <button
            onClick={action.onClick}
            className="mt-2 text-[11px] font-bold uppercase tracking-widest text-[#1a1916] border-b border-[#1a1916] hover:text-[#494740]"
          >
            {action.label}
          </button>
        )
      )}
    </div>
  );
}
