
import React, { useState, useEffect, ReactNode } from 'react';
import KeyIcon from './icons/KeyIcon';

// Mock the aistudio object for local development if it doesn't exist.
if (typeof window.aistudio === 'undefined') {
    console.log('Mocking window.aistudio for development.');
    (window as any).aistudio = {
        hasSelectedApiKey: async () => {
          // Change this to `true` to bypass the setup screen in local dev
          return false;
        },
        openSelectKey: async () => { 
          console.log('`openSelectKey` called. In a real environment, a dialog would open.'); 
        },
        // FIX: `getHostUrl` now returns a Promise<string> to match the AIStudio interface.
        getHostUrl: async () => 'mock-host-url',
        // FIX: `getModelQuota` now accepts a model string argument to match the AIStudio interface.
        getModelQuota: async (model: string) => ({}),
    } as AIStudio;
}


interface ApiKeySetupProps {
  children: ReactNode;
}

const ApiKeySetup: React.FC<ApiKeySetupProps> = ({ children }) => {
  const [isKeyReady, setIsKeyReady] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const checkApiKey = async () => {
      setIsLoading(true);
      try {
        const hasKey = await window.aistudio.hasSelectedApiKey();
        setIsKeyReady(hasKey);
      } catch (error) {
        console.error("Error checking for API key:", error);
        setIsKeyReady(false); // Default to false on error
      } finally {
        setIsLoading(false);
      }
    };
    checkApiKey();
  }, []);

  const handleSelectKey = async () => {
    await window.aistudio.openSelectKey();
    // Optimistically assume the user selected a key.
    // The Gemini service will fail if they closed the dialog without selecting,
    // and they can try again by reloading.
    setIsKeyReady(true);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-100">
        <p className="text-gray-500 animate-pulse">Initializing Application...</p>
      </div>
    );
  }

  if (!isKeyReady) {
    return (
        <div className="flex items-center justify-center min-h-screen bg-gray-100 p-4">
            <div className="w-full max-w-lg p-8 space-y-6 bg-white rounded-xl shadow-lg border border-gray-200 text-center">
                <div className="mx-auto flex-shrink-0 flex items-center justify-center h-12 w-12 rounded-full bg-indigo-100">
                    <KeyIcon className="h-6 w-6 text-indigo-600" aria-hidden="true" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900">Google AI API Key Required</h2>
                <p className="text-gray-600">
                    To power the AI agents in this application, you need to select a Google AI API key.
                    Your key is stored securely and is only used to make requests from your browser.
                </p>
                <button
                    onClick={handleSelectKey}
                    className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-4 rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-white focus:ring-indigo-500 transition-all duration-300 shadow-lg hover:shadow-[0_0_20px_theme(colors.indigo.500/50%)]"
                >
                    Select API Key
                </button>
                <p className="text-xs text-gray-500">
                    Project activity may be billable. For more information, see the{' '}
                    <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noopener noreferrer" className="text-indigo-600 hover:underline">
                        Gemini API billing documentation
                    </a>.
                </p>
            </div>
        </div>
    );
  }

  return <>{children}</>;
};

export default ApiKeySetup;
