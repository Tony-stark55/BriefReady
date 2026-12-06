import { useEffect, useState } from 'react';
import {
  analyzeClientRequest,
  buildAwaitingConfirmation,
  buildOverview,
  validateClientRequest,
} from './analyzer';
import { AnalysisStep } from './components/AnalysisStep';
import { BriefEditorStep } from './components/BriefEditorStep';
import { ClarificationsStep } from './components/ClarificationsStep';
import { FinalReviewStep } from './components/FinalReviewStep';
import { ActivePage, Header } from './components/Header';
import { HowItWorksView } from './components/HowItWorksView';
import { RequestStep } from './components/RequestStep';
import { StepBar } from './components/StepBar';
import {
  applyReviewedReplyChangesBatch,
  applySingleReplyChangeToState,
  compareClientReply,
} from './replyComparer';
import { PRIMARY_SAMPLE_REQUEST } from './sampleData';
import {
  BriefDocument,
  ClarificationChange,
  ClarificationQuestion,
  ClientReplyEntry,
  DeliverableItem,
  DeliverableStatus,
  ProjectCategory,
  RequirementItem,
  RequirementStatus,
  WorkflowStep,
} from './types';

const SESSION_STORAGE_KEY = 'briefready_session_v1';

interface SessionSnapshot {
  currentStep: WorkflowStep;
  hasAnalyzed: boolean;
  requestText: string;
  requirements: RequirementItem[];
  questions: ClarificationQuestion[];
  deliverables: DeliverableItem[];
  replies: ClientReplyEntry[];
  brief: BriefDocument | null;
}

function loadSession(): SessionSnapshot | null {
  try {
    const raw = sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as SessionSnapshot;
  } catch {
    return null;
  }
}

function saveSessionToStorage(snapshot: SessionSnapshot) {
  try {
    sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(snapshot));
  } catch {
    // Ignore storage quota / privacy mode issues gracefully
  }
}

