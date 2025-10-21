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
        case 'completed': return <CheckCircleIcon className="w-6 h-6 text-green-400" />;
        case 'running': return <ServerIcon className="w-6 h-6 text-indigo-400 animate-pulse" />;
        case 'failed': return <XCircleIcon className="w-6 h-6 text-red-400" />;
        case 'pending': return <ClockIcon className="w-6 h-6 text-gray-500" />;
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

  const isCompleted = Object.values(analysisStatus.stages).every(s => s.status === 'completed');
  const hasFailed = Object.values(analysisStatus.stages).some(s => s.status === 'failed');
  const runningStage = ANALYSIS_STAGES.find(({ agent }) => analysisStatus.stages[agent].status === 'running');

  return (
    <div 
        className={`fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50 transition-opacity duration-300 ${show ? 'opacity-100' : 'opacity-0'}`}
        onClick={onClose}
    >
      <div 
        className={`bg-gray-900 rounded-xl shadow-2xl p-6 sm:p-8 w-full max-w-md border border-indigo-500/30 transition-all duration-300 transform ${show ? 'scale-100 opacity-100' : 'scale-95 opacity-0'}`}
        onClick={e => e.stopPropagation()}
      >
        <div className="text-center">
            <h2 className="text-2xl font-bold text-white mb-1">AI Mastermind: Online</h2>
            <p className="text-sm text-gray-400 mb-6">Analyzing: <span className="font-semibold text-indigo-400">{analysisStatus.productName}</span></p>
        </div>
        
        <div className="space-y-3">
          {ANALYSIS_STAGES.map(({ agent, title }) => {
            const stage = analysisStatus.stages[agent];
            const isRunning = stage.status === 'running';
            const isCompleted = stage.status === 'completed';
            const isFailed = stage.status === 'failed';

            return (
                <div key={agent} className={`flex items-center space-x-4 p-3 rounded-lg transition-all duration-300 ${isRunning ? 'bg-indigo-500/20' : ''}`}>
                    <div className={`flex-shrink-0 transition-all duration-300 ${isRunning ? 'scale-110' : ''}`}>
                        <StageStatusIcon status={stage.status} />
                    </div>
                    <div className="flex-grow">
                        <p className={`font-medium transition-colors duration-300 ${isCompleted ? 'text-gray-500 line-through' : 'text-gray-200'}`}>{title}</p>
                        {isFailed && (
                            <p className="text-xs text-red-400 mt-1">{stage.error}</p>
                        )}
                    </div>
                </div>
            );
          })}
        </div>
        
        <div className="mt-8 text-center h-10 flex items-center justify-center">
            {isCompleted && (
                 <p className="text-green-400 font-semibold flex items-center"><CheckCircleIcon className="w-5 h-5 mr-2" /> Analysis complete. Finalizing...</p>
            )}
            {hasFailed && (
                 <button onClick={onClose} className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-6 rounded-md">Close</button>
            )}
            {!isCompleted && !hasFailed && runningStage && (
                <p className="text-indigo-400 animate-pulse text-sm">Executing: {runningStage.title}</p>
            )}
        </div>
      </div>
    </div>
  );
};

export default AnalysisModal;