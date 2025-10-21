import React from 'react';
import CodeBracketIcon from './icons/CodeBracketIcon';
import ChevronRightIcon from './icons/ChevronRightIcon';

const SetupGuide: React.FC = () => {

    const Command: React.FC<{ children: React.ReactNode }> = ({ children }) => (
        <code className="block bg-gray-900 p-3 rounded-md text-indigo-300 font-mono text-sm overflow-x-auto border border-gray-700">
            {children}
        </code>
    );

    return (
        <details className="bg-gray-800/50 rounded-xl shadow-lg border border-white/10 group">
            <summary className="p-6 cursor-pointer list-none flex items-center justify-between">
                <div className="flex items-center">
                    <CodeBracketIcon className="w-8 h-8 text-indigo-400 mr-4" />
                    <div>
                        <h3 className="text-xl font-semibold text-white">Connecting to a New GitHub Repository</h3>
                        <p className="text-sm text-gray-400">Link your project to a new GitHub repo to save and version your work.</p>
                    </div>
                </div>
                <ChevronRightIcon className="w-6 h-6 text-gray-400 transition-transform duration-300 group-open:rotate-90" />
            </summary>
            <div className="px-6 pb-6 border-t border-gray-700/50">
                <p className="text-gray-400 mt-5 mb-5">
                    Your project is running, but it needs to be linked to a new GitHub repository to save your work. Follow these simple steps using your terminal.
                </p>
                <div className="space-y-6">
                    <div>
                        <h4 className="font-semibold text-gray-200">Step 1: Create a New Repository on GitHub</h4>
                        <p className="text-sm text-gray-400">Go to GitHub.com and create a new, <span className="font-bold">empty</span> repository. Do not add a README or .gitignore file. After creating it, copy its URL.</p>
                    </div>
                    <div>
                        <h4 className="font-semibold text-gray-200">Step 2: Update Your Project's Remote URL</h4>
                        <p className="text-sm text-gray-400 mb-2">Run the following commands in your project's terminal. First, remove the old link (it's okay if this shows an error).</p>
                        <Command>git remote rm origin</Command>
                        <p className="text-sm text-gray-400 mt-2 mb-2">Next, add the link to your new repository. Replace the placeholder with your actual URL.</p>
                        <Command>git remote add origin https://github.com/your-username/your-new-repo.git</Command>
                    </div>
                    <div>
                        <h4 className="font-semibold text-gray-200">Step 3: Push Your Code to the New Repository</h4>
                        <p className="text-sm text-gray-400 mb-2">Finally, upload your project files to the new repository on GitHub.</p>
                        <Command>git push -u origin main</Command>
                        <p className="text-xs text-gray-500 mt-2">(If that fails, your main branch might be called `master`. Try `git push -u origin master` instead).</p>
                    </div>
                </div>
            </div>
        </details>
    );
};

export default SetupGuide;