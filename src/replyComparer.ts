import { analyzeClientRequest } from './analyzer';
import {
  ClarificationChange,
  ClarificationQuestion,
  ClientReplyEntry,
  DeliverableItem,
  RequirementItem,
} from './types';

const REMOVAL_TRIGGERS =
  /\b(remove|drop|skip|cancel|cut|omit|exclude|scrap|no longer need|don't need|do not need|don't want|do not want|without|no\s+(?:online\s+)?payments?|forget about)\b/i;

const CHANGE_TRIGGERS =
  /\b(change|update|modify|switch|replace|instead of|rather than|expand|adjust|move\s+.+?\s+to|now\s+(?:need|want|use))\b/i;

const KEEP_TRIGGERS =
  /\b(keep|retain|leave|stay|same|unchanged|continue|as is)\b/i;

const NEGATION_ONLY_SPLIT =
  /(?<=[.!?])\s+|\n+|(?:\s*,\s*and\s+|\s+and\s+(?:add|use|instead|replace|switch|include|make|change|remove|drop|keep)\s+|\s+but\s+)/i;

const STOP_WORDS = new Set([
  'the',
  'a',
  'an',
  'and',
  'or',
  'to',
  'of',
  'for',
  'in',
  'on',
  'with',
  'we',
  'i',
  'you',
  'it',
  'is',
  'are',
  'be',
  'should',
  'must',
  'can',
  'will',
  'want',
  'need',
  'add',
  'include',
  'use',
  'make',
  'remove',
  'drop',
  'skip',
  'cancel',
  'instead',
  'dont',
  'do',
  'not',
  'no',
  'longer',
  'now',
  'via',
  'design',
  'feature',
]);

// Domain synonym expansion for reliable rule-based matching
const SYNONYM_GROUPS: string[][] = [
  ['payment', 'payments', 'online payments', 'pay', 'checkout', 'stripe', 'paypal', 'razorpay'],
  ['mobile', 'mobile-friendly', 'responsive', 'phone'],
  ['admin', 'panel', 'dashboard', 'cms', 'manage'],
  ['product', 'products', 'catalog', 'items', 'clothing'],
  ['whatsapp', 'whatsapp ordering', 'whatsapp order'],
  ['deadline', 'date', 'timeline', 'asap', 'launch', 'completion'],
  ['gallery', 'portfolio', 'showcase', 'projects'],
];

function tokenize(text: string): string[] {
  const base = text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 1 && !STOP_WORDS.has(w));

  const expanded = new Set<string>(base);
  for (const token of base) {
    for (const group of SYNONYM_GROUPS) {
      if (group.some((g) => g.includes(token) || token.includes(g))) {
        group.forEach((g) => expanded.add(g));
      }
    }
  }
  return Array.from(expanded);
}

function similarityScore(a: string, b: string): number {
  const tokensA = tokenize(a);
  const tokensB = tokenize(b);
  if (tokensA.length === 0 || tokensB.length === 0) return 0;

  const setB = new Set(tokensB);
  let matches = 0;
  for (const t of tokensA) {
    if (setB.has(t)) matches++;
  }
  return matches / Math.min(tokensA.length, tokensB.length);
}

function splitReplyClauses(replyText: string): string[] {
  return replyText
    .replace(/\r\n/g, '\n')
    .split(NEGATION_ONLY_SPLIT)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
}

function makeChangeId(index: number): string {
  return `chg_${index}_${Math.random().toString(36).slice(2, 7)}`;
}

