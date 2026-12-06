import { Check } from 'lucide-react';
import { WorkflowStep } from '../types';

interface StepBarProps {
  currentStep: WorkflowStep;
  hasAnalyzed: boolean;
  onSelectStep: (step: WorkflowStep) => void;
  hasUnsavedEdits: boolean;
}

const STEPS: Array<{
  step: WorkflowStep;
  num: string;
  label: string;
  mobileLabel: string;
}> = [
  { step: 1, num: '01', label: 'REQUEST', mobileLabel: 'REQ' },
  { step: 2, num: '02', label: 'ANALYSIS', mobileLabel: 'SCOPE' },
  { step: 3, num: '03', label: 'CLARIFICATIONS', mobileLabel: 'ASK' },
  { step: 4, num: '04', label: 'DRAFT BRIEF', mobileLabel: 'DRAFT' },
  { step: 5, num: '05', label: 'FINAL REVIEW', mobileLabel: 'FINAL' },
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
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-2.5 sm:py-3 flex flex-col xl:flex-row xl:items-center xl:justify-between gap-2.5 sm:gap-3">
        {/* 5-step zero-horizontal-scroll grid on mobile, inline flex on sm+ */}
        <div className="grid grid-cols-5 sm:flex sm:flex-wrap items-stretch gap-1.5 sm:gap-2 w-full xl:w-auto">
          {STEPS.map(({ step, num, label, mobileLabel }) => {
            const isActive = currentStep === step;
            const isCompleted = hasAnalyzed && step < currentStep;
            const isDisabled = !hasAnalyzed && step > 1;

            return (
              <button
                key={step}
                type="button"
                disabled={isDisabled}
                onClick={() => onSelectStep(step)}
                className={`flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-2 px-1 sm:px-3 py-1.5 min-h-[44px] sm:min-h-[38px] border-2 rounded-[2px] min-w-0 transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#C7FF36] text-[#171411] border-[#171411] shadow-[2px_2px_0px_#171411] sm:shadow-[3px_3px_0px_#171411]'
                    : isCompleted
                    ? 'bg-[#FFFFFF] text-[#171411] border-[#171411] hover:bg-[#C7FF36]/40'
                    : isDisabled
                    ? 'bg-[#F2EBDD]/60 text-[#77736C] border-[#77736C]/50 cursor-not-allowed opacity-70'
                    : 'bg-[#FFFFFF] text-[#171411] border-[#171411] hover:bg-[#FF2E91] hover:text-[#171411]'
                }`}
              >
                <span
                  className={`font-poster text-sm sm:text-lg leading-none shrink-0 ${
                    isCompleted
                      ? 'inline-flex items-center justify-center w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-[#FF2E91] text-[#171411] border border-[#171411]'
                      : ''
                  }`}
                >
                  {isCompleted ? (
                    <Check className="w-2.5 h-2.5 sm:w-3 sm:h-3 stroke-[3]" aria-hidden="true" />
                  ) : (
                    num
                  )}
                </span>
                <span className="sm:hidden font-editorial text-[10px] font-bold tracking-wider uppercase leading-tight truncate max-w-full">
                  {mobileLabel}
                </span>
                <span className="hidden sm:inline font-editorial text-xs sm:text-sm font-bold tracking-wider uppercase whitespace-nowrap">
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
