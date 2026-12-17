import React from 'react';
import SvgIcon from './SvgIcon';

export function Button({
  children,
  type = 'button',
  variant = 'copper',
  size = 'md',
  icon,
  iconRight,
  loading = false,
  disabled = false,
  onClick,
  className = '',
  fullWidth = false,
}) {
  const sizeClasses = {
    xs: 'px-2.5 py-1 text-xs rounded-md',
    sm: 'px-3 py-1.5 text-xs font-semibold rounded-lg',
    md: 'px-4 py-2 text-sm font-semibold rounded-lg',
    lg: 'px-5 py-3 text-base font-bold rounded-xl',
  }[size] || 'px-4 py-2 text-sm font-semibold rounded-lg';

  let variantClasses = '';
  switch (variant) {
    case 'copper':
      variantClasses = 'btn-tactile-copper text-white shadow-sm';
      break;
    case 'teal':
      variantClasses = 'btn-tactile-teal text-white shadow-sm';
      break;
    case 'outline':
      variantClasses =
        'bg-white text-stone-700 border border-stone-300 hover:bg-stone-50 active:bg-stone-100 shadow-sm';
      break;
    case 'destructive':
      variantClasses =
        'bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100 active:bg-rose-200';
      break;
    case 'ghost':
      variantClasses = 'bg-transparent text-stone-600 hover:bg-stone-100 hover:text-stone-900';
      break;
    default:
      variantClasses = 'btn-tactile-copper text-white shadow-sm';
  }

  const isDisabled = disabled || loading;

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={isDisabled}
      className={`inline-flex items-center justify-center gap-2 whitespace-nowrap transition-all select-none focus:outline-none focus:ring-2 focus:ring-brand-copper/40 ${
        fullWidth ? 'w-full' : ''
      } ${sizeClasses} ${variantClasses} ${
        isDisabled ? 'opacity-60 cursor-not-allowed transform-none' : 'cursor-pointer'
      } ${className}`}
    >
      {loading ? (
        <SvgIcon name="refresh" size={16} className="animate-spin" />
      ) : icon ? (
        <SvgIcon name={icon} size={16} />
      ) : null}

      {children}

      {!loading && iconRight ? <SvgIcon name={iconRight} size={16} /> : null}
    </button>
  );
}

export default Button;
