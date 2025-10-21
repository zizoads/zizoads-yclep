import React from 'react';
import ExclamationTriangleIcon from './icons/ExclamationTriangleIcon';
import KeyIcon from './icons/KeyIcon';

interface ApiKeyWarningProps {
    onSelectKey: () => void;
}

const ApiKeyWarning: React.FC<ApiKeyWarningProps> = ({ onSelectKey }) => {
    return (
        <div className="bg-yellow-900/50 border-l-4 border-yellow-500 text-yellow-200 p-4 rounded-r-lg" role="alert">
            <div className="flex">
                <div className="py-1">
                    <ExclamationTriangleIcon className="h-6 w-6 text-yellow-500 mr-4" />
                </div>
                <div className="flex-grow">
                    <p className="font-bold">Mastermind AI Offline</p>
                    <p className="text-sm mb-3">
                        To activate the Mastermind's analysis capabilities, you must connect it to the core AI service by selecting a project key. This enables real-time data processing.
                    </p>
                    <div className="flex items-center space-x-4">
                        <button
                            onClick={onSelectKey}
                            className="inline-flex items-center px-4 py-2 bg-yellow-600 hover:bg-yellow-700 text-white font-semibold rounded-md text-sm transition-colors"
                        >
                            <KeyIcon className="w-4 h-4 mr-2" />
                            Connect AI Service
                        </button>
                        <a 
                            href="https://ai.google.dev/gemini-api/docs/billing" 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="text-sm font-medium text-yellow-300 hover:underline"
                        >
                            Learn about service requirements
                        </a>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ApiKeyWarning;