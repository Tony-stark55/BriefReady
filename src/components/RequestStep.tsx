import { AlertCircle, Play, RotateCcw, Sparkles } from 'lucide-react';
import { SAMPLE_PRESETS } from '../sampleData';

interface RequestStepProps {
  requestText: string;
  onChangeRequest: (val: string) => void;
  onAnalyze: (textOverride?: string) => void;
  onTryDemo: () => void;
  onClear: () => void;
  validationError: string | null;
  isAnalyzing: boolean;
}

export function RequestStep({
  requestText,
  onChangeRequest,
  onAnalyze,
  onTryDemo,
  onClear,
  validationError,
  isAnalyzing,
}: RequestStepProps) {
  const charCount = requestText.length;
  const wordCount = requestText.trim()
    ? requestText.trim().split(/\s+/).filter(Boolean).length
    : 0;

  return (
    <div className="space-y-8 br-enter">
      {/* Editorial Black Poster Header Block */}
      <div className="bg-[#171411] text-[#F2EBDD] border-[3px] border-[#171411] shadow-[5px_5px_0px_#3568FF] sm:shadow-[6px_6px_0px_#3568FF] rounded-[2px] overflow-hidden">
        <div className="p-4 sm:p-8 lg:p-10 space-y-3 sm:space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="inline-flex items-center gap-2.5 sm:gap-3 min-w-0">
              <span className="w-10 h-10 sm:w-14 sm:h-14 rounded-full bg-[#C7FF36] text-[#171411] border-2 border-[#F2EBDD] font-poster text-xl sm:text-3xl flex items-center justify-center shrink-0">
                01
              </span>
              <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.14em] sm:tracking-[0.16em] text-[#C7FF36]">
                STEP 01 · CLIENT REQUEST INTAKE
              </span>
            </div>
            <span className="br-tape-blue px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.14em] sm:rotate-1">
              FIG. 01 // RAW SCOPE
            </span>
          </div>

          <h1
            className="font-poster text-[2.15rem] sm:text-6xl lg:text-7xl uppercase text-[#F2EBDD] leading-[0.94] max-w-4xl break-words"
            style={{ textWrap: 'balance' }}
          >
            START WITH THE CLIENT&apos;S WORDS.
          </h1>
          <p className="text-sm sm:text-base text-[#E8E0CE] leading-relaxed max-w-2xl">
            Paste your client&apos;s raw message below. BriefReady separates confirmed features from subjective phrasing, flags missing decisions, and builds a brief you can edit and share.
          </p>
        </div>
        <div className="h-2 w-full bg-[#C7FF36] border-t-2 border-[#171411]" />
      </div>

      {/* Straight, Comfortable Input Card */}
      <div className="br-card p-4 sm:p-7 space-y-4 sm:space-y-5 relative">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <label
              htmlFor="client-request-input"
              className="font-editorial text-lg sm:text-2xl font-bold uppercase tracking-wide text-[#171411] block"
            >
              Paste the client&apos;s original request
            </label>
            <p className="text-xs text-[#77736C] mt-0.5">
              Exact sentences are preserved as verbatim evidence in your final brief.
            </p>
          </div>

          {/* Sample Presets */}
          <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 w-full sm:w-auto shrink-0">
            <button
              type="button"
              onClick={() => onChangeRequest(SAMPLE_PRESETS[0].requestText)}
              className="br-btn bg-[#FF2E91] text-[#171411] font-editorial uppercase tracking-wider font-bold text-xs px-3 py-2 min-h-[42px] inline-flex items-center justify-center gap-1.5 text-center cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Try Sample</span>
            </button>
            <button
              type="button"
              onClick={onTryDemo}
              className="br-btn bg-[#3568FF] text-[#FFFFFF] font-editorial uppercase tracking-wider font-bold text-xs px-3 py-2 min-h-[42px] inline-flex items-center justify-center gap-1.5 text-center cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Try Demo</span>
            </button>
          </div>
        </div>

        <textarea
          id="client-request-input"
          rows={7}
          value={requestText}
          onChange={(e) => onChangeRequest(e.target.value)}
          placeholder="Example: Build a modern clothing website with product pages and online payments. It should be mobile-friendly and easy to use. Add an admin panel so we can manage products. Complete everything as soon as possible."
          className="br-input w-full p-3.5 sm:p-4 text-base leading-relaxed resize-y min-h-[175px]"
        />

        {/* Validation Error */}
        {validationError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 p-3.5 bg-[#FF2E91]/20 border-2 border-[#171411] rounded-[2px] text-sm font-bold text-[#171411]"
          >
            <AlertCircle className="w-4 h-4 mt-0.5 text-[#D93829] shrink-0" aria-hidden="true" />
            <span>{validationError}</span>
          </div>
        )}

        {/* Counters + Actions */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pt-1">
          <div className="flex flex-wrap items-center gap-3 text-xs font-bold uppercase tracking-wider text-[#77736C] font-mono-tabular">
            <span className="bg-[#E8E0CE] text-[#171411] px-2 py-1 border border-[#171411]">
              {charCount} CHARS
            </span>
            <span className="bg-[#E8E0CE] text-[#171411] px-2 py-1 border border-[#171411]">
              {wordCount} WORDS
            </span>
            <span>MIN 15 CHARS</span>
          </div>

          <div className="flex flex-col-reverse sm:flex-row sm:items-center gap-2.5 sm:gap-3 w-full sm:w-auto">
            <button
              type="button"
              onClick={onClear}
              disabled={!requestText}
              className="br-btn w-full sm:w-auto justify-center bg-[#FFFFFF] text-[#171411] font-editorial uppercase tracking-wider font-bold text-sm px-4 py-2.5 min-h-[44px] inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Clear</span>
            </button>

            <button
              type="button"
              onClick={() => onAnalyze()}
              disabled={isAnalyzing}
              className="br-btn w-full sm:w-auto justify-center bg-[#C7FF36] text-[#171411] hover:bg-[#d7ff6b] font-editorial uppercase tracking-wider font-bold text-sm sm:text-base px-6 py-3 min-h-[48px] inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
            >
              <span>{isAnalyzing ? 'Analysing...' : 'Analyse Requirements →'}</span>
            </button>
          </div>
        </div>

        {/* Quick Sample Switchers */}
        <div className="border-t-2 border-dashed border-[#171411]/30 pt-4 flex flex-col sm:flex-row sm:items-center gap-2.5">
          <span className="text-[11px] font-extrabold text-[#171411] uppercase tracking-[0.12em] shrink-0">
            QUICK TEST CASES:
          </span>
          <div className="flex flex-wrap gap-2">
            {SAMPLE_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => onChangeRequest(preset.requestText)}
                title={preset.description}
                className="text-xs font-bold px-3 py-1.5 bg-[#E8E0CE] hover:bg-[#C7FF36] border-2 border-[#171411] rounded-[2px] text-[#171411] transition-colors cursor-pointer"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Editorial Tilted Process Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-1">
        <div className="br-card-beige p-5 space-y-2 md:-rotate-[0.8deg]">
          <span className="w-8 h-8 rounded-full bg-[#FF2E91] text-[#171411] border-2 border-[#171411] font-poster text-base flex items-center justify-center">
            01
          </span>
          <p className="font-editorial text-lg font-bold uppercase text-[#171411]">
            Extract Facts vs. Fluff
          </p>
          <p className="text-xs text-[#171411]/80 leading-relaxed">
            Every requirement keeps its exact client quote so nothing is guessed or invented.
          </p>
        </div>

        <div className="br-card p-5 space-y-2 md:rotate-[0.6deg]">
          <span className="w-8 h-8 rounded-full bg-[#C7FF36] text-[#171411] border-2 border-[#171411] font-poster text-base flex items-center justify-center">
            02
          </span>
          <p className="font-editorial text-lg font-bold uppercase text-[#171411]">
            Spot Conflicts Early
          </p>
          <p className="text-xs text-[#77736C] leading-relaxed">
            Copy generated questions, then compare client replies to flag New, Removed, or Conflicting scope.
          </p>
        </div>

        <div className="br-card-beige p-5 space-y-2 md:-rotate-[0.5deg]">
          <span className="w-8 h-8 rounded-full bg-[#3568FF] text-[#FFFFFF] border-2 border-[#171411] font-poster text-base flex items-center justify-center">
            03
          </span>
          <p className="font-editorial text-lg font-bold uppercase text-[#171411]">
            Ship an Editable Brief
          </p>
          <p className="text-xs text-[#171411]/80 leading-relaxed">
            Edit any of the 9 sections, preserve To Be Confirmed bounds, and copy or download TXT.
          </p>
        </div>
      </div>
    </div>
  );
}
