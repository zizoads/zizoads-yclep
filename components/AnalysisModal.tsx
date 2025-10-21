import React from 'react';
import type { AnalysisStatus, AgentStatus } from '../types';
import { ANALYSIS_STAGES } from '../constants';
import CheckCircleIcon from './icons/CheckCircleIcon';
import ClockIcon from './icons/ClockIcon';
import XCircleIcon from './icons/XCircleIcon';

interface AnalysisModalProps {
  isOpen: boolean;
  onClose: () => void;
  analysisStatus: AnalysisStatus;
}

const StageStatusIcon: React.FC<{ status: AgentStatus['status'] }> = ({ status }) => {
    switch (status) {
        case 'completed': return <CheckCircleIcon className="w-6 h-6 text-green-400" />;
        case 'running': return <div className="w-6 h-6"><div className="w-4 h-4 mt-1 ms-1 rounded-full bg-yellow-400 animate-ping"></div></div>;
        case 'failed': return <XCircleIcon className="w-6 h-6 text-red-400" />;
        case 'pending': return <ClockIcon className="w-6 h-6 text-gray-500" />;
        default: return null;
    }
};

const AnalysisModal: React.FC<AnalysisModalProps> = ({ isOpen, onClose, analysisStatus }) => {
  if (!isOpen) return null;

  // FIX: Explicitly type `s` to help the type checker with Object.values
  const isCompleted = Object.values(analysisStatus.stages).every((s: AgentStatus) => s.status === 'completed');
  const hasFailed = Object.values(analysisStatus.stages).some((s: AgentStatus) => s.status === 'failed');

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50">
      <div className="bg-gray-800 rounded-lg shadow-xl p-8 w-full max-w-md">
        <h2 className="text-2xl font-bold text-center text-white mb-2">Analyzing Product</h2>
        <p className="text-center text-gray-400 mb-6 font-semibold">{analysisStatus.productName}</p>
        
        <div className="space-y-4">
          {ANALYSIS_STAGES.map(({ agent, title }) => (
            <div key={agent} className="flex items-center space-x-4 p-3 bg-gray-700/50 rounded-md">
              <StageStatusIcon status={analysisStatus.stages[agent].status} />
              <div>
                <p className="font-medium text-gray-200">{title}</p>
                {analysisStatus.stages[agent].status === 'failed' && (
                  <p className="text-xs text-red-400">{analysisStatus.stages[agent].error}</p>
                )}
              </div>
            </div>
          ))}
        </div>
        
        <div className="mt-8 text-center">
            {isCompleted && (
                 <p className="text-green-400 animate-pulse">Analysis complete! Generating results...</p>
            )}
            {hasFailed && (
                 <button onClick={onClose} className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-6 rounded-md">Close</button>
            )}
            {!isCompleted && !hasFailed && (
                <p className="text-indigo-400 animate-pulse">Yclep AI is at work. Please wait...</p>
            )}
        </div>
      </div>
    </div>
  );
};

export default AnalysisModal;
