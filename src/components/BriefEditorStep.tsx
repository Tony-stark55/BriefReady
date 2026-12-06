import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckSquare,
  Edit3,
  Eye,
  Plus,
  RotateCcw,
  Save,
  Square,
  Trash2,
} from 'lucide-react';
import { CATEGORY_LABELS } from '../analyzer';
import {
  BriefDocument,
  ClarificationQuestion,
  ClientReplyEntry,
  DeliverableItem,
  DeliverableStatus,
  RequirementItem,
  RequirementStatus,
} from '../types';
import { StatusStamp } from './StatusStamp';

interface BriefEditorStepProps {
  brief: BriefDocument;
  onUpdateBrief: (patch: Partial<BriefDocument>) => void;
  requirements: RequirementItem[];
  onUpdateRequirement: (id: string, patch: Partial<RequirementItem>) => void;
  onDeleteRequirement: (id: string) => void;
  onAddRequirement: (title: string, status: RequirementStatus, sourceQuote: string) => void;
  deliverables: DeliverableItem[];
  onUpdateDeliverable: (id: string, patch: Partial<DeliverableItem>) => void;
  onDeleteDeliverable: (id: string) => void;
  onAddDeliverable: (name: string, status: DeliverableStatus, tbcReason?: string) => void;
  questions: ClarificationQuestion[];
  onUpdateQuestion: (id: string, patch: Partial<ClarificationQuestion>) => void;
  onDeleteQuestion: (id: string) => void;
  onAddQuestion: (question: string) => void;
  replies: ClientReplyEntry[];
  onSaveSession: () => void;
  onResetBrief: () => void;
  onBack: () => void;
  onNext: () => void;
}

