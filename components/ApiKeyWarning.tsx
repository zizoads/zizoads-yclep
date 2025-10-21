import React from 'react';
import ExclamationTriangleIcon from './icons/ExclamationTriangleIcon';

const ApiKeyWarning: React.FC = () => {
    return (
        <div className="bg-yellow-900/50 border-l-4 border-yellow-500 text-yellow-200 p-4 rounded-r-lg" role="alert">
            <div className="flex">
                <div className="py-1">
                    <ExclamationTriangleIcon className="h-6 w-6 text-yellow-500 mr-4" />
                </div>
                <div>
                    <p className="font-bold">AI Service Not Connected</p>
                    <p className="text-sm">
                        The application's API key is not configured. Product analysis features are currently disabled. Please ensure the application environment is set up correctly.
                    </p>
                </div>
            </div>
        </div>
    );
};

export default ApiKeyWarning;
