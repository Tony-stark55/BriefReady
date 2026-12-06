import { useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  GitCompare,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { copyTextWithFallback, formatQuestionsAsText } from '../briefGenerator';
import { SAMPLE_CLIENT_REPLY } from '../sampleData';
import {
  ClarificationChange,
  ClarificationQuestion,
  ClientReplyEntry,
  ReplyChangeStatus,
} from '../types';
import { StatusStamp } from './StatusStamp';

interface ClarificationsStepProps {
  questions: ClarificationQuestion[];
  onUpdateQuestion: (id: string, patch: Partial<ClarificationQuestion>) => void;
  onDeleteQuestion: (id: string) => void;
  onAddQuestion: (question: string) => void;
  replies: ClientReplyEntry[];
  onCompareReply: (replyText: string) => void;
  onUpdateReplyChange: (
    replyId: string,
    changeId: string,
    patch: Partial<ClarificationChange>
  ) => void;
  onApplyChangeToLedger: (replyId: string, changeId: string) => void;
  onApplyAllChanges: (replyId: string) => void;
  onResolveConflict: (
    replyId: string,
    changeId: string,
    resolution: 'keep_original' | 'accept_new' | 'mark_resolved'
  ) => void;
  onBack: () => void;
  onNext: () => void;
}

export function ClarificationsStep({
  questions,
  onUpdateQuestion,
  onDeleteQuestion,
  onAddQuestion,
  replies,
  onCompareReply,
  onUpdateReplyChange,
  onApplyChangeToLedger,
  onApplyAllChanges,
  onResolveConflict,
  onBack,
  onNext,
}: ClarificationsStepProps) {
  const [newQuestion, setNewQuestion] = useState('');
  const [copyFeedback, setCopyFeedback] = useState<string | null>(null);
  const [manualCopyText, setManualCopyText] = useState<string | null>(null);

  const [replyInput, setReplyInput] = useState('');
  const [replyError, setReplyError] = useState<string | null>(null);

  const handleCopyQuestions = async () => {
    const formatted = formatQuestionsAsText(questions);
    if (!formatted) return;
    const res = await copyTextWithFallback(formatted);
    if (res.success) {
      setCopyFeedback('Questions copied!');
      setTimeout(() => setCopyFeedback(null), 3000);
    } else {
      setManualCopyText(formatted);
    }
  };

  const handleAddQ = () => {
    if (!newQuestion.trim()) return;
    onAddQuestion(newQuestion.trim());
    setNewQuestion('');
  };

  const handleCompare = () => {
    const trimmed = replyInput.trim();
    if (!trimmed) {
      setReplyError('Please paste a client reply before running comparison.');
      return;
    }
    if (trimmed.length < 6) {
      setReplyError('Reply is too short to compare meaningfully.');
      return;
    }
    setReplyError(null);
    onCompareReply(trimmed);
    setReplyInput('');
  };

  return (
    <div className="space-y-8 br-enter">
      {/* Editorial Section Header */}
      <div className="space-y-2 border-b-[3px] border-[#171411] pb-6">
        <div className="inline-flex items-center gap-3">
          <span className="w-10 h-10 rounded-full bg-[#FF2E91] text-[#171411] border-2 border-[#171411] font-poster text-xl flex items-center justify-center shrink-0">
            03
          </span>
          <span className="text-[11px] font-extrabold uppercase tracking-[0.15em] text-[#171411]">
            STEP 03 · CLARIFICATION QUESTIONS &amp; REPLY DIFF
          </span>
        </div>
        <h2 className="font-poster text-[2.1rem] sm:text-5xl lg:text-6xl uppercase text-[#171411] leading-[0.95] break-words">
          BEFORE YOU BUILD, ASK.
        </h2>
        <p className="text-sm text-[#77736C] max-w-2xl">
          Send tailored questions to your client, then paste their follow-up message to flag NEW, CHANGED, REMOVED, UNCHANGED, and CONFLICTING requirements.
        </p>
      </div>

      {/* Section 1: Clarification Questions */}
      <section className="br-card p-4 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b-2 border-[#171411] pb-3">
          <div>
            <h3 className="font-editorial text-xl sm:text-2xl font-bold uppercase text-[#171411]">
              Questions to Ask the Client
            </h3>
            <p className="text-xs text-[#77736C]">
              Edit questions inline, track answers, or copy the full list for email/chat.
            </p>
          </div>

          <button
            type="button"
            disabled={questions.length === 0}
            onClick={handleCopyQuestions}
            className="br-btn w-full sm:w-auto justify-center bg-[#3568FF] text-[#FFFFFF] font-editorial uppercase tracking-wider font-bold text-xs sm:text-sm px-4 py-2.5 min-h-[42px] inline-flex items-center gap-2 self-start sm:self-auto whitespace-nowrap cursor-pointer"
          >
            {copyFeedback ? (
              <>
                <Check className="w-4 h-4 text-[#C7FF36] shrink-0" aria-hidden="true" />
                <span>{copyFeedback}</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Copy Questions</span>
              </>
            )}
          </button>
        </div>

        {manualCopyText && (
          <div className="p-3 bg-[#E8E0CE] border-2 border-[#171411] rounded-[2px] space-y-2">
            <p className="text-xs font-bold text-[#171411]">
              Clipboard blocked in this browser frame. Copy manually from below:
            </p>
            <textarea
              readOnly
              rows={5}
              value={manualCopyText}
              onFocus={(e) => e.target.select()}
              className="br-input w-full p-2 text-xs font-mono-tabular"
            />
            <button
              type="button"
              onClick={() => setManualCopyText(null)}
              className="text-xs font-bold underline cursor-pointer"
            >
              Close
            </button>
          </div>
        )}

        {questions.length === 0 ? (
          <div className="p-6 bg-[#F2EBDD] border-2 border-[#171411] rounded-[2px] text-center text-sm text-[#77736C]">
            No clarification questions pending. Add a custom question below if needed.
          </div>
        ) : (
          <div className="space-y-3">
            {questions.map((q, index) => (
              <div
                key={q.id}
                className="p-4 bg-[#F2EBDD] border-2 border-[#171411] rounded-[2px] space-y-2.5"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="flex items-start gap-3 flex-1 min-w-0">
                    <span
                      className={`w-8 h-8 rounded-full border-2 border-[#171411] font-poster text-sm flex items-center justify-center shrink-0 mt-0.5 ${
                        index % 2 === 0
                          ? 'bg-[#C7FF36] text-[#171411]'
                          : 'bg-[#FF2E91] text-[#171411]'
                      }`}
                    >
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <div className="flex-1 min-w-0 space-y-1">
                      <input
                        type="text"
                        value={q.question}
                        onChange={(e) =>
                          onUpdateQuestion(q.id, { question: e.target.value })
                        }
                        className="br-input w-full px-3 py-1.5 text-sm font-bold"
                      />
                      <p className="text-xs text-[#77736C]">{q.reason}</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-2 w-full sm:w-auto shrink-0 pt-1 sm:pt-0">
                    <label className="inline-flex items-center gap-1.5 text-xs font-bold uppercase cursor-pointer bg-[#FFFFFF] border-2 border-[#171411] rounded-[2px] px-3 py-2 min-h-[38px]">
                      <input
                        type="checkbox"
                        checked={Boolean(q.isResolved)}
                        onChange={(e) =>
                          onUpdateQuestion(q.id, { isResolved: e.target.checked })
                        }
                        className="accent-[#171411]"
                      />
                      <span>Answered</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => onDeleteQuestion(q.id)}
                      aria-label={`Delete question ${index + 1}`}
                      className="p-2 min-h-[38px] min-w-[38px] flex items-center justify-center border-2 border-[#171411] rounded-[2px] bg-[#FFFFFF] hover:bg-[#FF2E91] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                {q.isResolved && (
                  <div className="pl-0 sm:pl-11">
                    <input
                      type="text"
                      value={q.answerNote || ''}
                      onChange={(e) =>
                        onUpdateQuestion(q.id, { answerNote: e.target.value })
                      }
                      placeholder="Record client's answer here (optional)..."
                      className="br-input w-full px-3 py-2 text-base sm:text-xs"
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Add Custom Question */}
        <div className="flex flex-col sm:flex-row gap-2 pt-1">
          <input
            type="text"
            value={newQuestion}
            onChange={(e) => setNewQuestion(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleAddQ();
            }}
            placeholder="Add another clarification question..."
            className="br-input flex-1 min-w-0 px-3 py-2 text-base sm:text-sm"
          />
          <button
            type="button"
            onClick={handleAddQ}
            className="br-btn w-full sm:w-auto bg-[#171411] text-[#C7FF36] font-editorial uppercase tracking-wider font-bold text-xs px-4 py-2.5 min-h-[42px] inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Add Question</span>
          </button>
        </div>
      </section>

      {/* Section 2: Client Clarifications & Reply Comparison */}
      <section className="br-card p-4 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b-2 border-[#171411] pb-3">
          <div>
            <h3 className="font-editorial text-xl sm:text-2xl font-bold uppercase text-[#171411]">
              Client Clarifications
            </h3>
            <p className="text-xs text-[#77736C]">
              Paste a client&apos;s reply to compare it against existing scope. Conflicting statements always require manual resolution.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setReplyInput(SAMPLE_CLIENT_REPLY)}
            className="br-btn w-full sm:w-auto justify-center bg-[#FFFFFF] text-[#171411] font-editorial uppercase tracking-wider font-bold text-xs px-3 py-2 min-h-[40px] inline-flex items-center gap-1.5 self-start sm:self-auto whitespace-nowrap cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Load Sample Reply</span>
          </button>
        </div>

        <div className="space-y-3">
          <label htmlFor="client-reply-textarea" className="sr-only">
            Paste client reply message
          </label>
          <textarea
            id="client-reply-textarea"
            rows={4}
            value={replyInput}
            onChange={(e) => setReplyInput(e.target.value)}
            placeholder="Example: We don't need online payments initially. Add WhatsApp ordering instead. Keep the product pages."
            className="br-input w-full p-3.5 text-base sm:text-sm leading-relaxed"
          />

          {replyError && (
            <div
              role="alert"
              className="flex items-start gap-2 p-3 bg-[#FF2E91]/20 border-2 border-[#171411] rounded-[2px] text-xs sm:text-sm font-bold text-[#171411]"
            >
              <AlertCircle className="w-4 h-4 mt-0.5 text-[#D93829] shrink-0" aria-hidden="true" />
              <span>{replyError}</span>
            </div>
          )}

          <div className="flex justify-end">
            <button
              type="button"
              onClick={handleCompare}
              className="br-btn w-full sm:w-auto justify-center bg-[#FF2E91] text-[#171411] font-editorial uppercase tracking-wider font-bold text-sm px-5 py-3 min-h-[46px] inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
            >
              <GitCompare className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Compare Client Reply</span>
            </button>
          </div>
        </div>

        {/* Comparison History */}
        {replies.length === 0 ? (
          <div className="p-5 bg-[#E8E0CE] border-2 border-dashed border-[#171411] rounded-[2px] text-center text-xs sm:text-sm font-medium text-[#171411]/80">
            No client replies compared yet. Paste a follow-up message above to track scope additions, removals, or conflicts.
          </div>
        ) : (
          <div className="space-y-6 pt-2">
            {replies.map((entry, rIdx) => {
              const actionableCount = entry.changes.filter(
                (c) =>
                  !c.appliedToLedger &&
                  (c.status === 'NEW' || c.status === 'REMOVED' || c.status === 'CHANGED')
              ).length;
              const unresolvedConflicts = entry.changes.filter(
                (c) => c.status === 'CONFLICTING' && !c.resolved
              ).length;

              return (
                <div
                  key={entry.id}
                  className="border-[3px] border-[#171411] rounded-[2px] bg-[#E8E0CE] p-3.5 sm:p-5 space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b-2 border-[#171411] pb-3">
                    <div className="min-w-0">
                      <p className="text-xs font-extrabold font-mono-tabular uppercase tracking-wider text-[#3568FF]">
                        REPLY #{rIdx + 1} · {entry.timestamp}
                      </p>
                      <p className="text-sm font-bold text-[#171411] italic mt-1 break-words [overflow-wrap:anywhere]">
                        &ldquo;{entry.rawReply}&rdquo;
                      </p>
                    </div>
                    {actionableCount > 0 && (
                      <button
                        type="button"
                        onClick={() => onApplyAllChanges(entry.id)}
                        className="br-btn w-full sm:w-auto justify-center bg-[#C7FF36] text-[#171411] font-editorial uppercase tracking-wider font-bold text-xs px-4 py-2.5 min-h-[42px] whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Apply Reviewed Changes ({actionableCount})
                      </button>
                    )}
                  </div>

                  {unresolvedConflicts > 0 && (
                    <div
                      role="alert"
                      className="p-3 bg-[#171411] text-[#FF2E91] border-2 border-[#FF2E91] rounded-[2px] flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider"
                    >
                      <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>
                        {unresolvedConflicts} conflicting statement(s) detected — manual resolution required (excluded from Apply All).
                      </span>
                    </div>
                  )}

                  <div className="space-y-3">
                    {entry.changes.map((chg) => {
                      const isConflict = chg.status === 'CONFLICTING';

                      return (
                        <div
                          key={chg.id}
                          className={`p-4 rounded-[2px] space-y-3 ${
                            isConflict && !chg.resolved
                              ? 'bg-[#171411] text-[#F2EBDD] border-[3px] border-[#FF2E91] shadow-[4px_4px_0px_#FF2E91]'
                              : 'bg-[#FFFFFF] text-[#171411] border-2 border-[#171411]'
                          }`}
                        >
                          <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-2">
                              <StatusStamp status={chg.status} />
                              {chg.appliedToLedger && chg.status !== 'UNCHANGED' && (
                                <span className="text-xs font-extrabold uppercase tracking-wider bg-[#C7FF36] text-[#171411] border border-[#171411] px-2 py-0.5">
                                  APPLIED TO LEDGER
                                </span>
                              )}
                              {isConflict && chg.resolved && (
                                <span className="text-xs font-extrabold uppercase tracking-wider bg-[#C7FF36] text-[#171411] border border-[#171411] px-2 py-0.5">
                                  MANUALLY RESOLVED
                                </span>
                              )}
                            </div>

                            <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
                              <select
                                aria-label="Override detected reply status"
                                value={chg.status}
                                onChange={(e) =>
                                  onUpdateReplyChange(entry.id, chg.id, {
                                    status: e.target.value as ReplyChangeStatus,
                                  })
                                }
                                className="br-input flex-1 sm:flex-initial min-w-0 px-2.5 py-1.5 text-xs font-bold uppercase cursor-pointer"
                              >
                                <option value="NEW">NEW</option>
                                <option value="CHANGED">CHANGED</option>
                                <option value="REMOVED">REMOVED</option>
                                <option value="UNCHANGED">UNCHANGED</option>
                                <option value="CONFLICTING">CONFLICTING</option>
                              </select>

                              {!chg.appliedToLedger &&
                                (chg.status === 'NEW' ||
                                  chg.status === 'REMOVED' ||
                                  chg.status === 'CHANGED') && (
                                  <button
                                    type="button"
                                    onClick={() => onApplyChangeToLedger(entry.id, chg.id)}
                                    className="br-btn bg-[#C7FF36] text-[#171411] font-editorial uppercase font-bold text-xs px-3 py-1.5 min-h-[36px] whitespace-nowrap cursor-pointer"
                                  >
                                    Apply to Ledger
                                  </button>
                                )}
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs">
                            <div
                              className={`p-2.5 rounded-[2px] border-2 min-w-0 ${
                                isConflict && !chg.resolved
                                  ? 'bg-[#25211D] border-[#FF2E91] text-[#F2EBDD]'
                                  : 'bg-[#F2EBDD] border-[#171411] text-[#171411]'
                              }`}
                            >
                              <span className="font-extrabold uppercase tracking-wider opacity-75 block mb-0.5">
                                ORIGINAL REQUIREMENT
                              </span>
                              <span className="font-bold break-words [overflow-wrap:anywhere]">
                                {chg.originalRequirement}
                              </span>
                            </div>

                            <div
                              className={`p-2.5 rounded-[2px] border-2 min-w-0 ${
                                isConflict && !chg.resolved
                                  ? 'bg-[#25211D] border-[#FF2E91] text-[#F2EBDD]'
                                  : 'bg-[#F2EBDD] border-[#171411] text-[#171411]'
                              }`}
                            >
                              <span className="font-extrabold uppercase tracking-wider opacity-75 block mb-0.5">
                                LATER CLIENT STATEMENT
                              </span>
                              <span className="break-words [overflow-wrap:anywhere]">
                                {chg.laterStatement}
                              </span>
                            </div>
                          </div>

                          <input
                            type="text"
                            value={chg.explanation}
                            onChange={(e) =>
                              onUpdateReplyChange(entry.id, chg.id, {
                                explanation: e.target.value,
                              })
                            }
                            aria-label="Edit explanation"
                            className={`w-full text-xs bg-transparent border-b border-dashed py-1 ${
                              isConflict && !chg.resolved
                                ? 'text-[#E8E0CE] border-[#FF2E91]'
                                : 'text-[#77736C] border-[#171411]/30 focus:border-[#171411] focus:text-[#171411]'
                            }`}
                          />

                          {/* Manual Resolution Actions strictly for CONFLICTING items */}
                          {isConflict && !chg.resolved && (
                            <div className="grid grid-cols-1 sm:flex sm:flex-wrap items-center gap-2 pt-1">
                              <button
                                type="button"
                                onClick={() =>
                                  onResolveConflict(entry.id, chg.id, 'keep_original')
                                }
                                className="br-btn w-full sm:w-auto justify-center bg-[#C7FF36] text-[#171411] font-editorial uppercase font-bold text-xs px-3 py-2 min-h-[40px] cursor-pointer"
                              >
                                Keep Original Scope
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  onResolveConflict(entry.id, chg.id, 'accept_new')
                                }
                                className="br-btn w-full sm:w-auto justify-center bg-[#FF2E91] text-[#171411] font-editorial uppercase font-bold text-xs px-3 py-2 min-h-[40px] cursor-pointer"
                              >
                                Accept New Statement
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  onResolveConflict(entry.id, chg.id, 'mark_resolved')
                                }
                                className="br-btn w-full sm:w-auto justify-center bg-[#FFFFFF] text-[#171411] font-editorial uppercase font-bold text-xs px-3 py-2 min-h-[40px] cursor-pointer"
                              >
                                Mark Resolved
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Bottom Step Navigation */}
      <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3 pt-2">
        <button
          type="button"
          onClick={onBack}
          className="br-btn w-full sm:w-auto bg-[#FFFFFF] text-[#171411] font-editorial uppercase tracking-wider font-bold text-sm px-5 py-3 min-h-[46px] inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Back to Analysis</span>
        </button>

        <button
          type="button"
          onClick={onNext}
          className="br-btn w-full sm:w-auto bg-[#C7FF36] text-[#171411] font-editorial uppercase tracking-wider font-bold text-sm px-6 py-3 min-h-[48px] inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          <span>Next: Edit Draft Brief</span>
          <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
