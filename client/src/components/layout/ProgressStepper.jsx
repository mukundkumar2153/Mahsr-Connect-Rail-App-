import React from 'react';
import { useJourney, STEPS } from '../../context/JourneyContext';
import { Check, Search, Train, Armchair, QrCode, Navigation, ShieldCheck, Compass, CheckCircle2 } from 'lucide-react';

const STEP_ICONS = {
  1: Search,
  2: Train,
  3: Armchair,
  4: QrCode,
  5: Navigation,
  6: ShieldCheck,
  7: Compass,
  8: CheckCircle2
};

export default function ProgressStepper() {
  const { currentStep, setCurrentStep } = useJourney();

  return (
    <div className="w-full bg-white border-b border-slate-200 px-4 py-3 shadow-xs sticky top-16 z-30">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between relative overflow-x-auto no-scrollbar py-1">
          {STEPS.map((step, idx) => {
            const Icon = STEP_ICONS[step.id];
            const isCompleted = currentStep > step.id;
            const isCurrent = currentStep === step.id;

            return (
              <React.Fragment key={step.id}>
                {/* Step Node */}
                <button
                  onClick={() => setCurrentStep(step.id)}
                  className={`flex flex-col sm:flex-row items-center gap-2 group transition-all shrink-0 cursor-pointer focus:outline-hidden ${
                    isCurrent ? 'scale-105' : 'opacity-85 hover:opacity-100'
                  }`}
                  title={`Step ${step.id}: ${step.label}`}
                >
                  <div
                    className={`w-9 h-9 rounded-full flex items-center justify-center font-semibold text-xs transition-all shadow-xs ${
                      isCompleted
                        ? 'bg-emerald-600 text-white ring-2 ring-emerald-100'
                        : isCurrent
                        ? 'bg-blue-600 text-white ring-4 ring-blue-100 shadow-md font-bold'
                        : 'bg-slate-100 text-slate-500 border border-slate-200 group-hover:bg-slate-200'
                    }`}
                  >
                    {isCompleted ? (
                      <Check className="w-4 h-4 stroke-[3]" />
                    ) : (
                      <span className="flex items-center gap-0.5">
                        <Icon className="w-3.5 h-3.5 sm:hidden" />
                        <span className="hidden sm:inline">{step.id}</span>
                      </span>
                    )}
                  </div>

                  <div className="text-center sm:text-left">
                    <span
                      className={`text-xs block font-medium tracking-tight ${
                        isCurrent
                          ? 'text-blue-700 font-bold'
                          : isCompleted
                          ? 'text-emerald-700 font-semibold'
                          : 'text-slate-500'
                      }`}
                    >
                      {step.label}
                    </span>
                    <span className="hidden md:block text-[10px] text-slate-400">
                      Step {step.id}
                    </span>
                  </div>
                </button>

                {/* Connecting Line */}
                {idx < STEPS.length - 1 && (
                  <div className="flex-1 mx-2 sm:mx-3 h-[2px] min-w-[14px] bg-slate-200 relative overflow-hidden">
                    <div
                      className={`h-full transition-all duration-500 ${
                        currentStep > step.id
                          ? 'bg-emerald-600 w-full'
                          : currentStep === step.id
                          ? 'bg-blue-600 w-1/2'
                          : 'w-0'
                      }`}
                    />
                  </div>
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>
    </div>
  );
}
