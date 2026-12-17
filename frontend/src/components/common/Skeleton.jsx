import React from 'react';

/**
 * Primitive skeleton shimmer element
 */
export function Skeleton({ className = '', style = {} }) {
  return (
    <div
      style={style}
      className={`animate-pulse bg-stone-200/70 rounded-md ${className}`}
    />
  );
}

/**
 * Skeleton rows for data tables
 */
export function TableSkeleton({ rows = 5, cols = 6 }) {
  const widths = ['w-3/4', 'w-1/2', 'w-2/3', 'w-4/5', 'w-1/3', 'w-3/5'];

  return (
    <>
      {Array.from({ length: rows }).map((_, rIdx) => (
        <tr key={rIdx} className="border-b border-[#F1F0EF]">
          {Array.from({ length: cols }).map((_, cIdx) => (
            <td key={cIdx} className="py-3.5 px-4">
              <Skeleton
                className={`h-4 ${
                  cIdx === 0
                    ? 'w-40'
                    : widths[(rIdx + cIdx) % widths.length]
                }`}
              />
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}

/**
 * Card skeleton for Dashboard KPI cards or summary tiles
 */
export function CardSkeleton({ count = 4 }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="bg-white border border-[#E7E5E4] rounded-2xl p-5 shadow-xs space-y-3"
        >
          <div className="flex items-center justify-between">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-7 w-7 rounded-lg" />
          </div>
          <Skeleton className="h-8 w-32" />
          <Skeleton className="h-3 w-40" />
        </div>
      ))}
    </div>
  );
}

/**
 * Bar chart skeleton
 */
export function ChartSkeleton() {
  const heights = ['h-24', 'h-36', 'h-28', 'h-44', 'h-32', 'h-48', 'h-40'];
  return (
    <div className="h-56 flex items-end justify-between gap-3 pt-8 pb-1 px-4">
      {heights.map((h, i) => (
        <div key={i} className="flex-1 flex flex-col items-center gap-2">
          <Skeleton className={`w-full max-w-[36px] ${h} rounded-t-lg`} />
          <Skeleton className="h-3 w-8" />
        </div>
      ))}
    </div>
  );
}

export default Skeleton;
