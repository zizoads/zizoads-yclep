import React, { useState } from 'react';
import SparklesIcon from './icons/SparklesIcon';

interface AdminLoginProps {
  onLoginSuccess: () => void;
}

const ADMIN_PASSWORD = 'yclep_admin_2024'; // A simple, non-production-ready password

const AdminLogin: React.FC<AdminLoginProps> = ({ onLoginSuccess }) => {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === ADMIN_PASSWORD) {
      setError('');
      onLoginSuccess();
    } else {
      setError('Incorrect password. Please try again.');
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-900">
      <div className="w-full max-w-md p-8 space-y-8 bg-gray-800 rounded-lg shadow-lg">
        <div className="text-center">
            <div className="flex items-center justify-center space-x-3 mb-4">
                <SparklesIcon className="w-10 h-10 text-indigo-400" />
                <h1 className="text-3xl font-bold tracking-tight text-white">
                    <span className="text-indigo-400">Y</span>clep
                </h1>
            </div>
            <h2 className="text-xl font-bold text-white">Admin Access</h2>
            <p className="mt-2 text-sm text-gray-400">Please enter the password to continue to the dashboard.</p>
        </div>
        <form className="mt-8 space-y-6" onSubmit={handleLogin}>
          <div className="rounded-md shadow-sm -space-y-px">
            <div>
              <label htmlFor="password-input" className="sr-only">Password</label>
              <input
                id="password-input"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="appearance-none rounded-md relative block w-full px-3 py-3 border border-gray-600 bg-gray-700 text-white placeholder-gray-400 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm"
                placeholder="Password"
              />
            </div>
          </div>

          {error && (
            <p className="text-sm text-red-400 text-center">{error}</p>
          )}

          <div>
            <button
              type="submit"
              className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-indigo-500"
            >
              Sign In
            </button>
          </div>
        </form>
         <div className="text-center">
            <a href="#/site" className="font-medium text-sm text-indigo-400 hover:text-indigo-300">
              &larr; Back to Public Site
            </a>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
