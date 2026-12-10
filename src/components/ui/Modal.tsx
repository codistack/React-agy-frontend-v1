import React, { createContext, use, useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

interface ModalContextValue {
  onClose: () => void;
  titleId: string;
}

const ModalContext = createContext<ModalContextValue | null>(null);

function useModalContext(): ModalContextValue {
  const ctx = use(ModalContext);
  if (!ctx) {
    throw new Error('Modal compound components must be rendered inside <Modal>');
  }
  return ctx;
}

type ModalSize = 'sm' | 'md' | 'lg' | 'xl' | '2xl';

const SIZE_CLASSES: Record<ModalSize, string> = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-lg',
  xl: 'max-w-2xl',
  '2xl': 'max-w-4xl',
};

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  size?: ModalSize;
  children: React.ReactNode;
}

/**
 * Accessible compound Modal dialog with Escape-key support, backdrop dismissal, and scroll containment.
 */
export const Modal: React.FC<ModalProps> = ({ isOpen, onClose, size = 'md', children }) => {
  const titleId = useId();
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onCloseRef.current();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return createPortal(
    <ModalContext value={{ onClose, titleId }}>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
      >
        <div
          className="absolute inset-0 bg-slate-950/60 dark:bg-slate-950/80 backdrop-blur-sm transition-opacity"
          onClick={onClose}
          aria-hidden="true"
        />
        <div
          className={`glass-panel w-full ${SIZE_CLASSES[size]} max-h-[90vh] overflow-y-auto overscroll-contain rounded-2xl p-6 shadow-2xl relative border border-slate-200 dark:border-white/10 z-10 animate-scale-in`}
        >
          {children}
        </div>
      </div>
    </ModalContext>,
    document.body
  );
};

interface ModalHeaderProps {
  children: React.ReactNode;
}

export const ModalHeader: React.FC<ModalHeaderProps> = ({ children }) => {
  const { onClose, titleId } = useModalContext();

  return (
    <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-white/5 mb-6">
      <h2 id={titleId} className="text-lg font-bold text-slate-800 dark:text-white text-balance">
        {children}
      </h2>
      <button
        type="button"
        onClick={onClose}
        className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-white/5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
        aria-label="Cerrar modal"
      >
        <X className="w-5 h-5" aria-hidden="true" />
      </button>
    </div>
  );
};

interface ModalTitleProps {
  children: React.ReactNode;
  className?: string;
}

export const ModalTitle: React.FC<ModalTitleProps> = ({ children, className = '' }) => {
  const { titleId } = useModalContext();
  return (
    <h2 id={titleId} className={`text-lg font-bold text-slate-800 dark:text-white text-balance ${className}`}>
      {children}
    </h2>
  );
};

interface ModalFooterProps {
  children: React.ReactNode;
  className?: string;
}

export const ModalFooter: React.FC<ModalFooterProps> = ({ children, className = '' }) => (
  <div className={`flex items-center justify-end gap-3 pt-4 border-t border-slate-200 dark:border-white/5 mt-6 ${className}`}>
    {children}
  </div>
);
