import React from 'react';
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

const getProgressStyle = (status: AgentStatus['status']): React.CSSProperties => {
    const baseStyle: React.CSSProperties = {
        transition: 'width 0.5s ease-in-out',
        height: '4px',
    };
    switch (status) {
        case 'running': return { ...baseStyle, width: '75%' };
        case 'completed': return { ...baseStyle, width: '100%' };
        case 'failed': return { ...baseStyle, width: '100%' };
        case 'pending': return { ...baseStyle, width: '0%' };
        default: return { ...baseStyle, width: '0%' };
    }
};

const getProgressBarColor = (status: AgentStatus['status']): string => {
    switch (status) {
        case 'completed': return 'bg-green-500';
        case 'failed': return 'bg-red-500';
        default: return 'bg-indigo-500';
    }
};

const AnalysisModal: React.FC<AnalysisModalProps> = ({ isOpen, onClose, analysisStatus }) => {
  if (!isOpen) return null;

  const isCompleted = Object.values(analysisStatus.stages).every((s: AgentStatus) => s.status === 'completed');
  const hasFailed = Object.values(analysisStatus.stages).some((s: AgentStatus) => s.status === 'failed');

  const runningStage = ANALYSIS_STAGES.find(({ agent }) => analysisStatus.stages[agent].status === 'running');

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50">
      <div className="bg-gray-800 rounded-lg shadow-xl p-8 w-full max-w-md border border-indigo-500/30">
        <h2 className="text-2xl font-bold text-center text-white mb-2">Engaging AI Mastermind...</h2>
        <p className="text-center text-gray-400 mb-6 font-semibold">{analysisStatus.productName}</p>
        
        <div className="space-y-5">
          {ANALYSIS_STAGES.map(({ agent, title }) => {
            const stage = analysisStatus.stages[agent];
            return (
                <div key={agent} className="flex items-center space-x-4">
                    <div className="flex-shrink-0">
                        <StageStatusIcon status={stage.status} />
                    </div>
                    <div className="flex-grow">
                        <p className="font-medium text-gray-200">{title}</p>
                        <div className="w-full bg-gray-700 rounded-full h-1 mt-1.5">
                            <div
                                className={`h-1 rounded-full ${getProgressBarColor(stage.status)}`}
                                style={getProgressStyle(stage.status)}
                            />
                        </div>
                        {stage.status === 'failed' && (
                            <p className="text-xs text-red-400 mt-1">{stage.error}</p>
                        )}
                    </div>
                </div>
            );
          })}
        </div>
        
        <div className="mt-8 text-center h-10">
            {isCompleted && (
                 <p className="text-green-400 animate-pulse font-semibold">Analysis complete! Generating results...</p>
            )}
            {hasFailed && (
                 <button onClick={onClose} className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-6 rounded-md">Close</button>
            )}
            {!isCompleted && !hasFailed && (
                <div>
                    <p className="text-indigo-400 animate-pulse">Yclep AI is at work. Please wait...</p>
                    {runningStage && (
                        <p className="text-sm text-gray-500 mt-1">Current: {runningStage.title}</p>
                    )}
                </div>
            )}
        </div>
      </div>
    </div>
  );
};

export default AnalysisModal;
