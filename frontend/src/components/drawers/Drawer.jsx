import React, { useState, useEffect, useRef } from 'react';
import Button from '../common/Button';
import SvgIcon from '../common/SvgIcon';

export function Drawer({
  isOpen,
  onClose,
  title,
  subtitle,
  children,
  width = 'max-w-[540px]',
  actions,
  footer,
  onSubmit,
  submitLabel = 'Save Changes',
  submitLoading = false,
  showDefaultActions = true,
  isDirty, // optional boolean or () => boolean
}) {
  const [showDiscardWarning, setShowDiscardWarning] = useState(false);
  const [isRendered, setIsRendered] = useState(isOpen);
  const [isVisible, setIsVisible] = useState(false);
  const panelRef = useRef(null);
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
      }, 200);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  // Reset warning modal state whenever drawer closes
  useEffect(() => {
    if (!isOpen) {
      setShowDiscardWarning(false);
    }
  }, [isOpen]);

  // Check whether form inputs currently hold dirty / unsaved changes
  const checkIsDirty = () => {
    if (typeof isDirty === 'boolean') return isDirty;
    if (typeof isDirty === 'function') return isDirty();

    // DOM fallback inspection if isDirty prop was omitted
    if (panelRef.current) {
      const inputs = panelRef.current.querySelectorAll('input:not([type="hidden"]), textarea, select');
      for (const el of inputs) {
        if (el.type === 'checkbox' || el.type === 'radio') {
          if (el.defaultChecked !== el.checked) return true;
        } else if (el.tagName === 'SELECT') {
          if (el.selectedIndex > 0 && el.value !== '') return true;
        } else {
          const val = el.value?.trim() || '';
          const def = el.defaultValue?.trim() || '';
          if (val !== '' && val !== def) {
            return true;
          }
        }
      }
    }
    return false;
  };

  // Safe dismiss request that guards against losing entered data
  const handleRequestClose = () => {
    if (checkIsDirty()) {
      setShowDiscardWarning(true);
    } else {
      onClose?.();
    }
  };

  // Intercept click on Cancel buttons inside footer or form
  const handlePanelClick = (e) => {
    const button = e.target.closest('button');
    if (button) {
      const isCancelButton =
        button.getAttribute('data-action') === 'cancel' ||
        button.textContent.trim().toLowerCase() === 'cancel';

      if (isCancelButton && checkIsDirty()) {
        e.preventDefault();
        e.stopPropagation();
        setShowDiscardWarning(true);
      }
    }
  };

  // Handle Escape key: if warning is open, dismiss warning; else trigger guarded close
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        if (showDiscardWarning) {
          setShowDiscardWarning(false);
        } else {
          handleRequestClose();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, showDiscardWarning, isDirty]);

  // Lock body scroll when drawer is open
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
      className="fixed inset-0 z-50 overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-title"
      aria-describedby={subtitle ? 'drawer-subtitle' : undefined}
    >
      {/* Semi-transparent Dimmed Backdrop Overlay */}
      <div
        className={`fixed inset-0 bg-stone-900/40 backdrop-blur-[2px] transition-opacity duration-200 ease-out ${
          isVisible ? 'opacity-100' : 'opacity-0'
        }`}
        onClick={handleRequestClose}
        aria-hidden="true"
      />

      {/* Slide-In Drawer Panel */}
      <div className="fixed inset-y-0 right-0 flex pl-10 max-w-full">
        <div
          ref={panelRef}
          onClickCapture={handlePanelClick}
          className={`w-screen ${width} bg-white shadow-soft-modal border-l border-surface-border flex flex-col transform transition-transform duration-200 ease-out ${
            isVisible ? 'translate-x-0' : 'translate-x-full'
          }`}
        >
          {/* Drawer Header */}
          <div className="px-7 py-5 border-b border-surface-border flex items-start justify-between flex-shrink-0 bg-white">
            <div className="pr-4 min-w-0 flex-1">
              <h2 id="drawer-title" className="text-lg font-bold text-slate-dark tracking-tight">
                {title}
              </h2>
              {subtitle && (
                <p id="drawer-subtitle" className="text-xs text-stone-500 mt-1 leading-relaxed">
                  {subtitle}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={handleRequestClose}
              className="w-8 h-8 rounded-lg flex items-center justify-center text-stone-400 hover:text-stone-700 hover:bg-stone-100 transition-colors focus:outline-none flex-shrink-0 mt-0.5"
              aria-label="Close drawer"
            >
              <SvgIcon name="x" size={16} />
            </button>
          </div>

          {/* Drawer Scrollable Form Body */}
          <div className="flex-1 overflow-y-auto px-7 py-6 space-y-5">
            {children}
          </div>

          {/* Drawer Sticky Footer Actions */}
          {(footerContent || showDefaultActions) && (
            <div className="px-7 py-4 border-t border-surface-border bg-stone-50/90 flex items-center justify-end gap-3 flex-shrink-0">
              {footerContent || (
                <>
                  <Button
                    variant="outline"
                    size="sm"
                    data-action="cancel"
                    onClick={handleRequestClose}
                  >
                    Cancel
                  </Button>
                  <Button
                    variant="copper"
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

      {/* Unsaved Changes Warning Modal */}
      {showDiscardWarning && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-stone-900/60 backdrop-blur-[2px] animate-in fade-in duration-150"
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="discard-title"
          aria-describedby="discard-desc"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setShowDiscardWarning(false);
            }
          }}
        >
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-stone-200 space-y-4 animate-in zoom-in-95 duration-150">
            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center flex-shrink-0 border border-rose-200 mt-0.5">
                <SvgIcon name="alert-triangle" size={20} />
              </div>
              <div className="min-w-0 flex-1">
                <h3 id="discard-title" className="text-base font-bold text-slate-900">
                  Discard unsaved changes?
                </h3>
                <p id="discard-desc" className="text-xs text-stone-500 mt-1 leading-relaxed">
                  You have entered information that has not been saved yet. If you close this panel now, all changes will be lost.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-stone-100">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowDiscardWarning(false)}
                className="text-xs font-semibold"
                autoFocus
              >
                Keep Editing
              </Button>
              <Button
                variant="danger"
                size="sm"
                onClick={() => {
                  setShowDiscardWarning(false);
                  onClose?.();
                }}
                className="text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white"
              >
                Discard Changes
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Drawer;
