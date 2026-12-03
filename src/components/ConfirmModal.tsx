import React from 'react';
import { AlertTriangle, Trash2 } from 'lucide-react';
import { Modal, ModalTitle } from './ui/Modal';

interface ConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title?: string;
  message?: string;
  confirmText?: string;
  cancelText?: string;
}

const ConfirmModal: React.FC<ConfirmModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title = '¿Está seguro de eliminar?',
  message = 'Esta acción es permanente y no se puede deshacer.',
  confirmText = 'Sí, eliminar',
  cancelText = 'Cancelar',
}) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose} size="md">
      {/* Warning Icon Banner */}
      <div className="flex flex-col items-center text-center space-y-4 mb-6">
        <div className="w-14 h-14 rounded-full bg-rose-500/10 text-rose-500 flex items-center justify-center">
          <AlertTriangle className="w-8 h-8" aria-hidden="true" />
        </div>
        <div>
          <ModalTitle>{title}</ModalTitle>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-2 px-1 leading-relaxed text-pretty">
            {message}
          </p>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center justify-center gap-3">
        <button
          type="button"
          onClick={onClose}
          className="flex-1 py-2.5 rounded-xl text-sm font-semibold border border-slate-200 dark:border-white/5 hover:bg-slate-100 dark:hover:bg-white/5 text-slate-600 dark:text-slate-300 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
        >
          {cancelText}
        </button>

        <button
          type="button"
          onClick={() => {
            onConfirm();
            onClose();
          }}
          className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-sm font-semibold shadow-lg shadow-rose-600/20 active:scale-95 transition-[background-color,transform] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-slate-900"
        >
          <Trash2 className="w-4 h-4" aria-hidden="true" />
          {confirmText}
        </button>
      </div>
    </Modal>
  );
};

export default ConfirmModal;
