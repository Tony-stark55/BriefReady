export type ProjectCategory =
  | 'ecommerce'
  | 'website'
  | 'portfolio'
  | 'mobile_app'
  | 'dashboard'
  | 'general_software';

export type RequirementStatus =
  | 'CONFIRMED'
  | 'UNCLEAR'
  | 'MISSING'
  | 'NEEDS_REVIEW';

export interface RequirementItem {
  id: string;
  title: string;
  sourceQuote: string;
  status: RequirementStatus;
  explanation: string;
  vagueTerms?: string[];
  missingKey?: string;
  isUserEdited?: boolean;
}

export interface ClarificationQuestion {
  id: string;
  question: string;
  reason: string;
  linkedRequirementId?: string;
  isResolved?: boolean;
  answerNote?: string;
}

export type DeliverableStatus = 'CONFIRMED' | 'TO_BE_CONFIRMED';

export interface DeliverableItem {
  id: string;
  name: string;
  status: DeliverableStatus;
  tbcReason?: string;
  completed: boolean;
}

export type ReplyChangeStatus =
  | 'NEW'
  | 'CHANGED'
  | 'REMOVED'
  | 'UNCHANGED'
  | 'CONFLICTING';

export interface ClarificationChange {
  id: string;
  originalRequirement: string;
  originalRequirementId?: string;
  laterStatement: string;
  status: ReplyChangeStatus;
  explanation: string;
  appliedToLedger: boolean;
  resolved: boolean;
}

export interface ClientReplyEntry {
  id: string;
  timestamp: string;
  rawReply: string;
  changes: ClarificationChange[];
}

export interface BriefDocument {
  projectTitle: string;
  projectCategory: ProjectCategory;
  overview: string;
  originalRequest: string;
  assumptions: string[];
  outOfScope: string[];
  awaitingConfirmation: string[];
  hasManualEdits: boolean;
  manualOverviewEdited?: boolean;
  manualAwaitingEdited?: boolean;
  lastEditedAt?: string;
}

export type WorkflowStep = 1 | 2 | 3 | 4 | 5;

export interface AnalysisResult {
  category: ProjectCategory;
  requirements: RequirementItem[];
  questions: ClarificationQuestion[];
  deliverables: DeliverableItem[];
  overview: string;
  projectTitle: string;
  assumptions: string[];
  outOfScope: string[];
  awaitingConfirmation: string[];
}
