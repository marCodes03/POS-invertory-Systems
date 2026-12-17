import React, { useState, useEffect } from 'react';
import Button from '../common/Button';
import SvgIcon from '../common/SvgIcon';

export function Modal({
  isOpen,
  onClose,
  title,
  subtitle,
  children,
  size = 'md',
  actions,
  footer,
  onSubmit,
  submitLabel = 'Confirm',
  submitVariant = 'copper',
  submitLoading = false,
  showDefaultActions = false,
  showCloseButton = true,
}) {
  const [isRendered, setIsRendered] = useState(isOpen);
  const [isVisible, setIsVisible] = useState(false);
  const footerContent = footer || actions;

  // Handle enter and exit animation lifecycle
  useEffect(() => {
    if (isOpen) {
      setIsRendered(true);
      const raf = requestAnimationFrame(() => {
        setIsVisible(true);
      });
      return () => cancelAnimationFrame(raf);
    } else {
      setIsVisible(false);
      const timer = setTimeout(() => {
        setIsRendered(false);
      }, 150);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  const sizeClasses = {
    sm: 'max-w-sm',
    md: 'max-w-lg',
    lg: 'max-w-2xl',
    xl: 'max-w-4xl',
  }[size] || 'max-w-lg';

  // Close on Escape key
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose?.();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Lock body scroll
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  if (!isRendered) return null;

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      aria-describedby={subtitle ? 'modal-subtitle' : undefined}
    >
      {/* Centered Modal Backdrop */}
      <div
        className={`fixed inset-0 bg-stone-900/50 backdrop-blur-sm transition-opacity duration-150 ease-out ${
          isVisible ? 'opacity-100' : 'opacity-0'
        }`}
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal Dialog Sheet */}
      <div className="flex min-h-full items-center justify-center p-4 text-center">
        <div
          className={`w-full ${sizeClasses} transform overflow-hidden rounded-2xl bg-white text-left align-middle shadow-soft-modal border border-surface-border transition-all duration-150 ease-out ${
            isVisible ? 'scale-100 opacity-100' : 'scale-95 opacity-0'
          }`}
        >
          {/* Header */}
          {(title || showCloseButton) && (
            <div className="px-6 py-4 border-b border-surface-border flex items-center justify-between">
              <div>
                {title && <h3 id="modal-title" className="text-base font-bold text-slate-dark">{title}</h3>}
                {subtitle && <p id="modal-subtitle" className="text-xs text-stone-500 mt-0.5">{subtitle}</p>}
              </div>
              {showCloseButton && (
                <button
                  type="button"
                  onClick={onClose}
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-stone-400 hover:text-stone-700 hover:bg-stone-100 transition-colors focus:outline-none"
                  aria-label="Close dialog"
                >
                  <SvgIcon name="x" size={16} />
                </button>
              )}
            </div>
          )}

          {/* Body Content */}
          <div className="px-6 py-5">{children}</div>

          {/* Footer Actions */}
          {(footerContent || showDefaultActions) && (
            <div className="px-6 py-4 bg-stone-50/80 border-t border-surface-border flex items-center justify-end gap-3">
              {footerContent || (
                <>
                  <Button variant="outline" size="sm" onClick={onClose}>
                    Cancel
                  </Button>
                  <Button
                    variant={submitVariant}
                    size="sm"
                    loading={submitLoading}
                    onClick={onSubmit}
                  >
                    {submitLabel}
                  </Button>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Modal;