export default function App() {
  const initialSession = loadSession();

  const [activePage, setActivePage] = useState<ActivePage>('workspace');
  const [currentStep, setCurrentStep] = useState<WorkflowStep>(
    initialSession?.currentStep ?? 1
  );
  const [hasAnalyzed, setHasAnalyzed] = useState<boolean>(
    initialSession?.hasAnalyzed ?? false
  );
  const [requestText, setRequestText] = useState<string>(
    initialSession?.requestText ?? ''
  );
  const [validationError, setValidationError] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const [requirements, setRequirements] = useState<RequirementItem[]>(
    initialSession?.requirements ?? []
  );
  const [questions, setQuestions] = useState<ClarificationQuestion[]>(
    initialSession?.questions ?? []
  );
  const [deliverables, setDeliverables] = useState<DeliverableItem[]>(
    initialSession?.deliverables ?? []
  );
  const [replies, setReplies] = useState<ClientReplyEntry[]>(
    initialSession?.replies ?? []
  );
  const [brief, setBrief] = useState<BriefDocument | null>(
    initialSession?.brief ?? null
  );

  // Confirm reset dialog state (no window.confirm)
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  // Auto-persist to sessionStorage across page refreshes
  useEffect(() => {
    saveSessionToStorage({
      currentStep,
      hasAnalyzed,
      requestText,
      requirements,
      questions,
      deliverables,
      replies,
      brief,
    });
  }, [
    currentStep,
    hasAnalyzed,
    requestText,
    requirements,
    questions,
    deliverables,
    replies,
    brief,
  ]);

  const runAnalysis = (textOverride?: string, categoryOverride?: ProjectCategory) => {
    const targetText = textOverride ?? requestText;
    const validation = validateClientRequest(targetText);
    if (!validation.valid) {
      setValidationError(validation.error ?? 'Invalid request.');
      return;
    }

    setValidationError(null);
    setIsAnalyzing(true);

    // Run deterministic rule-based analysis immediately in browser
    const result = analyzeClientRequest(targetText, categoryOverride);

    setRequirements(result.requirements);
    setQuestions(result.questions);
    setDeliverables(result.deliverables);
    setReplies([]);
    setBrief({
      projectTitle: result.projectTitle,
      projectCategory: result.category,
      overview: result.overview,
      originalRequest: targetText.trim(),
      assumptions: result.assumptions,
      awaitingConfirmation: result.awaitingConfirmation,
      outOfScope: result.outOfScope,
      hasManualEdits: false,
      manualOverviewEdited: false,
      manualAwaitingEdited: false,
    });
    setHasAnalyzed(true);
    setIsAnalyzing(false);
    setCurrentStep(2);
    setActivePage('workspace');
  };

  // Keep Overview and Awaiting Confirmation synced whenever requirements or deliverables change
  useEffect(() => {
    setBrief((prev) => {
      if (!prev) return prev;
      const nextOverview = prev.manualOverviewEdited
        ? prev.overview
        : buildOverview(prev.projectCategory, requirements, prev.originalRequest);
      const nextAwaiting = prev.manualAwaitingEdited
        ? prev.awaitingConfirmation
        : buildAwaitingConfirmation(requirements, deliverables);

      if (
        nextOverview === prev.overview &&
        nextAwaiting.length === prev.awaitingConfirmation.length &&
        nextAwaiting.every((v, i) => v === prev.awaitingConfirmation[i])
      ) {
        return prev;
      }

      return {
        ...prev,
        overview: nextOverview,
        awaitingConfirmation: nextAwaiting,
      };
    });
  }, [requirements, deliverables]);

  const handleTryDemo = () => {
    setRequestText(PRIMARY_SAMPLE_REQUEST);
    runAnalysis(PRIMARY_SAMPLE_REQUEST);
  };

  const handleClearInput = () => {
    setRequestText('');
    setValidationError(null);
  };

  const handleChangeCategory = (nextCat: ProjectCategory) => {
    if (!brief) return;
    const result = analyzeClientRequest(brief.originalRequest, nextCat);
    setRequirements(result.requirements);
    setQuestions(result.questions);
    setDeliverables(result.deliverables);
    setBrief({
      projectTitle: result.projectTitle,
      projectCategory: result.category,
      overview: result.overview,
      originalRequest: brief.originalRequest,
      assumptions: result.assumptions,
      awaitingConfirmation: result.awaitingConfirmation,
      outOfScope: result.outOfScope,
      hasManualEdits: false,
      manualOverviewEdited: false,
      manualAwaitingEdited: false,
    });
  };

  const markManualEdit = () => {
    setBrief((prev) =>
      prev
        ? {
            ...prev,
            hasManualEdits: true,
            lastEditedAt: new Date().toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            }),
          }
        : prev
    );
  };

  // Requirement Ledger handlers
  const handleUpdateRequirement = (
    id: string,
    patch: Partial<RequirementItem>
  ) => {
    setRequirements((prev) =>
      prev.map((r) => (r.id === id ? { ...r, ...patch } : r))
    );
    markManualEdit();
  };

  const handleDeleteRequirement = (id: string) => {
    setRequirements((prev) => prev.filter((r) => r.id !== id));
    markManualEdit();
  };

  const handleAddRequirement = (
    title: string,
    status: RequirementStatus,
    sourceQuote: string
  ) => {
    const newItem: RequirementItem = {
      id: `req_manual_${Date.now().toString(36)}`,
      title,
      status,
      sourceQuote,
      explanation: 'Added manually during review.',
      isUserEdited: true,
    };
    setRequirements((prev) => [...prev, newItem]);
    markManualEdit();
  };

  // Deliverables handlers
  const handleUpdateDeliverable = (
    id: string,
    patch: Partial<DeliverableItem>
  ) => {
    setDeliverables((prev) =>
      prev.map((d) => (d.id === id ? { ...d, ...patch } : d))
    );
    markManualEdit();
  };

  const handleDeleteDeliverable = (id: string) => {
    setDeliverables((prev) => prev.filter((d) => d.id !== id));
    markManualEdit();
  };

  const handleAddDeliverable = (
    name: string,
    status: DeliverableStatus,
    tbcReason?: string
  ) => {
    const item: DeliverableItem = {
      id: `del_manual_${Date.now().toString(36)}`,
      name,
      status,
      tbcReason,
      completed: false,
    };
    setDeliverables((prev) => [...prev, item]);
    markManualEdit();
  };

  // Questions handlers
  const handleUpdateQuestion = (
    id: string,
    patch: Partial<ClarificationQuestion>
  ) => {
    setQuestions((prev) =>
      prev.map((q) => (q.id === id ? { ...q, ...patch } : q))
    );
    markManualEdit();
  };

  const handleDeleteQuestion = (id: string) => {
    setQuestions((prev) => prev.filter((q) => q.id !== id));
    markManualEdit();
  };

  const handleAddQuestion = (question: string) => {
    setQuestions((prev) => [
      ...prev,
      {
        id: `q_manual_${Date.now().toString(36)}`,
        question,
        reason: 'Added manually by freelancer',
        isResolved: false,
      },
    ]);
    markManualEdit();
  };

  // Client Reply Comparison handlers
  const handleCompareReply = (replyText: string) => {
    const changes = compareClientReply(replyText, requirements, replies);
    const entry: ClientReplyEntry = {
      id: `reply_${Date.now().toString(36)}`,
      timestamp: new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      }),
      rawReply: replyText,
      changes,
    };
    setReplies((prev) => [...prev, entry]);
    markManualEdit();
  };

  const handleUpdateReplyChange = (
    replyId: string,
    changeId: string,
    patch: Partial<ClarificationChange>
  ) => {
    setReplies((prev) =>
      prev.map((entry) =>
        entry.id !== replyId
          ? entry
          : {
              ...entry,
              changes: entry.changes.map((c) =>
                c.id === changeId ? { ...c, ...patch } : c
              ),
            }
      )
    );
    markManualEdit();
  };

  const handleApplyChangeToLedger = (replyId: string, changeId: string) => {
    const entry = replies.find((r) => r.id === replyId);
    const chg = entry?.changes.find((c) => c.id === changeId);
    if (!chg || chg.appliedToLedger || chg.status === 'CONFLICTING') return;

    const updated = applySingleReplyChangeToState(
      { requirements, deliverables, questions },
      chg
    );
    setRequirements(updated.requirements);
    setDeliverables(updated.deliverables);
    setQuestions(updated.questions);

    handleUpdateReplyChange(replyId, changeId, {
      appliedToLedger: true,
      resolved: true,
    });
  };

  const handleApplyAllChanges = (replyId: string) => {
    const entry = replies.find((r) => r.id === replyId);
    if (!entry) return;

    const batched = applyReviewedReplyChangesBatch({
      requirements,
      deliverables,
      questions,
      changes: entry.changes,
    });

    setRequirements(batched.requirements);
    setDeliverables(batched.deliverables);
    setQuestions(batched.questions);

    setReplies((prev) =>
      prev.map((r) => (r.id !== replyId ? r : { ...r, changes: batched.changes }))
    );
    markManualEdit();
  };

  const handleResolveConflict = (
    replyId: string,
    changeId: string,
    resolution: 'keep_original' | 'accept_new' | 'mark_resolved'
  ) => {
    const entry = replies.find((r) => r.id === replyId);
    const chg = entry?.changes.find((c) => c.id === changeId);
    if (!chg) return;

    if (resolution === 'accept_new') {
      if (chg.originalRequirementId) {
        const updated = applySingleReplyChangeToState(
          { requirements, deliverables, questions },
          { ...chg, status: 'CHANGED' }
        );
        setRequirements(updated.requirements);
        setDeliverables(updated.deliverables);
        setQuestions(updated.questions);
      } else {
        const updated = applySingleReplyChangeToState(
          { requirements, deliverables, questions },
          { ...chg, status: 'NEW' }
        );
        setRequirements(updated.requirements);
        setDeliverables(updated.deliverables);
        setQuestions(updated.questions);
      }
      handleUpdateReplyChange(replyId, changeId, {
        appliedToLedger: true,
        resolved: true,
        explanation: `${chg.explanation} [Manually resolved: accepted new statement]`,
      });
    } else if (resolution === 'keep_original') {
      handleUpdateReplyChange(replyId, changeId, {
        appliedToLedger: false,
        resolved: true,
        explanation: `${chg.explanation} [Manually resolved: kept original scope]`,
      });
    } else {
      handleUpdateReplyChange(replyId, changeId, {
        resolved: true,
      });
    }
  };

  const handleUpdateBrief = (patch: Partial<BriefDocument>) => {
    setBrief((prev) =>
      prev
        ? {
            ...prev,
            ...patch,
            hasManualEdits: true,
            manualOverviewEdited:
              patch.overview !== undefined ? true : prev.manualOverviewEdited,
            manualAwaitingEdited:
              patch.awaitingConfirmation !== undefined
                ? true
                : prev.manualAwaitingEdited,
          }
        : prev
    );
  };

  const handleSaveSession = () => {
    saveSessionToStorage({
      currentStep,
      hasAnalyzed,
      requestText,
      requirements,
      questions,
      deliverables,
      replies,
      brief,
    });
  };

  const executeFullReset = () => {
    try {
      sessionStorage.removeItem(SESSION_STORAGE_KEY);
    } catch {
      // Ignore
    }
    setHasAnalyzed(false);
    setCurrentStep(1);
    setRequestText('');
    setValidationError(null);
    setRequirements([]);
    setQuestions([]);
    setDeliverables([]);
    setReplies([]);
    setBrief(null);
    setConfirmResetOpen(false);
    setActivePage('workspace');
  };

  const handleRequestNewBrief = () => {
    if (hasAnalyzed || requestText.trim().length > 0) {
      setConfirmResetOpen(true);
    } else {
      executeFullReset();
    }
  };

  const handleResetBriefToAnalysis = () => {
    if (!brief) return;
    runAnalysis(brief.originalRequest, brief.projectCategory);
  };

  return (
    <div className="min-h-screen flex flex-col bg-transparent text-[#171411]">
      <Header
        activePage={activePage}
        onNavigate={setActivePage}
        onNewBrief={handleRequestNewBrief}
      />

      {activePage === 'workspace' && (
        <StepBar
          currentStep={currentStep}
          hasAnalyzed={hasAnalyzed}
          onSelectStep={(step) => setCurrentStep(step)}
          hasUnsavedEdits={Boolean(brief?.hasManualEdits)}
        />
      )}

      <main className="flex-1">
        {activePage === 'how-it-works' ? (
          <HowItWorksView onGoToWorkspace={() => setActivePage('workspace')} />
        ) : (
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
            {currentStep === 1 && (
              <RequestStep
                requestText={requestText}
                onChangeRequest={(val) => {
                  setRequestText(val);
                  if (validationError) setValidationError(null);
                }}
                onAnalyze={runAnalysis}
                onTryDemo={handleTryDemo}
                onClear={handleClearInput}
                validationError={validationError}
                isAnalyzing={isAnalyzing}
              />
            )}

            {currentStep === 2 && hasAnalyzed && brief && (
              <AnalysisStep
                category={brief.projectCategory}
                onChangeCategory={handleChangeCategory}
                requirements={requirements}
                onUpdateRequirement={handleUpdateRequirement}
                onDeleteRequirement={handleDeleteRequirement}
                onAddRequirement={handleAddRequirement}
                deliverables={deliverables}
                onUpdateDeliverable={handleUpdateDeliverable}
                onDeleteDeliverable={handleDeleteDeliverable}
                onAddDeliverable={handleAddDeliverable}
                onBack={() => setCurrentStep(1)}
                onNext={() => setCurrentStep(3)}
              />
            )}

            {currentStep === 3 && hasAnalyzed && (
              <ClarificationsStep
                questions={questions}
                onUpdateQuestion={handleUpdateQuestion}
                onDeleteQuestion={handleDeleteQuestion}
                onAddQuestion={handleAddQuestion}
                replies={replies}
                onCompareReply={handleCompareReply}
                onUpdateReplyChange={handleUpdateReplyChange}
                onApplyChangeToLedger={handleApplyChangeToLedger}
                onApplyAllChanges={handleApplyAllChanges}
                onResolveConflict={handleResolveConflict}
                onBack={() => setCurrentStep(2)}
                onNext={() => setCurrentStep(4)}
              />
            )}

            {currentStep === 4 && hasAnalyzed && brief && (
              <BriefEditorStep
                brief={brief}
                onUpdateBrief={handleUpdateBrief}
                requirements={requirements}
                onUpdateRequirement={handleUpdateRequirement}
                onDeleteRequirement={handleDeleteRequirement}
                onAddRequirement={handleAddRequirement}
                deliverables={deliverables}
                onUpdateDeliverable={handleUpdateDeliverable}
                onDeleteDeliverable={handleDeleteDeliverable}
                onAddDeliverable={handleAddDeliverable}
                questions={questions}
                onUpdateQuestion={handleUpdateQuestion}
                onDeleteQuestion={handleDeleteQuestion}
                onAddQuestion={handleAddQuestion}
                replies={replies}
                onSaveSession={handleSaveSession}
                onResetBrief={handleResetBriefToAnalysis}
                onBack={() => setCurrentStep(3)}
                onNext={() => setCurrentStep(5)}
              />
            )}

            {currentStep === 5 && hasAnalyzed && brief && (
              <FinalReviewStep
                brief={brief}
                requirements={requirements}
                deliverables={deliverables}
                questions={questions}
                replies={replies}
                onSaveSession={handleSaveSession}
                onResetBrief={handleResetBriefToAnalysis}
                onStartNewBrief={handleRequestNewBrief}
                onBack={() => setCurrentStep(4)}
              />
            )}
          </div>
        )}
      </main>

      {/* Jet-Black Editorial Footer */}
      <footer className="border-t-[3px] border-[#171411] bg-[#171411] text-[#F2EBDD] py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs">
          <p>
            <strong className="font-poster tracking-wide text-sm text-[#C7FF36]">
              BRIEFREADY_
            </strong>{' '}
            — Track what was requested, what was clarified, and what changed before development begins.
          </p>
          <p className="text-[#E8E0CE]/80">
            Team Khabib · Chinmay Khandal &amp; Gaurav Panwar
          </p>
        </div>
      </footer>

      {/* Confirm New Brief / Reset Session Modal */}
      {confirmResetOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-modal-title"
          className="fixed inset-0 z-50 bg-[#171411]/75 flex items-center justify-center p-4"
        >
          <div className="br-card max-w-md w-full p-6 space-y-4">
            <h3
              id="reset-modal-title"
              className="font-poster text-3xl uppercase text-[#171411]"
            >
              START A NEW BRIEF?
            </h3>
            <p className="text-sm text-[#77736C] leading-relaxed">
              This clears your current request, requirement ledger, client replies, and edited brief from this browser session.
            </p>
            <div className="flex flex-wrap justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setConfirmResetOpen(false)}
                className="br-btn bg-[#FFFFFF] text-[#171411] font-editorial uppercase font-bold text-sm px-4 py-2 cursor-pointer"
              >
                Keep Current
              </button>
              <button
                type="button"
                onClick={executeFullReset}
                className="br-btn bg-[#FF2E91] text-[#171411] font-editorial uppercase font-bold text-sm px-4 py-2 cursor-pointer"
              >
                Reset Session
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
