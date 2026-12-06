import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckSquare,
  Edit3,
  Plus,
  Square,
  Trash2,
} from 'lucide-react';
import { CATEGORY_LABELS } from '../analyzer';
import {
  DeliverableItem,
  DeliverableStatus,
  ProjectCategory,
  RequirementItem,
  RequirementStatus,
} from '../types';
import { StatusStamp } from './StatusStamp';

interface AnalysisStepProps {
  category: ProjectCategory;
  onChangeCategory: (category: ProjectCategory) => void;
  requirements: RequirementItem[];
  onUpdateRequirement: (id: string, patch: Partial<RequirementItem>) => void;
  onDeleteRequirement: (id: string) => void;
  onAddRequirement: (title: string, status: RequirementStatus, sourceQuote: string) => void;
  deliverables: DeliverableItem[];
  onUpdateDeliverable: (id: string, patch: Partial<DeliverableItem>) => void;
  onDeleteDeliverable: (id: string) => void;
  onAddDeliverable: (name: string, status: DeliverableStatus, tbcReason?: string) => void;
  onBack: () => void;
  onNext: () => void;
}

type FilterType = 'ALL' | RequirementStatus;

const CARD_ACCENT_BAR: Record<RequirementStatus, string> = {
  CONFIRMED: 'bg-[#C7FF36]',
  UNCLEAR: 'bg-[#F7E84A]',
  MISSING: 'bg-[#FF2E91]',
  NEEDS_REVIEW: 'bg-[#171411]',
};