export function compareClientReply(
  replyText: string,
  currentRequirements: RequirementItem[],
  priorReplies: ClientReplyEntry[] = []
): ClarificationChange[] {
  const trimmed = replyText.trim();
  if (!trimmed) return [];

  const activeRequirements = currentRequirements.filter(
    (r) => r.status === 'CONFIRMED' || r.status === 'UNCLEAR' || r.status === 'NEEDS_REVIEW'
  );

  const clauses = splitReplyClauses(trimmed);
  const changes: ClarificationChange[] = [];
  const handledReqIds = new Set<string>();
  let idx = 1;

  // Check for contradictions within the same reply or against prior replies
  const priorReplyText = priorReplies.map((r) => r.rawReply).join(' ');

  for (const clause of clauses) {
    const isRemoval = REMOVAL_TRIGGERS.test(clause);
    const isChange = CHANGE_TRIGGERS.test(clause);

    // Handle "instead of X, add/use Y" or "replace X with Y"
    const replaceMatch = clause.match(
      /(?:instead of|replace|rather than)\s+(.+?)\s*(?:,|with|use|add|we want|we need)\s+(.+)/i
    );

    if (replaceMatch) {
      const removedPart = replaceMatch[1].trim();
      const addedPart = replaceMatch[2].trim();

      const matchedReq = findBestMatchingRequirement(removedPart, activeRequirements);
      if (matchedReq) {
        handledReqIds.add(matchedReq.id);
        changes.push({
          id: makeChangeId(idx++),
          originalRequirement: matchedReq.title,
          originalRequirementId: matchedReq.id,
          laterStatement: clause,
          status: 'REMOVED',
          explanation: `Client replaced "${matchedReq.title}" in this clarification.`,
          appliedToLedger: false,
          resolved: false,
        });
      }

      if (addedPart.length >= 3) {
        const extracted = extractNewTitle(addedPart);
        changes.push({
          id: makeChangeId(idx++),
          originalRequirement: 'Not in original request',
          laterStatement: clause,
          status: 'NEW',
          explanation: `New requirement introduced in replacement: "${extracted}".`,
          appliedToLedger: false,
          resolved: false,
        });
      }
      continue;
    }

    if (isRemoval) {
      // Check if it also includes an addition in the same clause after "and"
      const matchedReq = findBestMatchingRequirement(clause, activeRequirements);
      if (matchedReq) {
        handledReqIds.add(matchedReq.id);
        changes.push({
          id: makeChangeId(idx++),
          originalRequirement: matchedReq.title,
          originalRequirementId: matchedReq.id,
          laterStatement: clause,
          status: 'REMOVED',
          explanation: `Client explicitly requested removing "${matchedReq.title}" in their reply.`,
          appliedToLedger: false,
          resolved: false,
        });
      } else {
        // Check if it negates a prior reply statement
        const priorConflict = findPriorConflict(clause, priorReplies);
        if (priorConflict) {
          changes.push({
            id: makeChangeId(idx++),
            originalRequirement: priorConflict,
            laterStatement: clause,
            status: 'CONFLICTING',
            explanation:
              'Client reply contradicts an earlier clarification message.',
            appliedToLedger: false,
            resolved: false,
          });
        } else {
          changes.push({
            id: makeChangeId(idx++),
            originalRequirement: 'Unmatched removal statement',
            laterStatement: clause,
            status: 'REMOVED',
            explanation:
              'Client used exclusion wording; verify which requirement should be dropped.',
            appliedToLedger: false,
            resolved: false,
          });
        }
      }
      continue;
    }

    if (isChange) {
      const matchedReq = findBestMatchingRequirement(clause, activeRequirements);
      if (matchedReq) {
        handledReqIds.add(matchedReq.id);
        changes.push({
          id: makeChangeId(idx++),
          originalRequirement: matchedReq.title,
          originalRequirementId: matchedReq.id,
          laterStatement: clause,
          status: 'CHANGED',
          explanation: `Client modified existing requirement "${matchedReq.title}".`,
          appliedToLedger: false,
          resolved: false,
        });
        continue;
      }
    }

    // Check explicit contradiction with original requirements, prior replies, or other clauses in this reply
    const conflictTarget = detectExplicitConflict(
      clause,
      priorReplyText,
      clauses,
      activeRequirements
    );
    if (conflictTarget) {
      if (conflictTarget.reqId) {
        handledReqIds.add(conflictTarget.reqId);
      }
      changes.push({
        id: makeChangeId(idx++),
        originalRequirement: conflictTarget.label,
        originalRequirementId: conflictTarget.reqId,
        laterStatement: clause,
        status: 'CONFLICTING',
        explanation:
          'This statement directly contradicts an existing requirement or earlier clarification.',
        appliedToLedger: false,
        resolved: false,
      });
      continue;
    }

    // Check if clause matches an existing requirement (confirmation / modification) or introduces NEW work
    const bestExisting = findBestMatchingRequirement(clause, activeRequirements);
    if (bestExisting) {
      // Explicit "keep / retain / leave as is" without conflicting additions -> UNCHANGED
      if (KEEP_TRIGGERS.test(clause) && !CHANGE_TRIGGERS.test(clause)) {
        handledReqIds.add(bestExisting.id);
        changes.push({
          id: makeChangeId(idx++),
          originalRequirement: bestExisting.title,
          originalRequirementId: bestExisting.id,
          laterStatement: clause,
          status: 'UNCHANGED',
          explanation: `Client explicitly confirmed keeping "${bestExisting.title}" unchanged.`,
          appliedToLedger: true,
          resolved: true,
        });
        continue;
      }

      // Check if it narrows/clarifies an unclear item or modifies a confirmed one with real new specifics
      const hasNewDetails =
        /\b(stripe|paypal|razorpay|only|must\s+support|\d+\s+pages?|by\s+\w+|june|july|may|april|\d+\s+(?:weeks?|days?|months?)|now\s+include|also\s+include)\b/i.test(
          clause
        );
      if (bestExisting.status === 'UNCLEAR' || hasNewDetails) {
        handledReqIds.add(bestExisting.id);
        changes.push({
          id: makeChangeId(idx++),
          originalRequirement: bestExisting.title,
          originalRequirementId: bestExisting.id,
          laterStatement: clause,
          status: 'CHANGED',
          explanation: `Client clarified or updated "${bestExisting.title}" with new specifics.`,
          appliedToLedger: false,
          resolved: false,
        });
      } else {
        handledReqIds.add(bestExisting.id);
        changes.push({
          id: makeChangeId(idx++),
          originalRequirement: bestExisting.title,
          originalRequirementId: bestExisting.id,
          laterStatement: clause,
          status: 'UNCHANGED',
          explanation: `Client reiterated "${bestExisting.title}" without changing scope.`,
          appliedToLedger: true,
          resolved: true,
        });
      }
      continue;
    }

    // Otherwise extract as NEW requirement if meaningful
    const newAnalysis = analyzeClientRequest(clause + '.');
    const extractedConfirmed = newAnalysis.requirements.filter(
      (r) => r.status === 'CONFIRMED' || r.status === 'NEEDS_REVIEW'
    );

    if (extractedConfirmed.length > 0) {
      for (const item of extractedConfirmed) {
        // Double check it doesn't match an active requirement
        const dupMatch = findBestMatchingRequirement(item.title, activeRequirements);
        if (dupMatch) {
          handledReqIds.add(dupMatch.id);
          continue;
        }
        const cleanNew = extractNewTitle(item.title);
        changes.push({
          id: makeChangeId(idx++),
          originalRequirement: 'Not in original request',
          laterStatement: clause,
          status: 'NEW',
          explanation: `New requirement introduced in client reply: "${cleanNew}".`,
          appliedToLedger: false,
          resolved: false,
        });
      }
    } else if (clause.split(/\s+/).length >= 3) {
      changes.push({
        id: makeChangeId(idx++),
        originalRequirement: 'Not in original request',
        laterStatement: clause,
        status: 'NEW',
        explanation: `New client statement added for review: "${extractNewTitle(clause)}".`,
        appliedToLedger: false,
        resolved: false,
      });
    }
  }

  // Mark all untouched active requirements as UNCHANGED (absence in reply != removal!)
  for (const req of activeRequirements) {
    if (!handledReqIds.has(req.id)) {
      changes.push({
        id: makeChangeId(idx++),
        originalRequirement: req.title,
        originalRequirementId: req.id,
        laterStatement: 'Not contradicted or removed in reply',
        status: 'UNCHANGED',
        explanation:
          'Retained from original scope; absence from a follow-up message does not remove a requirement.',
        appliedToLedger: true,
        resolved: true,
      });
    }
  }

  return changes;
}

