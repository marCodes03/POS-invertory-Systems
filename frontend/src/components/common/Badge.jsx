import React from 'react';

export function Badge({
  children,
  variant = 'default',
  size = 'md',
  dot = false,
  className = '',
}) {
  const sizeClasses = {
    sm: 'text-[10.5px] px-2 py-0.5',
    md: 'text-xs px-2.5 py-0.5',
    lg: 'text-[13px] px-3 py-1',
  }[size] || 'text-xs px-2.5 py-0.5';

  const variantClasses = {
    // Semantic States
    success: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    in_stock: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    completed: 'bg-emerald-50 text-emerald-800 border-emerald-200',

    warning: 'bg-amber-50 text-amber-800 border-amber-200',
    low_stock: 'bg-amber-50 text-amber-800 border-amber-200',
    pending: 'bg-amber-50 text-amber-800 border-amber-200',

    danger: 'bg-rose-50 text-rose-800 border-rose-200',
    out_of_stock: 'bg-rose-50 text-rose-800 border-rose-200',
    cancelled: 'bg-rose-50 text-rose-800 border-rose-200',

    // Brand Styles
    copper: 'bg-brand-copper-light text-brand-copper-dark border-amber-200',
    teal: 'bg-teal-50 text-brand-teal border-teal-200',
    bean: 'bg-[#4A2E18]/10 text-brand-bean border-[#4A2E18]/20',
    slate: 'bg-gray-800 text-gray-200 border-gray-700',
    default: 'bg-stone-100 text-stone-700 border-stone-200',
  }[variant] || 'bg-stone-100 text-stone-700 border-stone-200';

  const dotColor = {
    success: 'bg-emerald-500',
    in_stock: 'bg-emerald-500',
    completed: 'bg-emerald-500',
    warning: 'bg-amber-500',
    low_stock: 'bg-amber-500',
    pending: 'bg-amber-500',
    danger: 'bg-rose-500',
    out_of_stock: 'bg-rose-500',
    cancelled: 'bg-rose-500',
    copper: 'bg-brand-copper',
    teal: 'bg-brand-teal',
    default: 'bg-stone-400',
  }[variant] || 'bg-stone-400';

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-medium rounded-full border tabular-nums select-none ${sizeClasses} ${variantClasses} ${className}`}
    >
      {dot && <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${dotColor}`} />}
      <span>{children}</span>
    </span>
  );
}

export default Badge;
