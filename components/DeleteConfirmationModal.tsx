import React from 'react';
import ExclamationTriangleIcon from './icons/ExclamationTriangleIcon';
import { useNotification } from '../contexts/NotificationContext';

interface DeleteConfirmationModalProps {
    productName: string;
    onConfirm: () => string; // Returns a success message
    onCancel: () => void;
}

const DeleteConfirmationModal: React.FC<DeleteConfirmationModalProps> = ({ productName, onConfirm, onCancel }) => {
    const { showNotification } = useNotification();

    const handleConfirm = () => {
        const message = onConfirm();
        showNotification(message, 'success');
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
            <div className="bg-gray-800 rounded-lg shadow-xl p-6 sm:p-8 w-full max-w-md text-center">
                <div className="mx-auto flex-shrink-0 flex items-center justify-center h-12 w-12 rounded-full bg-red-900/50">
                    <ExclamationTriangleIcon className="h-6 w-6 text-red-400" aria-hidden="true" />
                </div>
                <div className="mt-3 text-center sm:mt-5">
                    <h3 className="text-lg leading-6 font-medium text-white" id="modal-title">
                        Delete Product
                    </h3>
                    <div className="mt-2">
                        <p className="text-sm text-gray-400">
                            Are you sure you want to delete <strong className="font-bold text-gray-200">"{productName}"</strong>? This action cannot be undone.
                        </p>
                    </div>
                </div>
                <div className="mt-5 sm:mt-6 flex flex-col sm:flex-row-reverse gap-3">
                    <button
                        type="button"
                        className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-red-600 text-base font-medium text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-red-500 sm:text-sm"
                        onClick={handleConfirm}
                    >
                        Delete
                    </button>
                    <button
                        type="button"
                        className="w-full inline-flex justify-center rounded-md border border-gray-600 shadow-sm px-4 py-2 bg-gray-700 text-base font-medium text-gray-200 hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-indigo-500 sm:text-sm"
                        onClick={onCancel}
                    >
                        Cancel
                    </button>
                </div>
            </div>
        </div>
    );
};

export default DeleteConfirmationModal;