function findBestMatchingRequirement(
  clause: string,
  requirements: RequirementItem[]
): RequirementItem | null {
  let best: RequirementItem | null = null;
  let bestScore = 0;

  for (const req of requirements) {
    const titleScore = similarityScore(clause, req.title);
    const quoteScore =
      req.status === 'CONFIRMED' ? similarityScore(clause, req.sourceQuote) * 0.5 : 0;
    const statusBoost = req.status === 'CONFIRMED' ? 0.15 : 0;
    const score = Math.max(titleScore, quoteScore) + (titleScore > 0 ? statusBoost : 0);

    if (score >= 0.45 && score > bestScore) {
      bestScore = score;
      best = req;
    }
  }
  return best;
}

function extractNewTitle(clause: string): string {
  const cleaned = clause
    .replace(/^(?:instead,?\s*|also,?\s*|please\s+|we\s+need\s+|we\s+want\s+|i\s+want\s+|i\s+need\s+|add\s+|include\s+|introduce\s+)/i, '')
    .replace(/[.!?]+$/, '')
    .replace(/\s+(?:instead|as well|too|please)$/i, '')
    .trim();
  return cleaned ? cleaned.charAt(0).toUpperCase() + cleaned.slice(1) : clause.trim();
}

function findPriorConflict(clause: string, priorReplies: ClientReplyEntry[]): string | null {
  for (const entry of priorReplies) {
    for (const chg of entry.changes) {
      if (chg.status === 'NEW' && similarityScore(clause, chg.laterStatement) >= 0.5) {
        return chg.laterStatement;
      }
    }
  }
  return null;
}

