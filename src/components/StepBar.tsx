import { Check } from 'lucide-react';
import { WorkflowStep } from '../types';

interface StepBarProps {
  currentStep: WorkflowStep;
  hasAnalyzed: boolean;
  onSelectStep: (step: WorkflowStep) => void;
  hasUnsavedEdits: boolean;
}

const STEPS: Array<{ step: WorkflowStep; num: string; label: string }> = [
  { step: 1, num: '01', label: 'REQUEST' },
  { step: 2, num: '02', label: 'ANALYSIS' },
  { step: 3, num: '03', label: 'CLARIFICATIONS' },
  { step: 4, num: '04', label: 'DRAFT BRIEF' },
  { step: 5, num: '05', label: 'FINAL REVIEW' },
];

export function StepBar({
  currentStep,
  hasAnalyzed,
  onSelectStep,
  hasUnsavedEdits,
}: StepBarProps) {
  return (
    <section
      aria-label="Workflow progress"
      className="bg-[#E8E0CE] border-b-[3px] border-[#171411]"
    >
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-3 flex flex-col xl:flex-row xl:items-center xl:justify-between gap-3">
        {/* 5-step horizontal / scrollable navigation */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 xl:pb-0">
          {STEPS.map(({ step, num, label }) => {
            const isActive = currentStep === step;
            const isCompleted = hasAnalyzed && step < currentStep;
            const isDisabled = !hasAnalyzed && step > 1;

            return (
              <button
                key={step}
                type="button"
                disabled={isDisabled}
                onClick={() => onSelectStep(step)}
                className={`inline-flex items-center gap-2 px-3 py-1.5 border-2 rounded-[2px] whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#C7FF36] text-[#171411] border-[#171411] shadow-[3px_3px_0px_#171411]'
                    : isCompleted
                    ? 'bg-[#FFFFFF] text-[#171411] border-[#171411] hover:bg-[#C7FF36]/40'
                    : isDisabled
                    ? 'bg-[#F2EBDD]/60 text-[#77736C] border-[#77736C]/50 cursor-not-allowed opacity-70'
                    : 'bg-[#FFFFFF] text-[#171411] border-[#171411] hover:bg-[#FF2E91] hover:text-[#171411]'
                }`}
              >
                <span
                  className={`font-poster text-base sm:text-lg leading-none ${
                    isCompleted
                      ? 'inline-flex items-center justify-center w-5 h-5 rounded-full bg-[#FF2E91] text-[#171411] border border-[#171411]'
                      : ''
                  }`}
                >
                  {isCompleted ? (
                    <Check className="w-3 h-3 stroke-[3]" aria-hidden="true" />
                  ) : (
                    num
                  )}
                </span>
                <span className="font-editorial text-xs sm:text-sm font-bold tracking-wider uppercase">
                  {label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Session Edit Badge */}
        {hasUnsavedEdits && (
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-bold uppercase tracking-wider text-[#171411]">
            <span className="bg-[#FF2E91] text-[#171411] border-2 border-[#171411] px-2 py-0.5 rounded-[2px]">
              EDITED IN SESSION
            </span>
          </div>
        )}
      </div>
    </section>
  );
}
