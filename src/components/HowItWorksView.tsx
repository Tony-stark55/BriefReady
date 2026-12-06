import { ArrowRight, CheckCircle2, FileText, GitCompare, ShieldCheck } from 'lucide-react';

interface HowItWorksViewProps {
  onGoToWorkspace: () => void;
}

export function HowItWorksView({ onGoToWorkspace }: HowItWorksViewProps) {
  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-6 lg:px-8 py-6 sm:py-12 space-y-6 sm:space-y-8 br-enter">
      <div className="br-card-black p-5 sm:p-10 space-y-4 sm:space-y-5 relative">
        <span className="br-tape-blue inline-block px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.14em] sm:-rotate-1">
          METHODOLOGY · PRE-DEVELOPMENT CLARITY
        </span>
        <h1 className="font-poster text-[2.1rem] sm:text-6xl uppercase text-[#F2EBDD] leading-[0.95] break-words">
          TRACK WHAT WAS REQUESTED, CLARIFIED &amp; CHANGED.
        </h1>
        <p className="text-sm sm:text-base text-[#E8E0CE] leading-relaxed max-w-3xl">
          Clients rarely send complete specifications. Important details like page counts, payment gateways, content ownership, and launch deadlines stay hidden until coding starts. BriefReady turns messy client messages into a structured, editable project brief using transparent browser-based rules.
        </p>
        <div className="pt-2">
          <button
            type="button"
            onClick={onGoToWorkspace}
            className="br-btn w-full sm:w-auto justify-center bg-[#C7FF36] text-[#171411] font-editorial uppercase tracking-wider font-bold px-6 py-3 min-h-[46px] text-sm inline-flex items-center gap-2 cursor-pointer"
          >
            <span>OPEN WORKSPACE</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="br-card p-6 space-y-3 md:-rotate-[0.4deg]">
          <div className="flex items-center justify-between">
            <span className="w-10 h-10 rounded-full bg-[#C7FF36] border-2 border-[#171411] font-poster text-xl flex items-center justify-center">
              01
            </span>
            <FileText className="w-5 h-5 text-[#171411]" aria-hidden="true" />
          </div>
          <h2 className="font-editorial text-xl font-bold uppercase tracking-wide">
            Transparent Rule-Based Analysis
          </h2>
          <p className="text-sm text-[#77736C] leading-relaxed">
            Every sentence is split into clauses and checked against domain dictionaries. Explicitly stated work becomes <strong className="text-[#171411]">Confirmed</strong>, subjective adjectives like &ldquo;modern&rdquo; or &ldquo;ASAP&rdquo; are flagged <strong className="text-[#171411]">Unclear</strong>, and category-relevant omissions become <strong className="text-[#171411]">Missing</strong>.
          </p>
        </div>

        <div className="br-card p-6 space-y-3 md:rotate-[0.4deg]">
          <div className="flex items-center justify-between">
            <span className="w-10 h-10 rounded-full bg-[#FF2E91] text-[#171411] border-2 border-[#171411] font-poster text-xl flex items-center justify-center">
              02
            </span>
            <CheckCircle2 className="w-5 h-5 text-[#171411]" aria-hidden="true" />
          </div>
          <h2 className="font-editorial text-xl font-bold uppercase tracking-wide">
            Source Evidence Never Fabricated
          </h2>
          <p className="text-sm text-[#77736C] leading-relaxed">
            Every extracted requirement preserves the client&apos;s exact original sentence beside it. Unconfirmed assumptions and unanswered questions remain marked <strong className="text-[#171411]">To be confirmed</strong> so nothing is silently assumed.
          </p>
        </div>

        <div className="br-card p-6 space-y-3 md:rotate-[0.3deg]">
          <div className="flex items-center justify-between">
            <span className="w-10 h-10 rounded-full bg-[#3568FF] text-[#FFFFFF] border-2 border-[#171411] font-poster text-xl flex items-center justify-center">
              03
            </span>
            <GitCompare className="w-5 h-5 text-[#171411]" aria-hidden="true" />
          </div>
          <h2 className="font-editorial text-xl font-bold uppercase tracking-wide">
            Client Reply Diff Tracking
          </h2>
          <p className="text-sm text-[#77736C] leading-relaxed">
            Paste follow-up replies from your client to detect <strong className="text-[#171411]">New</strong> additions, explicit <strong className="text-[#171411]">Removals</strong>, <strong className="text-[#171411]">Changed</strong> items, <strong className="text-[#171411]">Unchanged</strong> scope, and <strong className="text-[#171411]">Conflicting</strong> statements requiring manual resolution.
          </p>
        </div>

        <div className="br-card p-6 space-y-3 md:-rotate-[0.3deg]">
          <div className="flex items-center justify-between">
            <span className="w-10 h-10 rounded-full bg-[#E8E0CE] text-[#171411] border-2 border-[#171411] font-poster text-xl flex items-center justify-center">
              04
            </span>
            <ShieldCheck className="w-5 h-5 text-[#171411]" aria-hidden="true" />
          </div>
          <h2 className="font-editorial text-xl font-bold uppercase tracking-wide">
            100% Browser Session Privacy
          </h2>
          <p className="text-sm text-[#77736C] leading-relaxed">
            No AI API keys, no external servers, and no permanent database. All analysis runs offline in JavaScript inside your browser session with <code className="font-mono-tabular text-xs bg-[#F2EBDD] px-1 py-0.5 border border-[#171411]">sessionStorage</code> persistence and one-click reset.
          </p>
        </div>
      </div>

      <div className="br-card-beige p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="font-editorial text-xl font-bold uppercase text-[#171411]">
            BUILT BY TEAM KHABIB
          </h2>
          <p className="text-sm text-[#171411]/80 mt-1">
            Chinmay Khandal — UI/UX and Frontend Development · Gaurav Panwar — Core JavaScript Logic and Processing
          </p>
        </div>
        <button
          type="button"
          onClick={onGoToWorkspace}
          className="br-btn w-full sm:w-auto justify-center bg-[#171411] text-[#C7FF36] font-editorial uppercase tracking-wider font-bold px-5 py-2.5 min-h-[46px] text-sm whitespace-nowrap shrink-0 cursor-pointer"
        >
          START NEW BRIEF
        </button>
      </div>
    </div>
  );
}
