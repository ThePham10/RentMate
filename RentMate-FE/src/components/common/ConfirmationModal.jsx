import React from 'react';
import { TrashIcon } from './GeneralIcon';

/**
 * ConfirmationModal - A reusable confirmation modal for destructive actions
 * 
 * Props:
 * - isOpen: boolean - Whether the modal is visible
 * - onConfirm: function - Called when user confirms the action
 * - onCancel: function - Called when user cancels
 * - title: string - Modal title (default: "Are you sure?")
 * - message: string - Modal message
 * - confirmText: string - Confirm button text (default: "Confirm")
 * - cancelText: string - Cancel button text (default: "Cancel")
 * - confirmVariant: 'danger' | 'primary' - Button style (default: 'danger')
 * - isLoading: boolean - Shows loading state on confirm button
 * - icon: ReactNode - Custom icon (default: TrashIcon for danger)
 */
const ConfirmationModal = ({
  isOpen,
  onConfirm,
  onCancel,
  title = 'Are you sure?',
  message = 'This action cannot be undone.',
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  confirmVariant = 'danger',
  isLoading = false,
  icon,
}) => {
  if (!isOpen) return null;

  const confirmButtonClasses =
    confirmVariant === 'danger'
      ? 'bg-rose-600 hover:bg-rose-700 text-white'
      : 'bg-primary-600 hover:bg-primary-700 text-white';

  const iconBgClasses =
    confirmVariant === 'danger' ? 'bg-rose-100' : 'bg-primary-100';

  const iconColorClasses =
    confirmVariant === 'danger' ? 'text-rose-600' : 'text-primary-600';

  const defaultIcon =
    confirmVariant === 'danger' ? (
      <TrashIcon className={`h-6 w-6 ${iconColorClasses}`} />
    ) : null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 transition-opacity"
        onClick={onCancel}
      />
      {/* Modal */}
      <div className="relative bg-white rounded-2xl shadow-xl max-w-sm w-full mx-4 p-6 animate-in fade-in zoom-in-95 duration-200">
        <div className="text-center">
          {/* Icon */}
          {(icon || defaultIcon) && (
            <div
              className={`mx-auto w-12 h-12 rounded-full ${iconBgClasses} flex items-center justify-center mb-4`}
            >
              {icon || defaultIcon}
            </div>
          )}
          <h3 className="text-lg font-semibold text-gray-900 mb-2">{title}</h3>
          <p className="text-sm text-gray-500 mb-6">{message}</p>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={onCancel}
              disabled={isLoading}
              className="flex-1 px-4 py-2.5 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors disabled:opacity-50"
            >
              {cancelText}
            </button>
            <button
              type="button"
              onClick={onConfirm}
              disabled={isLoading}
              className={`flex-1 px-4 py-2.5 text-sm font-medium rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 ${confirmButtonClasses}`}
            >
              {isLoading ? (
                <>
                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                      fill="none"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    />
                  </svg>
                  Processing...
                </>
              ) : (
                confirmText
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConfirmationModal;