export function BriefEditorStep({
  brief,
  onUpdateBrief,
  requirements,
  onUpdateRequirement,
  onDeleteRequirement,
  onAddRequirement,
  deliverables,
  onUpdateDeliverable,
  onDeleteDeliverable,
  onAddDeliverable,
  questions,
  onUpdateQuestion,
  onDeleteQuestion,
  onAddQuestion,
  replies,
  onSaveSession,
  onResetBrief,
  onBack,
  onNext,
}: BriefEditorStepProps) {
  const [editingMode, setEditingMode] = useState(true);
  const [saveNotice, setSaveNotice] = useState<string | null>(null);

  const [newConfirmed, setNewConfirmed] = useState('');
  const [newUnclear, setNewUnclear] = useState('');
  const [newMissing, setNewMissing] = useState('');
  const [newDel, setNewDel] = useState('');
  const [newQ, setNewQ] = useState('');
  const [newAssumption, setNewAssumption] = useState('');
  const [newAwaiting, setNewAwaiting] = useState('');
  const [newOutOfScope, setNewOutOfScope] = useState('');

  const confirmed = requirements.filter((r) => r.status === 'CONFIRMED');
  const unclear = requirements.filter(
    (r) => r.status === 'UNCLEAR' || r.status === 'NEEDS_REVIEW'
  );
  const missing = requirements.filter((r) => r.status === 'MISSING');

  const handleSave = () => {
    onSaveSession();
    setSaveNotice('Saved!');
    setTimeout(() => setSaveNotice(null), 3000);
  };

  const updateListField = (
    field: 'assumptions' | 'awaitingConfirmation' | 'outOfScope',
    index: number,
    value: string
  ) => {
    const next = [...brief[field]];
    next[index] = value;
    onUpdateBrief({ [field]: next });
  };

  const removeListField = (
    field: 'assumptions' | 'awaitingConfirmation' | 'outOfScope',
    index: number
  ) => {
    const next = brief[field].filter((_, i) => i !== index);
    onUpdateBrief({ [field]: next });
  };

  const addListField = (
    field: 'assumptions' | 'awaitingConfirmation' | 'outOfScope',
    value: string,
    clearFn: (v: string) => void
  ) => {
    if (!value.trim()) return;
    onUpdateBrief({ [field]: [...brief[field], value.trim()] });
    clearFn('');
  };

  return (
    <div className="space-y-6 br-enter">
      {/* Editorial Section Header & Action Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4 border-b-[3px] border-[#171411] pb-6">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="w-10 h-10 rounded-full bg-[#3568FF] text-[#FFFFFF] border-2 border-[#171411] font-poster text-xl flex items-center justify-center shrink-0">
              04
            </span>
            <span className="text-[11px] font-extrabold uppercase tracking-[0.15em] text-[#171411]">
              STEP 04 · DRAFT PROJECT BRIEF EDITOR
            </span>
            {brief.hasManualEdits && (
              <span className="text-[11px] font-extrabold uppercase tracking-wider bg-[#FF2E91] text-[#171411] border-2 border-[#171411] px-2 py-0.5">
                MANUAL EDITS ACTIVE
              </span>
            )}
          </div>
          <h2 className="font-poster text-[2.1rem] sm:text-5xl lg:text-6xl uppercase text-[#171411] leading-[0.95] break-words">
            TURN CHAOS INTO A BRIEF.
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:flex sm:flex-wrap items-center gap-2 sm:gap-2.5 w-full lg:w-auto">
          <button
            type="button"
            onClick={() => setEditingMode((v) => !v)}
            className={`br-btn w-full sm:w-auto justify-center font-editorial uppercase tracking-wider font-bold text-xs px-3.5 py-2.5 min-h-[42px] inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
              editingMode
                ? 'bg-[#171411] text-[#C7FF36]'
                : 'bg-[#FFFFFF] text-[#171411]'
            }`}
          >
            {editingMode ? (
              <>
                <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Reading View</span>
              </>
            ) : (
              <>
                <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Edit Mode</span>
              </>
            )}
          </button>

          <div className="grid grid-cols-2 sm:flex gap-2">
            <button
              type="button"
              onClick={handleSave}
              className="br-btn justify-center bg-[#C7FF36] text-[#171411] font-editorial uppercase tracking-wider font-bold text-xs px-3.5 py-2.5 min-h-[42px] inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{saveNotice || 'Save Session'}</span>
            </button>

            <button
              type="button"
              onClick={onResetBrief}
              className="br-btn justify-center bg-[#FFFFFF] text-[#171411] font-editorial uppercase tracking-wider font-bold text-xs px-3.5 py-2.5 min-h-[42px] inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Reset Brief</span>
            </button>
          </div>
        </div>
      </div>

      {/* Editorial Document Sheet */}
      <div className="bg-[#FFFFFF] border-[3px] border-[#171411] shadow-[4px_4px_0px_#171411] sm:shadow-[6px_6px_0px_#171411] rounded-[2px] p-4 sm:p-8 lg:p-10 space-y-7 sm:space-y-8">
        {/* Document Masthead */}
        <div className="border-b-[3px] border-[#171411] pb-5 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="br-tape-blue px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-[0.14em]">
              {CATEGORY_LABELS[brief.projectCategory]}
            </span>
            <span className="text-[11px] font-mono-tabular font-bold uppercase text-[#77736C]">
              9-SECTION SCOPE DOCUMENT
            </span>
          </div>
          {editingMode ? (
            <input
              type="text"
              value={brief.projectTitle}
              onChange={(e) => onUpdateBrief({ projectTitle: e.target.value })}
              aria-label="Project title"
              className="br-input w-full px-3 py-2 font-editorial text-2xl sm:text-3xl font-bold uppercase"
            />
          ) : (
            <h3 className="font-poster text-3xl sm:text-4xl uppercase text-[#171411]">
              {brief.projectTitle}
            </h3>
          )}
        </div>

        {/* A. PROJECT OVERVIEW */}
        <section className="space-y-2.5">
          <div className="flex items-center gap-2.5">
            <span className="bg-[#171411] text-[#C7FF36] font-poster text-sm px-2 py-0.5">
              A
            </span>
            <h4 className="font-editorial text-xl font-bold uppercase tracking-wide text-[#171411]">
              Project Overview
            </h4>
          </div>
          {editingMode ? (
            <textarea
              rows={3}
              value={brief.overview}
              onChange={(e) => onUpdateBrief({ overview: e.target.value })}
              aria-label="Project overview"
              className="br-input w-full p-3 text-sm leading-relaxed"
            />
          ) : (
            <p className="text-sm sm:text-base text-[#171411] leading-relaxed">
              {brief.overview}
            </p>
          )}
        </section>

        {/* B. ORIGINAL CLIENT REQUEST */}
        <section className="space-y-2.5">
          <div className="flex items-center gap-2.5">
            <span className="bg-[#171411] text-[#F2EBDD] font-poster text-sm px-2 py-0.5">
              B
            </span>
            <h4 className="font-editorial text-xl font-bold uppercase tracking-wide text-[#171411]">
              Original Client Request (Verbatim)
            </h4>
          </div>
          <blockquote className="p-3.5 sm:p-4 bg-[#E8E0CE] border-2 border-[#171411] rounded-[2px] text-sm text-[#171411] italic leading-relaxed break-words [overflow-wrap:anywhere]">
            &ldquo;{brief.originalRequest}&rdquo;
          </blockquote>
        </section>

        {/* C. CONFIRMED REQUIREMENTS */}
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="bg-[#C7FF36] text-[#171411] border border-[#171411] font-poster text-sm px-2 py-0.5">
                C
              </span>
              <h4 className="font-editorial text-xl font-bold uppercase tracking-wide text-[#171411]">
                Confirmed Requirements
              </h4>
            </div>
            <StatusStamp status="CONFIRMED" />
          </div>
          {confirmed.length === 0 ? (
            <p className="text-sm text-[#77736C] italic">
              No confirmed requirements yet — clarification needed before development.
            </p>
          ) : (
            <div className="space-y-2">
              {confirmed.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col sm:flex-row sm:items-center gap-2 p-3 bg-[#F2EBDD] border-2 border-[#171411] rounded-[2px]"
                >
                  <div className="flex-1 min-w-0 space-y-1">
                    {editingMode ? (
                      <input
                        type="text"
                        value={item.title}
                        onChange={(e) =>
                          onUpdateRequirement(item.id, {
                            title: e.target.value,
                            isUserEdited: true,
                          })
                        }
                        className="br-input w-full px-2.5 py-1.5 text-base sm:text-sm font-bold"
                      />
                    ) : (
                      <p className="text-sm font-bold text-[#171411] break-words [overflow-wrap:anywhere]">
                        {item.title}
                      </p>
                    )}
                    {item.sourceQuote && (
                      <p className="text-xs text-[#77736C] italic break-words [overflow-wrap:anywhere]">
                        Source: &ldquo;{item.sourceQuote}&rdquo;
                      </p>
                    )}
                  </div>
                  {editingMode && (
                    <button
                      type="button"
                      onClick={() => onDeleteRequirement(item.id)}
                      aria-label={`Remove ${item.title}`}
                      className="p-1.5 border-2 border-[#171411] rounded-[2px] bg-[#FFFFFF] hover:bg-[#FF2E91] self-end sm:self-center cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
          {editingMode && (
            <div className="flex gap-2">
              <input
                type="text"
                value={newConfirmed}
                onChange={(e) => setNewConfirmed(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && newConfirmed.trim()) {
                    onAddRequirement(newConfirmed.trim(), 'CONFIRMED', '');
                    setNewConfirmed('');
                  }
                }}
                placeholder="Add confirmed requirement..."
                className="br-input flex-1 min-w-0 px-3 py-1.5 text-sm"
              />
              <button
                type="button"
                onClick={() => {
                  if (!newConfirmed.trim()) return;
                  onAddRequirement(newConfirmed.trim(), 'CONFIRMED', '');
                  setNewConfirmed('');
                }}
                className="br-btn bg-[#171411] text-[#C7FF36] font-editorial uppercase text-xs font-bold px-3.5 py-1.5 inline-flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Add</span>
              </button>
            </div>
          )}
        </section>

        {/* D. UNCLEAR REQUIREMENTS */}
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="bg-[#F7E84A] text-[#171411] border border-[#171411] font-poster text-sm px-2 py-0.5">
                D
              </span>
              <h4 className="font-editorial text-xl font-bold uppercase tracking-wide text-[#171411]">
                Unclear Requirements
              </h4>
            </div>
            <StatusStamp status="UNCLEAR" />
          </div>
          {unclear.length === 0 ? (
            <p className="text-sm text-[#77736C]">No unclear items flagged.</p>
          ) : (
            <div className="space-y-2">
              {unclear.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col sm:flex-row sm:items-start gap-2 p-3 bg-[#F2EBDD] border-2 border-[#171411] rounded-[2px]"
                >
                  <div className="flex-1 min-w-0 space-y-1">
                    {editingMode ? (
                      <input
                        type="text"
                        value={item.title}
                        onChange={(e) =>
                          onUpdateRequirement(item.id, {
                            title: e.target.value,
                            isUserEdited: true,
                          })
                        }
                        className="br-input w-full px-2.5 py-1.5 text-base sm:text-sm font-bold"
                      />
                    ) : (
                      <p className="text-sm font-bold text-[#171411] break-words [overflow-wrap:anywhere]">
                        {item.title}
                      </p>
                    )}
                    {item.sourceQuote && (
                      <p className="text-xs text-[#77736C] italic break-words [overflow-wrap:anywhere]">
                        Original wording: &ldquo;{item.sourceQuote}&rdquo;
                      </p>
                    )}
                    <p className="text-xs text-[#171411]/80 break-words">{item.explanation}</p>
                  </div>
                  {editingMode && (
                    <button
                      type="button"
                      onClick={() => onDeleteRequirement(item.id)}
                      aria-label={`Remove ${item.title}`}
                      className="p-1.5 border-2 border-[#171411] rounded-[2px] bg-[#FFFFFF] hover:bg-[#FF2E91] self-end sm:self-center cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
          {editingMode && (
            <div className="flex gap-2">
              <input
                type="text"
                value={newUnclear}
                onChange={(e) => setNewUnclear(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && newUnclear.trim()) {
                    onAddRequirement(newUnclear.trim(), 'UNCLEAR', '');
                    setNewUnclear('');
                  }
                }}
                placeholder="Add unclear requirement..."
                className="br-input flex-1 min-w-0 px-3 py-1.5 text-sm"
              />
              <button
                type="button"
                onClick={() => {
                  if (!newUnclear.trim()) return;
                  onAddRequirement(newUnclear.trim(), 'UNCLEAR', '');
                  setNewUnclear('');
                }}
                className="br-btn bg-[#171411] text-[#C7FF36] font-editorial uppercase text-xs font-bold px-3.5 py-1.5 inline-flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Add</span>
              </button>
            </div>
          )}
        </section>

        {/* E. MISSING DECISIONS */}
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="bg-[#FF2E91] text-[#171411] border border-[#171411] font-poster text-sm px-2 py-0.5">
                E
              </span>
              <h4 className="font-editorial text-xl font-bold uppercase tracking-wide text-[#171411]">
                Missing Decisions
              </h4>
            </div>
            <StatusStamp status="MISSING" />
          </div>
          {missing.length === 0 ? (
            <p className="text-sm text-[#77736C]">No missing decisions listed.</p>
          ) : (
            <div className="space-y-2">
              {missing.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col sm:flex-row sm:items-center gap-2 p-3 bg-[#E8E0CE] border-2 border-[#171411] rounded-[2px]"
                >
                  <div className="flex-1 space-y-1">
                    {editingMode ? (
                      <input
                        type="text"
                        value={item.title}
                        onChange={(e) =>
                          onUpdateRequirement(item.id, {
                            title: e.target.value,
                            isUserEdited: true,
                          })
                        }
                        className="br-input w-full px-2.5 py-1 text-sm font-bold"
                      />
                    ) : (
                      <p className="text-sm font-bold text-[#171411]">
                        {item.title} — <span className="underline">To be confirmed</span>
                      </p>
                    )}
                    <p className="text-xs text-[#77736C]">{item.explanation}</p>
                  </div>
                  {editingMode && (
                    <button
                      type="button"
                      onClick={() => onDeleteRequirement(item.id)}
                      aria-label={`Remove ${item.title}`}
                      className="p-1.5 border-2 border-[#171411] rounded-[2px] bg-[#FFFFFF] hover:bg-[#FF2E91] self-end sm:self-center cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
          {editingMode && (
            <div className="flex gap-2">
              <input
                type="text"
                value={newMissing}
                onChange={(e) => setNewMissing(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && newMissing.trim()) {
                    onAddRequirement(newMissing.trim(), 'MISSING', '');
                    setNewMissing('');
                  }
                }}
                placeholder="Add missing decision..."
                className="br-input flex-1 min-w-0 px-3 py-1.5 text-sm"
              />
              <button
                type="button"
                onClick={() => {
                  if (!newMissing.trim()) return;
                  onAddRequirement(newMissing.trim(), 'MISSING', '');
                  setNewMissing('');
                }}
                className="br-btn bg-[#171411] text-[#C7FF36] font-editorial uppercase text-xs font-bold px-3.5 py-1.5 inline-flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Add</span>
              </button>
            </div>
          )}
        </section>

        {/* F. DELIVERABLES CHECKLIST */}
        <section className="space-y-3">
          <div className="flex items-center gap-2.5">
            <span className="bg-[#3568FF] text-[#FFFFFF] border border-[#171411] font-poster text-sm px-2 py-0.5">
              F
            </span>
            <h4 className="font-editorial text-xl font-bold uppercase tracking-wide text-[#171411]">
              Deliverables Checklist
            </h4>
          </div>
          <div className="space-y-2">
            {deliverables.map((del) => (
              <div
                key={del.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-2.5 bg-[#F2EBDD] border-2 border-[#171411] rounded-[2px]"
              >
                <div className="flex items-center gap-2.5 flex-1 min-w-0">
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateDeliverable(del.id, { completed: !del.completed })
                    }
                    className="cursor-pointer shrink-0"
                  >
                    {del.completed ? (
                      <CheckSquare className="w-4 h-4 fill-[#C7FF36]" aria-hidden="true" />
                    ) : (
                      <Square className="w-4 h-4" aria-hidden="true" />
                    )}
                  </button>
                  {editingMode ? (
                    <input
                      type="text"
                      value={del.name}
                      onChange={(e) =>
                        onUpdateDeliverable(del.id, { name: e.target.value })
                      }
                      className="br-input flex-1 min-w-0 px-2 py-1 text-sm font-bold"
                    />
                  ) : (
                    <span
                      className={`text-sm font-bold ${
                        del.completed ? 'line-through text-[#77736C]' : 'text-[#171411]'
                      }`}
                    >
                      {del.name}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto justify-between sm:justify-end shrink-0">
                  {editingMode ? (
                    <select
                      aria-label={`Status for ${del.name}`}
                      value={del.status}
                      onChange={(e) => {
                        const nextStatus = e.target.value as DeliverableStatus;
                        onUpdateDeliverable(del.id, {
                          status: nextStatus,
                          tbcReason:
                            nextStatus === 'TO_BE_CONFIRMED'
                              ? del.tbcReason || 'To be confirmed with client'
                              : undefined,
                        });
                      }}
                      className="br-input flex-1 sm:flex-initial min-w-0 px-2.5 py-1.5 text-xs font-bold uppercase cursor-pointer"
                    >
                      <option value="CONFIRMED">Confirmed</option>
                      <option value="TO_BE_CONFIRMED">To be confirmed</option>
                    </select>
                  ) : (
                    <StatusStamp status={del.status} />
                  )}
                  {editingMode && (
                    <button
                      type="button"
                      onClick={() => onDeleteDeliverable(del.id)}
                      aria-label={`Remove deliverable ${del.name}`}
                      className="p-2 min-h-[36px] min-w-[36px] flex items-center justify-center border-2 border-[#171411] rounded-[2px] bg-[#FFFFFF] hover:bg-[#FF2E91] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
          {editingMode && (
            <div className="flex gap-2">
              <input
                type="text"
                value={newDel}
                onChange={(e) => setNewDel(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && newDel.trim()) {
                    onAddDeliverable(
                      newDel.trim(),
                      'TO_BE_CONFIRMED',
                      'To be confirmed with client'
                    );
                    setNewDel('');
                  }
                }}
                placeholder="Add deliverable..."
                className="br-input flex-1 min-w-0 px-3 py-1.5 text-sm"
              />
              <button
                type="button"
                onClick={() => {
                  if (!newDel.trim()) return;
                  onAddDeliverable(
                    newDel.trim(),
                    'TO_BE_CONFIRMED',
                    'To be confirmed with client'
                  );
                  setNewDel('');
                }}
                className="br-btn bg-[#171411] text-[#C7FF36] font-editorial uppercase text-xs font-bold px-3.5 py-1.5 inline-flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Add</span>
              </button>
            </div>
          )}
        </section>

        {/* G. QUESTIONS FOR THE CLIENT */}
        <section className="space-y-3">
          <div className="flex items-center gap-2.5">
            <span className="bg-[#171411] text-[#FF2E91] border border-[#171411] font-poster text-sm px-2 py-0.5">
              G
            </span>
            <h4 className="font-editorial text-xl font-bold uppercase tracking-wide text-[#171411]">
              Questions for the Client
            </h4>
          </div>
          {questions.length === 0 ? (
            <p className="text-sm text-[#77736C]">No client questions listed.</p>
          ) : (
            <div className="space-y-2">
              {questions.map((q, idx) => (
                <div
                  key={q.id}
                  className="flex items-center gap-2 p-2.5 bg-[#F2EBDD] border-2 border-[#171411] rounded-[2px]"
                >
                  <span className="font-mono-tabular text-xs font-extrabold text-[#171411] shrink-0">
                    {idx + 1}.
                  </span>
                  {editingMode ? (
                    <input
                      type="text"
                      value={q.question}
                      onChange={(e) =>
                        onUpdateQuestion(q.id, { question: e.target.value })
                      }
                      className="br-input flex-1 min-w-0 px-2.5 py-1 text-sm"
                    />
                  ) : (
                    <span className="text-sm text-[#171411] flex-1">{q.question}</span>
                  )}
                  {editingMode && (
                    <button
                      type="button"
                      onClick={() => onDeleteQuestion(q.id)}
                      aria-label={`Remove question ${idx + 1}`}
                      className="p-1.5 border-2 border-[#171411] rounded-[2px] bg-[#FFFFFF] hover:bg-[#FF2E91] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
          {editingMode && (
            <div className="flex gap-2">
              <input
                type="text"
                value={newQ}
                onChange={(e) => setNewQ(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && newQ.trim()) {
                    onAddQuestion(newQ.trim());
                    setNewQ('');
                  }
                }}
                placeholder="Add question for client..."
                className="br-input flex-1 min-w-0 px-3 py-1.5 text-sm"
              />
              <button
                type="button"
                onClick={() => {
                  if (!newQ.trim()) return;
                  onAddQuestion(newQ.trim());
                  setNewQ('');
                }}
                className="br-btn bg-[#171411] text-[#C7FF36] font-editorial uppercase text-xs font-bold px-3.5 py-1.5 inline-flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Add</span>
              </button>
            </div>
          )}
        </section>

        {/* H. SCOPE AND ASSUMPTIONS */}
        <section className="space-y-4">
          <div className="flex items-center gap-2.5">
            <span className="bg-[#171411] text-[#C7FF36] font-poster text-sm px-2 py-0.5">
              H
            </span>
            <h4 className="font-editorial text-xl font-bold uppercase tracking-wide text-[#171411]">
              Scope and Assumptions
            </h4>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="p-4 bg-[#C7FF36]/25 border-2 border-[#171411] rounded-[2px] space-y-2">
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#171411]">
                1. EXPLICITLY REQUESTED WORK
              </p>
              {confirmed.length === 0 ? (
                <p className="text-xs text-[#77736C]">None explicitly confirmed yet.</p>
              ) : (
                <ul className="list-disc pl-4 text-xs sm:text-sm space-y-1 text-[#171411]">
                  {confirmed.map((c) => (
                    <li key={c.id}>{c.title}</li>
                  ))}
                </ul>
              )}
            </div>

            <div className="p-4 bg-[#F2EBDD] border-2 border-[#171411] rounded-[2px] space-y-2.5">
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#171411]">
                2. POSSIBLE ASSUMPTIONS (UNCONFIRMED)
              </p>
              <div className="space-y-1.5">
                {brief.assumptions.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-1.5">
                    {editingMode ? (
                      <>
                        <input
                          type="text"
                          value={item}
                          onChange={(e) =>
                            updateListField('assumptions', idx, e.target.value)
                          }
                          className="br-input flex-1 px-2 py-1 text-xs"
                        />
                        <button
                          type="button"
                          onClick={() => removeListField('assumptions', idx)}
                          aria-label="Remove assumption"
                          className="p-1 border-2 border-[#171411] rounded-[2px] bg-[#FFFFFF] cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" aria-hidden="true" />
                        </button>
                      </>
                    ) : (
                      <p className="text-xs sm:text-sm text-[#171411]">• {item}</p>
                    )}
                  </div>
                ))}
              </div>
              {editingMode && (
                <div className="flex gap-1.5 pt-1">
                  <input
                    type="text"
                    value={newAssumption}
                    onChange={(e) => setNewAssumption(e.target.value)}
                    placeholder="Add assumption..."
                    className="br-input flex-1 min-w-0 px-2 py-1 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      addListField('assumptions', newAssumption, setNewAssumption)
                    }
                    className="br-btn bg-[#171411] text-[#C7FF36] text-xs font-bold uppercase px-2.5 py-1 cursor-pointer"
                  >
                    Add
                  </button>
                </div>
              )}
            </div>

            <div className="p-4 bg-[#F7E84A]/35 border-2 border-[#171411] rounded-[2px] space-y-2.5">
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#171411]">
                3. ITEMS AWAITING CONFIRMATION
              </p>
              <div className="space-y-1.5">
                {brief.awaitingConfirmation.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-1.5">
                    {editingMode ? (
                      <>
                        <input
                          type="text"
                          value={item}
                          onChange={(e) =>
                            updateListField('awaitingConfirmation', idx, e.target.value)
                          }
                          className="br-input flex-1 px-2 py-1 text-xs"
                        />
                        <button
                          type="button"
                          onClick={() => removeListField('awaitingConfirmation', idx)}
                          aria-label="Remove awaiting confirmation item"
                          className="p-1 border-2 border-[#171411] rounded-[2px] bg-[#FFFFFF] cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" aria-hidden="true" />
                        </button>
                      </>
                    ) : (
                      <p className="text-xs sm:text-sm text-[#171411]">• {item}</p>
                    )}
                  </div>
                ))}
              </div>
              {editingMode && (
                <div className="flex gap-1.5 pt-1">
                  <input
                    type="text"
                    value={newAwaiting}
                    onChange={(e) => setNewAwaiting(e.target.value)}
                    placeholder="Add item awaiting confirmation..."
                    className="br-input flex-1 min-w-0 px-2 py-1 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      addListField('awaitingConfirmation', newAwaiting, setNewAwaiting)
                    }
                    className="br-btn bg-[#171411] text-[#C7FF36] text-xs font-bold uppercase px-2.5 py-1 cursor-pointer"
                  >
                    Add
                  </button>
                </div>
              )}
            </div>

            <div className="p-4 bg-[#FF2E91]/15 border-2 border-[#171411] rounded-[2px] space-y-2.5">
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#171411]">
                4. WORK NOT AGREED UPON / SCOPE BOUNDARIES
              </p>
              <div className="space-y-1.5">
                {brief.outOfScope.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-1.5">
                    {editingMode ? (
                      <>
                        <input
                          type="text"
                          value={item}
                          onChange={(e) =>
                            updateListField('outOfScope', idx, e.target.value)
                          }
                          className="br-input flex-1 px-2 py-1 text-xs"
                        />
                        <button
                          type="button"
                          onClick={() => removeListField('outOfScope', idx)}
                          aria-label="Remove scope boundary"
                          className="p-1 border-2 border-[#171411] rounded-[2px] bg-[#FFFFFF] cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" aria-hidden="true" />
                        </button>
                      </>
                    ) : (
                      <p className="text-xs sm:text-sm text-[#171411]">• {item}</p>
                    )}
                  </div>
                ))}
              </div>
              {editingMode && (
                <div className="flex gap-1.5 pt-1">
                  <input
                    type="text"
                    value={newOutOfScope}
                    onChange={(e) => setNewOutOfScope(e.target.value)}
                    placeholder="Add out-of-scope boundary..."
                    className="br-input flex-1 min-w-0 px-2 py-1 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      addListField('outOfScope', newOutOfScope, setNewOutOfScope)
                    }
                    className="br-btn bg-[#171411] text-[#C7FF36] text-xs font-bold uppercase px-2.5 py-1 cursor-pointer"
                  >
                    Add
                  </button>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* I. CLIENT CLARIFICATION HISTORY */}
        <section className="space-y-3">
          <div className="flex items-center gap-2.5">
            <span className="bg-[#E8E0CE] text-[#171411] border border-[#171411] font-poster text-sm px-2 py-0.5">
              I
            </span>
            <h4 className="font-editorial text-xl font-bold uppercase tracking-wide text-[#171411]">
              Client Clarification History
            </h4>
          </div>
          {replies.length === 0 ? (
            <p className="text-sm text-[#77736C]">
              No follow-up client replies logged in this session yet.
            </p>
          ) : (
            <div className="space-y-3">
              {replies.map((r, rIdx) => (
                <div
                  key={r.id}
                  className="p-3.5 bg-[#E8E0CE] border-2 border-[#171411] rounded-[2px] space-y-2"
                >
                  <p className="text-xs font-extrabold font-mono-tabular text-[#3568FF]">
                    REPLY #{rIdx + 1} · {r.timestamp}
                  </p>
                  <p className="text-xs sm:text-sm italic text-[#171411] break-words [overflow-wrap:anywhere]">
                    &ldquo;{r.rawReply}&rdquo;
                  </p>
                  <ul className="space-y-1 text-xs">
                    {r.changes.map((chg) => (
                      <li key={chg.id} className="flex flex-wrap items-center gap-2">
                        <StatusStamp status={chg.status} />
                        <span className="font-bold text-[#171411] break-words [overflow-wrap:anywhere]">
                          {chg.originalRequirement}
                        </span>
                        <span className="text-[#77736C] break-words [overflow-wrap:anywhere]">
                          → {chg.laterStatement}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Bottom Navigation */}
      <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3 pt-2">
        <button
          type="button"
          onClick={onBack}
          className="br-btn w-full sm:w-auto bg-[#FFFFFF] text-[#171411] font-editorial uppercase tracking-wider font-bold text-sm px-5 py-3 min-h-[46px] inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Back to Clarifications</span>
        </button>

        <button
          type="button"
          onClick={onNext}
          className="br-btn w-full sm:w-auto bg-[#C7FF36] text-[#171411] font-editorial uppercase tracking-wider font-bold text-sm px-6 py-3 min-h-[48px] inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          <span>Next: Final Review &amp; Export</span>
          <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
