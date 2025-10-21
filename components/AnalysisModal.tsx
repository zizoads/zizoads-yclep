import React, { useEffect, useState } from 'react';
import type { AnalysisStatus, AgentStatus } from '../types';
import { ANALYSIS_STAGES } from '../constants';
import CheckCircleIcon from './icons/CheckCircleIcon';
import ClockIcon from './icons/ClockIcon';
import XCircleIcon from './icons/XCircleIcon';
import ServerIcon from './icons/ServerIcon';

interface AnalysisModalProps {
  isOpen: boolean;
  onClose: () => void;
  analysisStatus: AnalysisStatus;
}

const StageStatusIcon: React.FC<{ status: AgentStatus['status'] }> = ({ status }) => {
    switch (status) {
        case 'completed': return <CheckCircleIcon className="w-6 h-6 text-green-500" />;
        case 'running': return <ServerIcon className="w-6 h-6 text-indigo-500 animate-pulse" />;
        case 'failed': return <XCircleIcon className="w-6 h-6 text-red-500" />;
        case 'pending': return <ClockIcon className="w-6 h-6 text-gray-400" />;
        default: return null;
    }
};

const AnalysisModal: React.FC<AnalysisModalProps> = ({ isOpen, onClose, analysisStatus }) => {
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setShow(true);
    } else {
      setShow(false);
    }
  }, [isOpen]);

  if (!isOpen && !show) return null;

  // FIX: Explicitly type the parameter 's' as AgentStatus to resolve the 'unknown' type inference issue.
  const isCompleted = Object.values(analysisStatus.stages).every((s: AgentStatus) => s.status === 'completed');
  // FIX: Explicitly type the parameter 's' as AgentStatus to resolve the 'unknown' type inference issue.
  const hasFailed = Object.values(analysisStatus.stages).some((s: AgentStatus) => s.status === 'failed');
  const runningStage = ANALYSIS_STAGES.find(({ agent }) => analysisStatus.stages[agent].status === 'running');

  return (
    <div 
        className={`fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 transition-opacity duration-300 ${show ? 'opacity-100' : 'opacity-0'}`}
        onClick={onClose}
    >
      <div 
        className={`bg-white rounded-xl shadow-2xl p-6 sm:p-8 w-full max-w-md border border-gray-200 transition-all duration-300 transform ${show ? 'scale-100 opacity-100' : 'scale-95 opacity-0'}`}
        onClick={e => e.stopPropagation()}
      >
        <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-1">AI Mastermind: Online</h2>
            <p className="text-sm text-gray-500 mb-6">Analyzing: <span className="font-semibold text-indigo-600">{analysisStatus.productName}</span></p>
        </div>
        
        <div className="space-y-3">
          {ANALYSIS_STAGES.map(({ agent, title }) => {
            const stage = analysisStatus.stages[agent];
            const isRunning = stage.status === 'running';
            const isCompleted = stage.status === 'completed';
            const isFailed = stage.status === 'failed';

            return (
                <div key={agent} className={`flex items-center space-x-4 p-3 rounded-lg transition-all duration-300 ${isRunning ? 'bg-indigo-50' : ''}`}>
                    <div className={`flex-shrink-0 transition-all duration-300 ${isRunning ? 'scale-110' : ''}`}>
                        <StageStatusIcon status={stage.status} />
                    </div>
                    <div className="flex-grow">
                        <p className={`font-medium transition-colors duration-300 ${isCompleted ? 'text-gray-400 line-through' : 'text-gray-700'}`}>{title}</p>
                        {isFailed && (
                            <p className="text-xs text-red-500 mt-1">{stage.error}</p>
                        )}
                    </div>
                </div>
            );
          })}
        </div>
        
        <div className="mt-8 text-center h-10 flex items-center justify-center">
            {isCompleted && (
                 <p className="text-green-500 font-semibold flex items-center"><CheckCircleIcon className="w-5 h-5 mr-2" /> Analysis complete. Finalizing...</p>
            )}
            {hasFailed && (
                 <button onClick={onClose} className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-6 rounded-md">Close</button>
            )}
            {!isCompleted && !hasFailed && runningStage && (
                <p className="text-indigo-600 animate-pulse text-sm">Executing: {runningStage.title}</p>
            )}
        </div>
      </div>
    </div>
  );
};

export default AnalysisModal;