function detectExplicitConflict(
  clause: string,
  priorText: string,
  allClausesInReply: string[],
  activeRequirements: RequirementItem[]
): { label: string; reqId?: string } | null {
  const reqText = activeRequirements
    .map((r) => `${r.title} ${r.sourceQuote}`)
    .join(' ');
  const combinedPrior = (
    reqText +
    ' ' +
    priorText +
    ' ' +
    allClausesInReply.filter((c) => c !== clause).join(' ')
  ).toLowerCase();
  const cLower = clause.toLowerCase();

  if (/\buse\s+stripe\s+only\b/i.test(cLower) && /\bpaypal\b/i.test(combinedPrior)) {
    return { label: 'Earlier mention of PayPal' };
  }
  if (/\buse\s+paypal\s+only\b/i.test(cLower) && /\bstripe\b/i.test(combinedPrior)) {
    return { label: 'Earlier mention of Stripe' };
  }
  if (/\bdesktop\s+only\b/i.test(cLower) && /\bmobile[- ]?friendly|responsive\b/i.test(combinedPrior)) {
    const mobileReq = activeRequirements.find((r) =>
      /mobile|responsive/i.test(r.title)
    );
    return {
      label: mobileReq ? mobileReq.title : 'Mobile-friendly design',
      reqId: mobileReq?.id,
    };
  }
  return null;
}

export interface ReplyApplyState {
  requirements: RequirementItem[];
  deliverables: DeliverableItem[];
  questions: ClarificationQuestion[];
  changes: ClarificationChange[];
}

