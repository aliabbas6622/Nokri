'use client';

import { useEffect, useRef } from 'react';

export interface ProgressStage {
  id: string;
  label: string;
  icon?: string;
}

interface ProgressTrackerProps {
  stages: ProgressStage[];
  currentStageId: string;
  completedStages?: Set<string>;
  error?: string | null;
  onRetry?: () => void;
}

export default function ProgressTracker({
  stages,
  currentStageId,
  completedStages = new Set(),
  error,
  onRetry,
}: ProgressTrackerProps) {
  const currentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (currentRef.current) {
      currentRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [currentStageId]);

  const getStageState = (stage: ProgressStage) => {
    if (error && completedStages.size === 0) return 'error';
    if (completedStages.has(stage.id)) return 'completed';
    if (stage.id === currentStageId) return 'active';
    return 'pending';
  };

  const getIcon = (stage: ProgressStage, state: string) => {
    if (state === 'completed') return '✓';
    if (state === 'error') return '✕';
    if (state === 'active') return stage.icon || '●';
    return '○';
  };

   return (
     <div className="flex flex-col gap-4 p-6 bg-white border border-[#e8e6e0] rounded-lg">
      <div className="flex items-center justify-between">
        <h3 className="text-[12px] uppercase tracking-widest text-[#6b6860] font-bold">
          {error ? 'Process Failed' : 'Processing...'}
        </h3>
        <span className="text-[11px] text-[#a19e95]">
          {completedStages.size}/{stages.length} stages
        </span>
      </div>

      <div className="flex flex-col gap-3">
        {stages.map((stage, index) => {
          const state = getStageState(stage);
          const isActive = state === 'active';
          const isCompleted = state === 'completed';
          const isError = state === 'error';
          const isPending = state === 'pending';

          return (
            <div
              key={stage.id}
              ref={isActive ? currentRef : null}
              className={`flex items-center gap-4 transition-all duration-300 ${
                isActive ? 'scale-[1.02]' : ''
              }`}
            >
              {/* Connector line */}
              {index > 0 && (
                <div
                  className={`absolute left-[27px] top-0 w-0.5 h-4 transition-colors ${
                    isCompleted || isActive ? 'bg-[#1a1916]' : 'bg-[#e8e6e0]'
                  }`}
                  style={{ marginTop: '-16px' }}
                />
              )}

              {/* Icon */}
              <div
                className={`relative z-10 w-10 h-10 rounded-full flex items-center justify-center text-[16px] font-bold transition-all duration-300 ${
                  isCompleted
                    ? 'bg-[#1a1916] text-white'
                    : isActive
                    ? 'bg-[#1a1916] text-white animate-pulse'
                    : isError
                    ? 'bg-[#ff6b35] text-white'
                    : 'bg-[#f0ede6] text-[#a19e95]'
                }`}
              >
                {isActive ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  getIcon(stage, state)
                )}
              </div>

              {/* Label */}
              <div className="flex-1 flex flex-col">
                <span
                  className={`text-[14px] font-medium transition-colors ${
                    isActive
                      ? 'text-[#1a1916]'
                      : isCompleted
                      ? 'text-[#494740]'
                      : isError
                      ? 'text-[#ff6b35]'
                      : 'text-[#a19e95]'
                  }`}
                >
                  {stage.label}
                </span>
                {isActive && (
                  <span className="text-[11px] text-[#6b6860] animate-pulse">In progress...</span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {error && (
        <div className="mt-4 p-4 bg-[#fff8f5] border border-[#ff6b35] flex items-center justify-between">
          <span className="text-[13px] text-[#ff6b35]">{error}</span>
           {onRetry && (
             <button
               onClick={onRetry}
               className="px-4 py-2 bg-[#ff6b35] text-white rounded text-[11px] font-bold uppercase tracking-widest hover:bg-[#e55a2b] hover:border-[1px] hover:border-[#ff6b35] transition-all duration-200"
             >
               Retry
             </button>
           )}
        </div>
      )}
    </div>
  );
}
