import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Copy,
  Download,
  FileText,
  LayoutList,
  Plus,
  RotateCcw,
  Save,
} from 'lucide-react';
import { CATEGORY_LABELS } from '../analyzer';
import {
  copyTextWithFallback,
  formatBriefAsPlainText,
} from '../briefGenerator';
import {
  BriefDocument,
  ClarificationQuestion,
  ClientReplyEntry,
  DeliverableItem,
  RequirementItem,
} from '../types';
import { StatusStamp } from './StatusStamp';

interface FinalReviewStepProps {
  brief: BriefDocument;
  requirements: RequirementItem[];
  deliverables: DeliverableItem[];
  questions: ClarificationQuestion[];
  replies: ClientReplyEntry[];
  onSaveSession: () => void;
  onResetBrief: () => void;
  onStartNewBrief: () => void;
  onBack: () => void;
}

export function FinalReviewStep({
  brief,
  requirements,
  deliverables,
  questions,
  replies,
  onSaveSession,
  onResetBrief,
  onStartNewBrief,
  onBack,
}: FinalReviewStepProps) {
  const [viewMode, setViewMode] = useState<'formatted' | 'plaintext'>('formatted');
  const [copyMessage, setCopyMessage] = useState<string | null>(null);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [manualFallbackOpen, setManualFallbackOpen] = useState(false);

  const plainText = useMemo(
    () =>
      formatBriefAsPlainText(
        brief,
        requirements,
        deliverables,
        questions,
        replies
      ),
    [brief, requirements, deliverables, questions, replies]
  );

  const confirmed = requirements.filter((r) => r.status === 'CONFIRMED');
  const unclear = requirements.filter(
    (r) => r.status === 'UNCLEAR' || r.status === 'NEEDS_REVIEW'
  );
  const missing = requirements.filter((r) => r.status === 'MISSING');

  const handleCopy = async () => {
    const res = await copyTextWithFallback(plainText);
    if (res.success) {
      setCopyMessage('Final project brief copied to clipboard!');
      setTimeout(() => setCopyMessage(null), 3500);
    } else {
      setManualFallbackOpen(true);
    }
  };

  const handleDownloadTxt = () => {
    const blob = new Blob([plainText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const safeSlug =
      brief.projectTitle
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') || 'project-brief';
    a.href = url;
    a.download = `${safeSlug}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleSave = () => {
    onSaveSession();
    setSaveMessage('Saved!');
    setTimeout(() => setSaveMessage(null), 3000);
  };

  return (
    <div className="space-y-6 br-enter">
      {/* Editorial Section Header */}
      <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-5 border-b-[3px] border-[#171411] pb-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-3">
            <span className="w-10 h-10 rounded-full bg-[#C7FF36] text-[#171411] border-2 border-[#171411] font-poster text-xl flex items-center justify-center shrink-0">
              05
            </span>
            <span className="text-[11px] font-extrabold uppercase tracking-[0.15em] text-[#171411]">
              STEP 05 · FINAL CLIENT-READY BRIEF
            </span>
          </div>
          <h2 className="font-poster text-[2.1rem] sm:text-5xl lg:text-6xl uppercase text-[#171411] leading-[0.95] break-words">
            READY TO MAKE IT OFFICIAL?
          </h2>
          <p className="text-sm text-[#77736C]">
            Inspect the polished brief below, then copy or download TXT before development begins.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2.5 w-full lg:w-auto">
          <button
            type="button"
            onClick={handleSave}
            className="br-btn justify-center bg-[#FFFFFF] text-[#171411] font-editorial uppercase tracking-wider font-bold text-xs px-3 py-2.5 min-h-[44px] inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <Save className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{saveMessage || 'Save Session'}</span>
          </button>

          <button
            type="button"
            onClick={onResetBrief}
            className="br-btn justify-center bg-[#FFFFFF] text-[#171411] font-editorial uppercase tracking-wider font-bold text-xs px-3 py-2.5 min-h-[44px] inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Reset Brief</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadTxt}
            className="br-btn justify-center bg-[#3568FF] text-[#FFFFFF] font-editorial uppercase tracking-wider font-bold text-xs sm:text-sm px-3.5 sm:px-4 py-2.5 min-h-[44px] inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Download TXT</span>
          </button>

          <button
            type="button"
            onClick={handleCopy}
            className="br-btn justify-center bg-[#C7FF36] text-[#171411] font-editorial uppercase tracking-wider font-bold text-xs sm:text-sm px-3.5 sm:px-5 py-2.5 min-h-[44px] inline-flex items-center gap-1.5 sm:gap-2 whitespace-nowrap cursor-pointer"
          >
            {copyMessage ? (
              <>
                <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Copy Final Brief</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Copy Success Banner */}
      {copyMessage && (
        <div
          role="status"
          className="p-3.5 bg-[#C7FF36] border-2 border-[#171411] rounded-[2px] flex items-center gap-2 text-sm font-extrabold uppercase tracking-wider text-[#171411]"
        >
          <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{copyMessage}</span>
        </div>
      )}

      {/* Manual Clipboard Fallback Box */}
      {manualFallbackOpen && (
        <div className="br-card p-5 bg-[#E8E0CE] space-y-3">
          <p className="text-sm font-bold text-[#171411]">
            Automatic clipboard access is restricted in this browser frame. Select all text below and press Ctrl+C / Cmd+C:
          </p>
          <textarea
            readOnly
            rows={10}
            value={plainText}
            onFocus={(e) => e.target.select()}
            className="br-input w-full p-3 text-xs font-mono-tabular"
          />
          <button
            type="button"
            onClick={() => setManualFallbackOpen(false)}
            className="br-btn bg-[#171411] text-[#C7FF36] text-xs font-bold uppercase px-3.5 py-1.5 cursor-pointer"
          >
            Close Manual Copy Box
          </button>
        </div>
      )}

      {/* View Mode Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 sm:gap-3">
        <div className="grid grid-cols-2 sm:flex items-center gap-2 w-full sm:w-auto">
          <button
            type="button"
            onClick={() => setViewMode('formatted')}
            className={`px-3 py-2.5 min-h-[42px] text-xs font-editorial uppercase tracking-wider font-bold border-2 border-[#171411] rounded-[2px] inline-flex items-center justify-center gap-1.5 cursor-pointer ${
              viewMode === 'formatted'
                ? 'bg-[#171411] text-[#C7FF36]'
                : 'bg-[#FFFFFF] text-[#171411]'
            }`}
          >
            <LayoutList className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">Structured</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('plaintext')}
            className={`px-3 py-2.5 min-h-[42px] text-xs font-editorial uppercase tracking-wider font-bold border-2 border-[#171411] rounded-[2px] inline-flex items-center justify-center gap-1.5 cursor-pointer ${
              viewMode === 'plaintext'
                ? 'bg-[#171411] text-[#C7FF36]'
                : 'bg-[#FFFFFF] text-[#171411]'
            }`}
          >
            <FileText className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">Plain Text</span>
          </button>
        </div>

        <button
          type="button"
          onClick={onStartNewBrief}
          className="br-btn w-full sm:w-auto justify-center bg-[#FF2E91] text-[#171411] font-editorial uppercase tracking-wider font-bold text-xs px-3.5 py-2.5 min-h-[42px] inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>Start New Brief</span>
        </button>
      </div>

      {/* Document Output */}
      {viewMode === 'plaintext' ? (
        <div className="br-card p-3.5 sm:p-6 bg-[#FFFFFF] overflow-hidden">
          <pre className="whitespace-pre-wrap break-words [overflow-wrap:anywhere] max-w-full font-mono-tabular text-xs sm:text-sm text-[#171411] leading-relaxed">
            {plainText}
          </pre>
        </div>
      ) : (
        <article className="bg-[#FFFFFF] border-[3px] border-[#171411] shadow-[4px_4px_0px_#171411] sm:shadow-[6px_6px_0px_#171411] rounded-[2px] overflow-hidden">
          <header className="bg-[#171411] text-[#F2EBDD] p-4 sm:p-8 border-b-[3px] border-[#171411] space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="bg-[#C7FF36] text-[#171411] px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-[0.14em]">
                {CATEGORY_LABELS[brief.projectCategory]}
              </span>
              <span className="text-[11px] font-mono-tabular text-[#E8E0CE]">
                BRIEFREADY_ SCOPE SPECIFICATION
              </span>
            </div>
            <h3 className="font-poster text-2xl sm:text-5xl uppercase text-[#F2EBDD] leading-none pt-1 break-words">
              {brief.projectTitle}
            </h3>
          </header>

          <div className="p-4 sm:p-8 lg:p-10 space-y-6 sm:space-y-7">
            <section className="space-y-2">
              <h4 className="font-editorial text-lg font-bold uppercase tracking-wide border-b-2 border-[#171411] pb-1">
                A. Project Overview
              </h4>
              <p className="text-sm sm:text-base text-[#171411] leading-relaxed break-words">
                {brief.overview}
              </p>
            </section>

            <section className="space-y-2">
              <h4 className="font-editorial text-lg font-bold uppercase tracking-wide border-b-2 border-[#171411] pb-1">
                B. Original Client Request
              </h4>
              <blockquote className="p-3.5 sm:p-4 bg-[#E8E0CE] border-2 border-[#171411] rounded-[2px] text-sm italic text-[#171411] break-words [overflow-wrap:anywhere]">
                &ldquo;{brief.originalRequest}&rdquo;
              </blockquote>
            </section>

            <section className="space-y-2.5">
              <h4 className="font-editorial text-lg font-bold uppercase tracking-wide border-b-2 border-[#171411] pb-1">
                C. Confirmed Requirements
              </h4>
              {confirmed.length === 0 ? (
                <p className="text-sm text-[#77736C]">
                  None explicitly confirmed yet — clarification required before development.
                </p>
              ) : (
                <ul className="space-y-2">
                  {confirmed.map((item) => (
                    <li
                      key={item.id}
                      className="p-3 bg-[#C7FF36]/25 border-2 border-[#171411] rounded-[2px]"
                    >
                      <p className="text-sm font-bold text-[#171411]">{item.title}</p>
                      {item.sourceQuote && (
                        <p className="text-xs text-[#77736C] italic mt-0.5">
                          Source: &ldquo;{item.sourceQuote}&rdquo;
                        </p>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="space-y-2.5">
              <h4 className="font-editorial text-lg font-bold uppercase tracking-wide border-b-2 border-[#171411] pb-1">
                D. Unclear Requirements
              </h4>
              {unclear.length === 0 ? (
                <p className="text-sm text-[#77736C]">None flagged.</p>
              ) : (
                <ul className="space-y-2">
                  {unclear.map((item) => (
                    <li
                      key={item.id}
                      className="p-3 bg-[#F7E84A]/30 border-2 border-[#171411] rounded-[2px]"
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <StatusStamp status={item.status} />
                        <span className="text-sm font-bold text-[#171411]">{item.title}</span>
                      </div>
                      {item.sourceQuote && (
                        <p className="text-xs text-[#77736C] italic mt-1">
                          Original wording: &ldquo;{item.sourceQuote}&rdquo;
                        </p>
                      )}
                      <p className="text-xs text-[#171411] mt-0.5">{item.explanation}</p>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="space-y-2.5">
              <h4 className="font-editorial text-lg font-bold uppercase tracking-wide border-b-2 border-[#171411] pb-1">
                E. Missing Decisions
              </h4>
              {missing.length === 0 ? (
                <p className="text-sm text-[#77736C]">No missing decisions listed.</p>
              ) : (
                <ul className="space-y-2">
                  {missing.map((item) => (
                    <li
                      key={item.id}
                      className="p-3 bg-[#FF2E91]/15 border-2 border-[#171411] rounded-[2px]"
                    >
                      <p className="text-sm font-bold text-[#171411]">
                        {item.title} — <span className="underline">To be confirmed</span>
                      </p>
                      <p className="text-xs text-[#77736C] mt-0.5">{item.explanation}</p>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="space-y-2.5">
              <h4 className="font-editorial text-lg font-bold uppercase tracking-wide border-b-2 border-[#171411] pb-1">
                F. Deliverables Checklist
              </h4>
              <ul className="space-y-2">
                {deliverables.map((d) => (
                  <li
                    key={d.id}
                    className="flex flex-wrap items-center justify-between gap-2 p-2.5 bg-[#F2EBDD] border-2 border-[#171411] rounded-[2px] text-sm"
                  >
                    <span className="font-bold text-[#171411] min-w-0 break-words">
                      {d.completed ? '[x]' : '[ ]'} {d.name}
                    </span>
                    <StatusStamp status={d.status} />
                  </li>
                ))}
              </ul>
            </section>

            <section className="space-y-2.5">
              <h4 className="font-editorial text-lg font-bold uppercase tracking-wide border-b-2 border-[#171411] pb-1">
                G. Questions for the Client
              </h4>
              {questions.length === 0 ? (
                <p className="text-sm text-[#77736C]">No client questions listed.</p>
              ) : (
                <ol className="list-decimal pl-5 space-y-1.5 text-sm text-[#171411]">
                  {questions.map((q) => (
                    <li key={q.id}>
                      <span className="font-medium">{q.question}</span>
                      {q.answerNote && (
                        <span className="block text-xs font-bold text-[#3568FF]">
                          Answer: {q.answerNote}
                        </span>
                      )}
                    </li>
                  ))}
                </ol>
              )}
            </section>

            <section className="space-y-3">
              <h4 className="font-editorial text-lg font-bold uppercase tracking-wide border-b-2 border-[#171411] pb-1">
                H. Scope and Assumptions
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm">
                <div className="p-3.5 bg-[#C7FF36]/25 border-2 border-[#171411] rounded-[2px] space-y-1.5">
                  <p className="font-extrabold uppercase text-xs text-[#171411]">
                    Explicitly Requested Work
                  </p>
                  {confirmed.length === 0 ? (
                    <p className="text-[#77736C]">None confirmed yet.</p>
                  ) : (
                    <ul className="list-disc pl-4 space-y-1">
                      {confirmed.map((c) => (
                        <li key={c.id}>{c.title}</li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="p-3.5 bg-[#F2EBDD] border-2 border-[#171411] rounded-[2px] space-y-1.5">
                  <p className="font-extrabold uppercase text-xs text-[#171411]">
                    Possible Assumptions (Unconfirmed)
                  </p>
                  <ul className="list-disc pl-4 space-y-1">
                    {brief.assumptions.map((a, i) => (
                      <li key={i}>{a}</li>
                    ))}
                  </ul>
                </div>

                <div className="p-3.5 bg-[#F7E84A]/35 border-2 border-[#171411] rounded-[2px] space-y-1.5">
                  <p className="font-extrabold uppercase text-xs text-[#171411]">
                    Items Awaiting Confirmation
                  </p>
                  <ul className="list-disc pl-4 space-y-1">
                    {brief.awaitingConfirmation.map((a, i) => (
                      <li key={i}>{a}</li>
                    ))}
                  </ul>
                </div>

                <div className="p-3.5 bg-[#FF2E91]/15 border-2 border-[#171411] rounded-[2px] space-y-1.5">
                  <p className="font-extrabold uppercase text-xs text-[#171411]">
                    Work Not Agreed Upon
                  </p>
                  <ul className="list-disc pl-4 space-y-1">
                    {brief.outOfScope.map((o, i) => (
                      <li key={i}>{o}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>

            <section className="space-y-2.5">
              <h4 className="font-editorial text-lg font-bold uppercase tracking-wide border-b-2 border-[#171411] pb-1">
                I. Client Clarification History
              </h4>
              {replies.length === 0 ? (
                <p className="text-sm text-[#77736C]">
                  No follow-up client replies logged in this session.
                </p>
              ) : (
                <div className="space-y-3">
                  {replies.map((r, idx) => (
                    <div
                      key={r.id}
                      className="p-3.5 bg-[#E8E0CE] border-2 border-[#171411] rounded-[2px] space-y-2"
                    >
                      <p className="text-xs font-extrabold font-mono-tabular text-[#3568FF]">
                        REPLY #{idx + 1} · {r.timestamp}
                      </p>
                      <p className="text-sm italic break-words [overflow-wrap:anywhere]">&ldquo;{r.rawReply}&rdquo;</p>
                      <ul className="space-y-1 text-xs">
                        {r.changes.map((c) => (
                          <li key={c.id} className="flex flex-wrap items-center gap-2">
                            <StatusStamp status={c.status} />
                            <span className="font-bold break-words [overflow-wrap:anywhere]">
                              {c.originalRequirement}
                            </span>
                            <span className="text-[#77736C] break-words [overflow-wrap:anywhere]">
                              → {c.laterStatement}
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
        </article>
      )}

      {/* Bottom Step Navigation */}
      <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3 pt-2">
        <button
          type="button"
          onClick={onBack}
          className="br-btn w-full sm:w-auto bg-[#FFFFFF] text-[#171411] font-editorial uppercase tracking-wider font-bold text-sm px-5 py-3 min-h-[46px] inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Back to Draft Brief</span>
        </button>

        <button
          type="button"
          onClick={handleCopy}
          className="br-btn w-full sm:w-auto bg-[#C7FF36] text-[#171411] font-editorial uppercase tracking-wider font-bold text-sm px-6 py-3 min-h-[48px] inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          <Copy className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Copy Final Brief</span>
        </button>
      </div>
    </div>
  );
}
