// FIX: Reverted to a default import for React to resolve issues with class component property inheritance (e.g., `this.props`, `this.setState`).
import React from 'react';

interface Props {
  children: React.ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

class ErrorBoundary extends React.Component<Props, State> {
  state: State = {
    hasError: false,
    error: null
  };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error("Uncaught error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="w-full h-screen flex flex-col items-center justify-center bg-gray-100 text-red-600 p-8">
          <h1 className="text-4xl font-bold mb-4">Oops! Something went wrong.</h1>
          <p className="text-lg text-gray-600 mb-6">An unexpected error occurred while trying to render this page.</p>
          <details className="bg-gray-200 p-4 rounded-lg w-full max-w-2xl text-left">
            <summary className="cursor-pointer font-medium text-gray-700">Error Details</summary>
            <pre className="mt-2 text-sm whitespace-pre-wrap text-gray-800">
              {this.state.error && this.state.error.toString()}
              <br />
              {this.state.error?.stack}
            </pre>
          </details>
           <button 
                onClick={() => {
                    this.setState({ hasError: false, error: null });
                    window.location.reload();
                }} 
                className="mt-6 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded"
            >
              Reload Page
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;