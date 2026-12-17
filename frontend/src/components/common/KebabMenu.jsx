import React, { useState, useRef, useEffect } from 'react';
import SvgIcon from './SvgIcon';

export function KebabMenu({ items = [], align = 'right' }) {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef(null);

  // Close dropdown on outside click or Escape key
  useEffect(() => {
    if (!isOpen) return;

    const handleOutsideClick = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  return (
    <div className="relative inline-block text-left" ref={menuRef}>
      {/* 32x32px visual Kebab Button with 44px touch-manipulation hit target */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Row actions"
        aria-haspopup="menu"
        aria-expanded={isOpen}
        className="relative w-8 h-8 flex items-center justify-center rounded-lg text-stone-400 hover:text-stone-700 hover:bg-stone-100 active:bg-stone-200 active:scale-95 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-copper touch-manipulation after:absolute after:-inset-1.5"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
          <circle cx="12" cy="5" r="2" />
          <circle cx="12" cy="12" r="2" />
          <circle cx="12" cy="19" r="2" />
        </svg>
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div
          role="menu"
          aria-orientation="vertical"
          className={`absolute z-50 mt-1 min-w-[180px] bg-white rounded-xl border border-[#E7E5E4] shadow-xl py-1.5 focus:outline-none animate-in fade-in zoom-in-95 duration-100 ${
            align === 'right' ? 'right-0 origin-top-right' : 'left-0 origin-top-left'
          }`}
        >
          {items.map((item, index) => {
            if (item.separator) {
              return <div key={`sep-${index}`} className="my-1 border-t border-stone-100" role="separator" />;
            }

            const isDanger = item.danger;

            return (
              <button
                key={item.id || index}
                type="button"
                role="menuitem"
                onClick={() => {
                  setIsOpen(false);
                  item.onClick?.();
                }}
                className={`w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium transition-colors text-left ${
                  isDanger
                    ? 'text-rose-600 hover:bg-rose-50'
                    : 'text-stone-700 hover:bg-stone-50 hover:text-stone-900'
                }`}
              >
                {item.icon && (
                  <SvgIcon
                    name={item.icon}
                    size={14}
                    className={isDanger ? 'text-rose-500' : 'text-stone-400'}
                  />
                )}
                <span className="flex-1 truncate">{item.label}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default KebabMenu;
