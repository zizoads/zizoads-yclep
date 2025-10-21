
import React, { ReactNode } from 'react';

interface ApiKeySetupProps {
  children: ReactNode;
}

/**
 * The API Key setup has been removed.
 * This component now directly renders its children as the application
 * relies on its internal, self-contained AI "Mastermind" engine.
 */
const ApiKeySetup: React.FC<ApiKeySetupProps> = ({ children }) => {
  return <>{children}</>;
};

export default ApiKeySetup;