import React, { useEffect } from 'react';
import { ArrowLeft, X } from 'lucide-react';

export type ModalVariant = 'light' | 'dark' | 'indigo' | 'warm';

interface ResponsiveModalShellProps {
  isOpen?: boolean;
  onClose: () => void;
  onBack?: () => void;
  onCancel?: () => void;
  backLabel?: string;
  cancelLabel?: string;
  hideBack?: boolean;
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  icon?: React.ReactNode;
  headerExtra?: React.ReactNode;
  footer?: React.ReactNode;
  maxWidthClass?: string;
  variant?: ModalVariant;
  closeOnBackdrop?: boolean;
  zIndexClass?: string;
  bodyClassName?: string;
  children: React.ReactNode;
}

const VARIANT_STYLES: Record<
  ModalVariant,
  {
    backdrop: string;
    panel: string;
    header: string;
    title: string;
    subtitle: string;
    backBtn: string;
    cancelBtn: string;
    footer: string;
  }
> = {
  light: {
    backdrop: 'bg-slate-950/65 backdrop-blur-sm',
    panel: 'bg-white border border-slate-200 text-slate-900',
    header: 'bg-slate-50/90 border-b border-slate-200',
    title: 'text-slate-900',
    subtitle: 'text-slate-500',
    backBtn:
      'bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 shadow-xs',
    cancelBtn:
      'bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200',
    footer: 'bg-slate-50/90 border-t border-slate-200',
  },
  warm: {
    backdrop: 'bg-slate-950/65 backdrop-blur-sm',
    panel: 'bg-[#F8F6F2] border border-slate-200 text-slate-900',
    header: 'bg-white/90 border-b border-slate-200',
    title: 'text-slate-900',
    subtitle: 'text-slate-500',
    backBtn:
      'bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 shadow-xs',
    cancelBtn:
      'bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200',
    footer: 'bg-white/90 border-t border-slate-200',
  },
  dark: {
    backdrop: 'bg-slate-950/80 backdrop-blur-md',
    panel: 'bg-slate-900 border border-slate-700/80 text-white',
    header: 'bg-slate-950/70 border-b border-slate-800',
    title: 'text-white',
    subtitle: 'text-slate-400',
    backBtn:
      'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700',
    cancelBtn:
      'bg-rose-950/60 hover:bg-rose-900/70 text-rose-200 border border-rose-800/70',
    footer: 'bg-slate-950/70 border-t border-slate-800',
  },
  indigo: {
    backdrop: 'bg-indigo-950/75 backdrop-blur-md',
    panel: 'bg-[#171238] border border-indigo-500/30 text-white',
    header: 'bg-indigo-950/80 border-b border-indigo-500/25',
    title: 'text-white',
    subtitle: 'text-indigo-200/80',
    backBtn:
      'bg-white/10 hover:bg-white/20 text-white border border-white/15',
    cancelBtn:
      'bg-rose-500/20 hover:bg-rose-500/30 text-rose-100 border border-rose-400/30',
    footer: 'bg-indigo-950/80 border-t border-indigo-500/25',
  },
};

export const ResponsiveModalShell: React.FC<ResponsiveModalShellProps> = ({
  isOpen = true,
  onClose,
  onBack,
  onCancel,
  backLabel = 'Back',
  cancelLabel = 'Cancel',
  hideBack = false,
  title,
  subtitle,
  icon,
  headerExtra,
  footer,
  maxWidthClass = 'max-w-2xl',
  variant = 'light',
  closeOnBackdrop = true,
  zIndexClass = 'z-50',
  bodyClassName = 'px-4 py-4 sm:px-6 sm:py-5',
  children,
}) => {
  const handleBack = onBack ?? onClose;
  const handleCancel = onCancel ?? onClose;

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleCancel();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, handleCancel]);

  if (!isOpen) return null;

  const styles = VARIANT_STYLES[variant];

  return (
    <div
      className={`fixed inset-0 ${zIndexClass} flex items-center justify-center p-2 sm:p-4 md:p-6 overflow-hidden ${styles.backdrop}`}
      role="dialog"
      aria-modal="true"
      onClick={closeOnBackdrop ? handleCancel : undefined}
    >
      <div
        className={`w-full ${maxWidthClass} max-h-[calc(100dvh-1rem)] sm:max-h-[calc(100dvh-2rem)] flex flex-col overflow-hidden rounded-2xl sm:rounded-3xl shadow-2xl relative ${styles.panel}`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Sticky Responsive Header with Back & Cancel */}
        <div
          className={`shrink-0 flex items-center justify-between gap-2 px-3 py-2.5 sm:px-5 sm:py-3.5 ${styles.header}`}
        >
          <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
            {!hideBack && (
              <button
                type="button"
                onClick={handleBack}
                className={`shrink-0 inline-flex items-center justify-center gap-1.5 min-h-[38px] sm:min-h-[40px] px-2.5 sm:px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold transition-colors active:scale-[0.98] cursor-pointer ${styles.backBtn}`}
                aria-label={backLabel}
              >
                <ArrowLeft className="w-4 h-4 shrink-0" />
                <span>{backLabel}</span>
              </button>
            )}

            {icon && <div className="shrink-0 hidden xs:block sm:block">{icon}</div>}

            {(title || subtitle) && (
              <div className="min-w-0 flex-1">
                {title && (
                  <div
                    className={`text-sm sm:text-base font-extrabold leading-tight truncate ${styles.title}`}
                  >
                    {title}
                  </div>
                )}
                {subtitle && (
                  <div
                    className={`text-[11px] sm:text-xs font-medium leading-tight truncate mt-0.5 ${styles.subtitle}`}
                  >
                    {subtitle}
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {headerExtra}
            <button
              type="button"
              onClick={handleCancel}
              className={`inline-flex items-center justify-center gap-1.5 min-h-[38px] sm:min-h-[40px] px-2.5 sm:px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold transition-colors active:scale-[0.98] cursor-pointer ${styles.cancelBtn}`}
              aria-label={cancelLabel}
            >
              <X className="w-4 h-4 shrink-0" />
              <span>{cancelLabel}</span>
            </button>
          </div>
        </div>

        {/* Scrollable Content Body */}
        <div className={`flex-1 min-h-0 overflow-y-auto overscroll-contain ${bodyClassName}`}>
          {children}
        </div>

        {/* Optional Sticky Footer */}
        {footer && (
          <div className={`shrink-0 px-3.5 py-2.5 sm:px-6 sm:py-3.5 ${styles.footer}`}>
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};
