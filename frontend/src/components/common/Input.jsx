import React, { useState, useId } from 'react';
import SvgIcon from './SvgIcon';

export function Input({
  label,
  name,
  id,
  type = 'text',
  value,
  onChange,
  placeholder,
  required = false,
  error,
  helperText,
  icon,
  iconRight,
  disabled = false,
  className = '',
  rows = 3,
  options = [], // For select input
  step,
  min,
  max,
  inputMode,
}) {
  const [showPassword, setShowPassword] = useState(false);
  const reactGeneratedId = useId();
  const inputId = id || name || reactGeneratedId;
  const errorId = `${inputId}-error`;
  const helperId = `${inputId}-helper`;

  const isPassword = type === 'password';
  const effectiveType = isPassword ? (showPassword ? 'text' : 'password') : type;

  const baseInputStyles = `w-full px-3.5 py-2.5 text-sm bg-white border rounded-lg transition-all text-stone-900 placeholder-stone-400 focus:outline-none focus:ring-2 ${
    error
      ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-200 bg-rose-50/20'
      : 'border-stone-300 focus:border-brand-teal focus:ring-brand-teal/20'
  } ${disabled ? 'bg-stone-100 text-stone-500 cursor-not-allowed' : ''}`;

  return (
    <div className={`space-y-1.5 ${className}`}>
      {label && (
        <label htmlFor={inputId} className="block text-xs font-semibold text-stone-700 cursor-pointer">
          {label}
          {required && <span className="text-red-600 ml-0.5 font-bold">*</span>}
        </label>
      )}

      <div className="relative flex items-center">
        {icon && (
          <div className="absolute left-3 text-stone-400 pointer-events-none">
            <SvgIcon name={icon} size={16} />
          </div>
        )}

        {type === 'textarea' ? (
          <textarea
            id={inputId}
            name={name}
            rows={rows}
            value={value}
            onChange={onChange}
            placeholder={placeholder}
            disabled={disabled}
            required={required}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? errorId : helperText ? helperId : undefined}
            className={`${baseInputStyles} ${icon ? 'pl-9' : ''}`}
          />
        ) : type === 'select' ? (
          <select
            id={inputId}
            name={name}
            value={value}
            onChange={onChange}
            disabled={disabled}
            required={required}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? errorId : helperText ? helperId : undefined}
            className={`${baseInputStyles} ${icon ? 'pl-9' : ''} pr-8 appearance-none bg-no-repeat`}
          >
            {options.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        ) : (
          <input
            id={inputId}
            name={name}
            type={effectiveType}
            inputMode={inputMode || (type === 'number' ? 'decimal' : undefined)}
            value={value}
            onChange={onChange}
            placeholder={placeholder}
            disabled={disabled}
            required={required}
            step={step}
            min={min}
            max={max}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? errorId : helperText ? helperId : undefined}
            className={`${baseInputStyles} ${icon ? 'pl-9' : ''} ${
              isPassword || iconRight ? 'pr-10' : ''
            }`}
          />
        )}

        {/* Password Eye Visibility Toggle */}
        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 text-stone-400 hover:text-stone-700 focus:outline-none p-1 transition-colors"
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? (
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                <line x1="1" y1="1" x2="23" y2="23" />
              </svg>
            ) : (
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
            )}
          </button>
        )}

        {iconRight && !isPassword && (
          <div className="absolute right-3 text-stone-400 pointer-events-none">
            <SvgIcon name={iconRight} size={16} />
          </div>
        )}
      </div>

      {error ? (
        <p id={errorId} className="text-[11.5px] text-rose-600 font-medium">{error}</p>
      ) : helperText ? (
        <p id={helperId} className="text-[11.5px] text-stone-500">{helperText}</p>
      ) : null}
    </div>
  );
}

export default Input;
