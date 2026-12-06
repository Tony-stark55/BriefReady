import { Plus } from 'lucide-react';

export type ActivePage = 'workspace' | 'how-it-works';

interface HeaderProps {
  activePage: ActivePage;
  onNavigate: (page: ActivePage) => void;
  onNewBrief: () => void;
}

export function Header({ activePage, onNavigate, onNewBrief }: HeaderProps) {
  return (
    <header className="w-full bg-[#171411] text-[#F2EBDD] border-b-[3px] border-[#171411] sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-2.5 sm:py-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
        {/* Wordmark + Descriptor */}
        <button
          type="button"
          onClick={() => onNavigate('workspace')}
          className="text-left group cursor-pointer shrink-0 min-w-0"
        >
          <span className="font-poster text-2xl sm:text-3xl tracking-wide text-[#F2EBDD] leading-none block">
            BRIEFREADY<span className="text-[#C7FF36]">_</span>
          </span>
          <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-[0.14em] sm:tracking-[0.16em] text-[#E8E0CE]/80 block mt-0.5">
            FREELANCER REQUIREMENT WORKSPACE
          </span>
        </button>

        {/* Primary Action (always top-right on mobile and desktop) */}
        <button
          type="button"
          onClick={onNewBrief}
          className="sm:order-3 bg-[#C7FF36] text-[#171411] hover:bg-[#d8ff6b] border-2 border-[#C7FF36] rounded-[2px] shadow-[3px_3px_0px_#FF2E91] active:translate-x-[1px] active:translate-y-[1px] font-editorial font-bold uppercase tracking-wider text-xs sm:text-sm px-3 sm:px-4 min-h-[38px] sm:min-h-[40px] py-1.5 sm:py-2 inline-flex items-center gap-1 whitespace-nowrap shrink-0 transition-transform cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" aria-hidden="true" />
          <span>New Brief</span>
        </button>

        {/* Navigation Links */}
        <nav
          aria-label="Main navigation"
          className="w-full sm:w-auto sm:order-2 sm:ml-auto sm:mr-3 flex items-center gap-5 sm:gap-6 border-t border-[#F2EBDD]/15 sm:border-t-0 pt-1.5 sm:pt-0 font-editorial text-xs sm:text-sm uppercase tracking-wider font-bold"
        >
          <button
            type="button"
            onClick={() => onNavigate('workspace')}
            className={`py-1.5 whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
              activePage === 'workspace'
                ? 'border-[#C7FF36] text-[#C7FF36]'
                : 'border-transparent text-[#F2EBDD]/80 hover:text-[#FFFFFF]'
            }`}
          >
            Workspace
          </button>
          <button
            type="button"
            onClick={() => onNavigate('how-it-works')}
            className={`py-1.5 whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
              activePage === 'how-it-works'
                ? 'border-[#FF2E91] text-[#FF2E91]'
                : 'border-transparent text-[#F2EBDD]/80 hover:text-[#FFFFFF]'
            }`}
          >
            How It Works
          </button>
        </nav>
      </div>
    </header>
  );
}