export function AnalysisStep({
  category,
  onChangeCategory,
  requirements,
  onUpdateRequirement,
  onDeleteRequirement,
  onAddRequirement,
  deliverables,
  onUpdateDeliverable,
  onDeleteDeliverable,
  onAddDeliverable,
  onBack,
  onNext,
}: AnalysisStepProps) {
  const [filter, setFilter] = useState<FilterType>('ALL');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState('');

  const [showAddReq, setShowAddReq] = useState(false);
  const [newReqTitle, setNewReqTitle] = useState('');
  const [newReqStatus, setNewReqStatus] = useState<RequirementStatus>('CONFIRMED');
  const [newReqQuote, setNewReqQuote] = useState('');

  const [newDelName, setNewDelName] = useState('');
  const [newDelStatus, setNewDelStatus] = useState<DeliverableStatus>('CONFIRMED');

  const counts = {
    ALL: requirements.length,
    CONFIRMED: requirements.filter((r) => r.status === 'CONFIRMED').length,
    UNCLEAR: requirements.filter((r) => r.status === 'UNCLEAR').length,
    MISSING: requirements.filter((r) => r.status === 'MISSING').length,
    NEEDS_REVIEW: requirements.filter((r) => r.status === 'NEEDS_REVIEW').length,
  };

  const filtered =
    filter === 'ALL'
      ? requirements
      : requirements.filter((r) => r.status === filter);

  const startEdit = (item: RequirementItem) => {
    setEditingId(item.id);
    setEditDraft(item.title);
  };

  const saveEdit = (id: string) => {
    if (editDraft.trim()) {
      onUpdateRequirement(id, {
        title: editDraft.trim(),
        isUserEdited: true,
      });
    }
    setEditingId(null);
  };

  const handleCreateReq = () => {
    if (!newReqTitle.trim()) return;
    onAddRequirement(newReqTitle.trim(), newReqStatus, newReqQuote.trim());
    setNewReqTitle('');
    setNewReqQuote('');
    setShowAddReq(false);
  };

  const handleCreateDel = () => {
    if (!newDelName.trim()) return;
    onAddDeliverable(
      newDelName.trim(),
      newDelStatus,
      newDelStatus === 'TO_BE_CONFIRMED'
        ? 'To be confirmed with client'
        : undefined
    );
    setNewDelName('');
  };

  return (
    <div className="space-y-8 br-enter">
      {/* Editorial Section Header */}
      <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-5 border-b-[3px] border-[#171411] pb-6">
        <div className="space-y-2 min-w-0">
          <div className="inline-flex items-center gap-2.5 sm:gap-3">
            <span className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#C7FF36] text-[#171411] border-2 border-[#171411] font-poster text-lg sm:text-xl flex items-center justify-center shrink-0">
              02
            </span>
            <span className="text-[10px] sm:text-[11px] font-extrabold uppercase tracking-[0.14em] sm:tracking-[0.15em] text-[#171411]">
              STEP 02 · REQUIREMENT LEDGER &amp; DELIVERABLES
            </span>
          </div>
          <h2 className="font-poster text-[2.1rem] sm:text-5xl lg:text-6xl uppercase text-[#171411] leading-[0.95] break-words">
            LET&apos;S MAKE THINGS CLEAR.
          </h2>
          <p className="text-sm text-[#77736C] max-w-2xl">
            Every requirement keeps its original client wording. Edit titles, reclassify statuses, or prune duplicates—your draft brief updates automatically.
          </p>
        </div>

        <div className="br-card-beige px-3.5 sm:px-4 py-3 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-2.5 w-full lg:w-auto shrink-0">
          <label
            htmlFor="project-category-select"
            className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-[#171411] whitespace-nowrap"
          >
            PROJECT CATEGORY:
          </label>
          <select
            id="project-category-select"
            value={category}
            onChange={(e) => onChangeCategory(e.target.value as ProjectCategory)}
            className="br-input w-full sm:w-auto min-w-0 px-3 py-2 text-base sm:text-sm font-bold cursor-pointer"
          >
            {(Object.keys(CATEGORY_LABELS) as ProjectCategory[]).map((cat) => (
              <option key={cat} value={cat}>
                {CATEGORY_LABELS[cat]}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Summary Counts Grid (Slightly Tilted Editorial Stat Cards) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="br-card p-4 bg-[#C7FF36] md:-rotate-[0.7deg]">
          <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#171411]">
            CONFIRMED
          </p>
          <p className="font-poster text-4xl sm:text-5xl font-mono-tabular text-[#171411] mt-1 leading-none">
            {counts.CONFIRMED}
          </p>
          <p className="text-xs font-semibold text-[#171411]/80 mt-1.5">
            Explicitly stated
          </p>
        </div>

        <div className="br-card p-4 bg-[#F7E84A] md:rotate-[0.6deg]">
          <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#171411]">
            UNCLEAR
          </p>
          <p className="font-poster text-4xl sm:text-5xl font-mono-tabular text-[#171411] mt-1 leading-none">
            {counts.UNCLEAR}
          </p>
          <p className="text-xs font-semibold text-[#171411]/80 mt-1.5">
            Subjective wording
          </p>
        </div>

        <div className="br-card p-4 bg-[#FF2E91] md:-rotate-[0.5deg]">
          <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#171411]">
            MISSING
          </p>
          <p className="font-poster text-4xl sm:text-5xl font-mono-tabular text-[#171411] mt-1 leading-none">
            {counts.MISSING}
          </p>
          <p className="text-xs font-semibold text-[#171411]/90 mt-1.5">
            Decisions needed
          </p>
        </div>

        <div className="br-card p-4 bg-[#171411] text-[#F2EBDD] md:rotate-[0.7deg]">
          <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#C7FF36]">
            NEEDS REVIEW
          </p>
          <p className="font-poster text-4xl sm:text-5xl font-mono-tabular text-[#F2EBDD] mt-1 leading-none">
            {counts.NEEDS_REVIEW}
          </p>
          <p className="text-xs font-semibold text-[#E8E0CE]/80 mt-1.5">
            Tentative clauses
          </p>
        </div>
      </div>

      {/* Filter Bar & Add Requirement */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div
          className="flex flex-wrap items-center gap-2"
          role="group"
          aria-label="Filter requirements by status"
        >
          {(
            [
              ['ALL', 'ALL'],
              ['CONFIRMED', 'CONFIRMED'],
              ['UNCLEAR', 'UNCLEAR'],
              ['MISSING', 'MISSING'],
              ['NEEDS_REVIEW', 'NEEDS REVIEW'],
            ] as Array<[FilterType, string]>
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              className={`px-3 py-1.5 text-xs font-editorial font-bold uppercase tracking-wider border-2 border-[#171411] rounded-[2px] cursor-pointer transition-colors whitespace-nowrap ${
                filter === key
                  ? 'bg-[#171411] text-[#C7FF36] shadow-[2px_2px_0px_#3568FF]'
                  : 'bg-[#FFFFFF] text-[#171411] hover:bg-[#C7FF36]'
              }`}
            >
              {label} <span className="font-mono-tabular">({counts[key]})</span>
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setShowAddReq((v) => !v)}
          className="br-btn w-full sm:w-auto justify-center bg-[#3568FF] text-[#FFFFFF] font-editorial uppercase tracking-wider font-bold text-xs px-4 py-2.5 min-h-[42px] inline-flex items-center gap-1.5 self-start sm:self-auto whitespace-nowrap cursor-pointer"
        >
          <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Add Requirement</span>
        </button>
      </div>

      {/* Add Requirement Drawer */}
      {showAddReq && (
        <div className="br-card-beige p-5 space-y-4">
          <h3 className="font-editorial text-lg font-bold uppercase">
            Add Manual Requirement
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="md:col-span-2">
              <label className="block text-xs font-bold uppercase mb-1" htmlFor="new-req-title">
                Requirement wording
              </label>
              <input
                id="new-req-title"
                type="text"
                value={newReqTitle}
                onChange={(e) => setNewReqTitle(e.target.value)}
                placeholder="e.g., Size filter on product catalog"
                className="br-input w-full px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase mb-1" htmlFor="new-req-status">
                Classification
              </label>
              <select
                id="new-req-status"
                value={newReqStatus}
                onChange={(e) => setNewReqStatus(e.target.value as RequirementStatus)}
                className="br-input w-full px-3 py-2 text-sm font-bold"
              >
                <option value="CONFIRMED">CONFIRMED</option>
                <option value="UNCLEAR">UNCLEAR</option>
                <option value="MISSING">MISSING</option>
                <option value="NEEDS_REVIEW">NEEDS REVIEW</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold uppercase mb-1" htmlFor="new-req-quote">
              Original client quote (optional)
            </label>
            <input
              id="new-req-quote"
              type="text"
              value={newReqQuote}
              onChange={(e) => setNewReqQuote(e.target.value)}
              placeholder="Paste exact sentence or leave empty if added from review"
              className="br-input w-full px-3 py-2 text-sm"
            />
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCreateReq}
              className="br-btn bg-[#C7FF36] text-[#171411] font-editorial uppercase font-bold text-xs px-4 py-2 cursor-pointer"
            >
              Add to Ledger
            </button>
            <button
              type="button"
              onClick={() => setShowAddReq(false)}
              className="text-xs font-bold uppercase text-[#77736C] hover:text-[#171411] px-3 py-2 cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Requirement Ledger Cards */}
      {filtered.length === 0 ? (
        <div className="br-card p-8 text-center space-y-2">
          <p className="font-editorial font-bold text-xl uppercase text-[#171411]">
            No requirements in this filter
          </p>
          <p className="text-sm text-[#77736C]">
            Switch filters above or add a requirement manually.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((item) => {
            const isEditing = editingId === item.id;
            return (
              <article
                key={item.id}
                className="br-card overflow-hidden"
              >
                <div className={`h-2 w-full border-b-2 border-[#171411] ${CARD_ACCENT_BAR[item.status]}`} />
                <div className="p-4 sm:p-5 space-y-3.5">
                  <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-3">
                    <div className="flex-1 space-y-2 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <StatusStamp status={item.status} />
                        {item.isUserEdited && (
                          <span className="text-[11px] font-extrabold uppercase tracking-wider bg-[#E8E0CE] border border-[#171411] px-2 py-0.5">
                            EDITED
                          </span>
                        )}
                      </div>

                      {isEditing ? (
                        <div className="flex flex-col sm:flex-row gap-2">
                          <input
                            type="text"
                            value={editDraft}
                            onChange={(e) => setEditDraft(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') saveEdit(item.id);
                              if (e.key === 'Escape') setEditingId(null);
                            }}
                            className="br-input flex-1 px-3 py-1.5 text-sm font-bold"
                            autoFocus
                          />
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => saveEdit(item.id)}
                              className="br-btn bg-[#C7FF36] text-[#171411] text-xs font-bold uppercase px-3 py-1.5 cursor-pointer"
                            >
                              Save
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingId(null)}
                              className="br-btn bg-[#FFFFFF] text-[#171411] text-xs font-bold uppercase px-3 py-1.5 cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      ) : (
                        <h3 className="font-editorial text-xl font-bold text-[#171411] break-words">
                          {item.title}
                        </h3>
                      )}
                    </div>

                    {/* Controls */}
                    <div className="flex flex-wrap items-center gap-2 w-full md:w-auto shrink-0">
                      <select
                        aria-label={`Change status for ${item.title}`}
                        value={item.status}
                        onChange={(e) =>
                          onUpdateRequirement(item.id, {
                            status: e.target.value as RequirementStatus,
                            isUserEdited: true,
                          })
                        }
                        className="br-input flex-1 md:flex-initial min-w-0 px-2.5 py-2 text-xs font-bold uppercase cursor-pointer"
                      >
                        <option value="CONFIRMED">CONFIRMED</option>
                        <option value="UNCLEAR">UNCLEAR</option>
                        <option value="MISSING">MISSING</option>
                        <option value="NEEDS_REVIEW">NEEDS REVIEW</option>
                      </select>

                      <button
                        type="button"
                        onClick={() => startEdit(item)}
                        aria-label={`Edit ${item.title}`}
                        className="p-2.5 min-h-[40px] min-w-[40px] flex items-center justify-center border-2 border-[#171411] rounded-[2px] bg-[#FFFFFF] hover:bg-[#C7FF36] transition-colors cursor-pointer"
                      >
                        <Edit3 className="w-4 h-4" aria-hidden="true" />
                      </button>

                      <button
                        type="button"
                        onClick={() => onDeleteRequirement(item.id)}
                        aria-label={`Delete ${item.title}`}
                        className="p-2.5 min-h-[40px] min-w-[40px] flex items-center justify-center border-2 border-[#171411] rounded-[2px] bg-[#FFFFFF] hover:bg-[#FF2E91] transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  {/* Source Quote & Explanation */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 pt-2 border-t-2 border-dashed border-[#171411]/25 text-sm">
                    <div className="bg-[#E8E0CE] border-2 border-[#171411] rounded-[2px] p-3 min-w-0">
                      <p className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-[#171411] mb-1">
                        ORIGINAL CLIENT STATEMENT
                      </p>
                      <p className="text-xs sm:text-sm text-[#171411] italic break-words [overflow-wrap:anywhere]">
                        {item.sourceQuote
                          ? `"${item.sourceQuote}"`
                          : 'Not mentioned in client request.'}
                      </p>
                    </div>

                    <div className="bg-[#F2EBDD] border-2 border-[#171411] rounded-[2px] p-3 min-w-0">
                      <p className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-[#77736C] mb-1">
                        CLASSIFICATION RATIONALE
                      </p>
                      <p className="text-xs sm:text-sm text-[#171411] leading-relaxed break-words">
                        {item.explanation}
                      </p>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Deliverables Checklist Section */}
      <section className="br-card p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b-2 border-[#171411] pb-3">
          <div>
            <h3 className="font-editorial text-2xl font-bold uppercase text-[#171411]">
              Deliverables Checklist
            </h3>
            <p className="text-xs sm:text-sm text-[#77736C]">
              Unclarified dependencies stay explicitly marked <strong className="text-[#171411]">TO BE CONFIRMED</strong>.
            </p>
          </div>
          <span className="br-tape-blue px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.12em] self-start">
            {deliverables.length} ITEMS
          </span>
        </div>

        <div className="space-y-2.5">
          {deliverables.map((del) => (
            <div
              key={del.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 bg-[#F2EBDD] border-2 border-[#171411] rounded-[2px]"
            >
              <div className="flex items-start gap-3 flex-1 min-w-0">
                <button
                  type="button"
                  onClick={() =>
                    onUpdateDeliverable(del.id, { completed: !del.completed })
                  }
                  aria-label={`Toggle ${del.name}`}
                  className="mt-0.5 shrink-0 cursor-pointer text-[#171411]"
                >
                  {del.completed ? (
                    <CheckSquare className="w-5 h-5 text-[#171411] fill-[#C7FF36]" aria-hidden="true" />
                  ) : (
                    <Square className="w-5 h-5" aria-hidden="true" />
                  )}
                </button>

                <div className="flex-1 min-w-0 space-y-1">
                  <input
                    type="text"
                    value={del.name}
                    onChange={(e) =>
                      onUpdateDeliverable(del.id, { name: e.target.value })
                    }
                    className={`w-full bg-transparent font-bold text-sm focus:bg-[#FFFFFF] focus:px-2 focus:py-0.5 rounded-[2px] border border-transparent focus:border-[#171411] ${
                      del.completed ? 'line-through text-[#77736C]' : 'text-[#171411]'
                    }`}
                  />
                  {del.status === 'TO_BE_CONFIRMED' && (
                    <p className="text-xs font-bold text-[#171411] bg-[#F7E84A] inline-block px-2 py-0.5 border border-[#171411]">
                      {del.tbcReason || 'To be confirmed with client.'}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto shrink-0">
                <select
                  aria-label={`Deliverable status for ${del.name}`}
                  value={del.status}
                  onChange={(e) => {
                    const nextStatus = e.target.value as DeliverableStatus;
                    onUpdateDeliverable(del.id, {
                      status: nextStatus,
                      tbcReason:
                        nextStatus === 'TO_BE_CONFIRMED'
                          ? del.tbcReason || 'To be confirmed with client.'
                          : undefined,
                    });
                  }}
                  className="br-input flex-1 sm:flex-initial min-w-0 px-2.5 py-1.5 text-xs font-bold uppercase cursor-pointer"
                >
                  <option value="CONFIRMED">Confirmed</option>
                  <option value="TO_BE_CONFIRMED">To be confirmed</option>
                </select>
                <button
                  type="button"
                  onClick={() => onDeleteDeliverable(del.id)}
                  aria-label={`Delete deliverable ${del.name}`}
                  className="p-2 min-h-[38px] min-w-[38px] flex items-center justify-center border-2 border-[#171411] rounded-[2px] bg-[#FFFFFF] hover:bg-[#FF2E91] cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Add Deliverable Row */}
        <div className="flex flex-col sm:flex-row gap-2 pt-2">
          <input
            type="text"
            value={newDelName}
            onChange={(e) => setNewDelName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleCreateDel();
            }}
            placeholder="Add new deliverable item..."
            className="br-input flex-1 min-w-0 px-3 py-2 text-base sm:text-sm"
          />
          <select
            value={newDelStatus}
            onChange={(e) => setNewDelStatus(e.target.value as DeliverableStatus)}
            className="br-input w-full sm:w-auto min-w-0 px-3 py-2 text-base sm:text-sm font-bold"
          >
            <option value="CONFIRMED">Confirmed</option>
            <option value="TO_BE_CONFIRMED">To be confirmed</option>
          </select>
          <button
            type="button"
            onClick={handleCreateDel}
            className="br-btn w-full sm:w-auto bg-[#171411] text-[#C7FF36] font-editorial uppercase tracking-wider font-bold text-xs px-4 py-2.5 min-h-[42px] inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Add Item</span>
          </button>
        </div>
      </section>

      {/* Bottom Step Navigation */}
      <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3 pt-2">
        <button
          type="button"
          onClick={onBack}
          className="br-btn w-full sm:w-auto bg-[#FFFFFF] text-[#171411] font-editorial uppercase tracking-wider font-bold text-sm px-5 py-3 min-h-[46px] inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Back to Request</span>
        </button>

        <button
          type="button"
          onClick={onNext}
          className="br-btn w-full sm:w-auto bg-[#C7FF36] text-[#171411] font-editorial uppercase tracking-wider font-bold text-sm px-6 py-3 min-h-[48px] inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          <span>Next: Questions &amp; Clarifications</span>
          <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