export function applySingleReplyChangeToState(
  state: Omit<ReplyApplyState, 'changes'>,
  change: ClarificationChange
): Omit<ReplyApplyState, 'changes'> {
  let { requirements, deliverables, questions } = state;

  if (change.status === 'REMOVED' && change.originalRequirementId) {
    const lowerOrig = change.originalRequirement.toLowerCase();
    requirements = requirements.filter((r) => {
      if (r.id === change.originalRequirementId) return false;
      if (lowerOrig.includes('payment') && r.missingKey === 'payment_provider') {
        return false;
      }
      return true;
    });
    if (lowerOrig.includes('payment')) {
      questions = questions.filter((q) => !/payment provider/i.test(q.question));
    }
    deliverables = deliverables.filter((d) => {
      const dLow = d.name.toLowerCase();
      if (lowerOrig.includes('payment') && dLow.includes('payment')) return false;
      if (lowerOrig.includes('admin') && dLow.includes('admin')) return false;
      return !dLow.includes(lowerOrig);
    });
  } else if (change.status === 'NEW') {
    const cleanTitle = change.laterStatement
      .replace(/^(?:instead,?\s*|also,?\s*|please\s+|add\s+)/i, '')
      .replace(/[.!?]+$/, '')
      .replace(/\s+(?:instead|as well|too|please)$/i, '')
      .trim();
    const normalizedTitle = cleanTitle
      ? cleanTitle.charAt(0).toUpperCase() + cleanTitle.slice(1)
      : change.laterStatement;

    requirements = [
      ...requirements,
      {
        id: `req_reply_${Date.now().toString(36)}_${Math.random()
          .toString(36)
          .slice(2, 5)}`,
        title: normalizedTitle,
        sourceQuote: change.laterStatement,
        status: 'CONFIRMED',
        explanation: 'Added from client clarification reply.',
        isUserEdited: true,
      },
    ];

    const isWhatsapp = /whatsapp/i.test(normalizedTitle);
    deliverables = [
      ...deliverables,
      {
        id: `del_reply_${Date.now().toString(36)}_${Math.random()
          .toString(36)
          .slice(2, 5)}`,
        name: normalizedTitle,
        status: isWhatsapp ? 'TO_BE_CONFIRMED' : 'CONFIRMED',
        tbcReason: isWhatsapp
          ? 'To be confirmed: target WhatsApp business number and order message format.'
          : undefined,
        completed: false,
      },
    ];
  } else if (change.status === 'CHANGED' && change.originalRequirementId) {
    requirements = requirements.map((r) =>
      r.id === change.originalRequirementId
        ? {
            ...r,
            title: `${r.title} — Updated: ${change.laterStatement}`,
            status: 'CONFIRMED',
            explanation: `Updated per client reply: "${change.laterStatement}".`,
            isUserEdited: true,
          }
        : r
    );
  }

  return { requirements, deliverables, questions };
}

/**
 * Applies all non-conflicting actionable changes (NEW, CHANGED, REMOVED).
 * CONFLICTING items are NEVER automatically applied or marked resolved;
 * UNCHANGED items remain untouched.
 */
export function applyReviewedReplyChangesBatch(
  state: ReplyApplyState
): ReplyApplyState {
  let nextRequirements = [...state.requirements];
  let nextDeliverables = [...state.deliverables];
  let nextQuestions = [...state.questions];

  const nextChanges = state.changes.map((chg) => {
    if (chg.status === 'CONFLICTING') {
      // Never auto-apply or auto-resolve conflicts
      return chg;
    }
    if (chg.status === 'UNCHANGED') {
      // Leave UNCHANGED items untouched
      return chg;
    }
    if (
      !chg.appliedToLedger &&
      (chg.status === 'NEW' || chg.status === 'CHANGED' || chg.status === 'REMOVED')
    ) {
      const updated = applySingleReplyChangeToState(
        {
          requirements: nextRequirements,
          deliverables: nextDeliverables,
          questions: nextQuestions,
        },
        chg
      );
      nextRequirements = updated.requirements;
      nextDeliverables = updated.deliverables;
      nextQuestions = updated.questions;
      return {
        ...chg,
        appliedToLedger: true,
        resolved: true,
      };
    }
    return chg;
  });

  return {
    requirements: nextRequirements,
    deliverables: nextDeliverables,
    questions: nextQuestions,
    changes: nextChanges,
  };
}

