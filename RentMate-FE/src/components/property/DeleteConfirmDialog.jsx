import React from 'react';
import Button from '../common/Button';

/**
 * DeleteConfirmDialog - Reusable confirmation dialog for delete actions
 * 
 * @param {boolean} isOpen - Whether dialog is open
 * @param {Object} item - Item to delete (should have title or name)
 * @param {Function} onConfirm - Handler when confirmed
 * @param {Function} onCancel - Handler when cancelled
 * @param {string} title - Dialog title
 * @param {string} message - Confirmation message
 */
const DeleteConfirmDialog = ({
    isOpen,
    item,
    onConfirm,
    onCancel,
    title = 'Confirm Delete',
    message = 'Are you sure you want to delete this item? This action cannot be undone.'
}) => {
    if (!isOpen) return null;

    const itemName = item?.title || item?.name || 'this item';

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
                <div className="flex items-center mb-4">
                    <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center mr-4">
                        <svg className="w-6 h-6 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                        </svg>
                    </div>
                    <div>
                        <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
                    </div>
                </div>

                <p className="text-gray-600 mb-2">{message}</p>
                <p className="text-sm text-gray-500 mb-6">
                    <strong>Item:</strong> {itemName}
                </p>

                <div className="flex gap-3">
                    <Button
                        onClick={onCancel}
                        variant="outline"
                        className="flex-1"
                    >
                        Cancel
                    </Button>
                    <Button
                        onClick={onConfirm}
                        className="flex-1 bg-red-600 hover:bg-red-700"
                    >
                        Delete
                    </Button>
                </div>
            </div>
        </div>
    );
};

export default DeleteConfirmDialog;
