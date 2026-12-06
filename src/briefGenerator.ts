import { CATEGORY_LABELS } from './analyzer';
import {
  BriefDocument,
  ClarificationQuestion,
  ClientReplyEntry,
  DeliverableItem,
  RequirementItem,
} from './types';

export function formatBriefAsPlainText(
  brief: BriefDocument,
  requirements: RequirementItem[],
  deliverables: DeliverableItem[],
  questions: ClarificationQuestion[],
  replies: ClientReplyEntry[]
): string {
  const confirmed = requirements.filter((r) => r.status === 'CONFIRMED');
  const unclear = requirements.filter(
    (r) => r.status === 'UNCLEAR' || r.status === 'NEEDS_REVIEW'
  );
  const missing = requirements.filter((r) => r.status === 'MISSING');

  const lines: string[] = [];

  lines.push('============================================================');
  lines.push(`PROJECT BRIEF: ${brief.projectTitle.toUpperCase()}`);
  lines.push(`Category: ${CATEGORY_LABELS[brief.projectCategory]}`);
  lines.push('============================================================');
  lines.push('');

  // A. PROJECT OVERVIEW
  lines.push('A. PROJECT OVERVIEW');
  lines.push('------------------------------------------------------------');
  lines.push(brief.overview.trim() || 'To be confirmed.');
  lines.push('');

  // B. ORIGINAL CLIENT REQUEST
  lines.push('B. ORIGINAL CLIENT REQUEST (QUOTED VERBATIM)');
  lines.push('------------------------------------------------------------');
  lines.push(`"${brief.originalRequest.trim()}"`);
  lines.push('');

  // C. CONFIRMED REQUIREMENTS
  lines.push('C. CONFIRMED REQUIREMENTS');
  lines.push('------------------------------------------------------------');
  if (confirmed.length === 0) {
    lines.push('- None explicitly confirmed yet — clarification required before development.');
  } else {
    confirmed.forEach((item, idx) => {
      lines.push(`${idx + 1}. ${item.title}`);
      if (item.sourceQuote) {
        lines.push(`   Source: "${item.sourceQuote}"`);
      }
    });
  }
  lines.push('');

  // D. UNCLEAR REQUIREMENTS
  lines.push('D. UNCLEAR REQUIREMENTS');
  lines.push('------------------------------------------------------------');
  if (unclear.length === 0) {
    lines.push('- None flagged.');
  } else {
    unclear.forEach((item, idx) => {
      const label = item.status === 'NEEDS_REVIEW' ? '[NEEDS REVIEW]' : '[UNCLEAR]';
      lines.push(`${idx + 1}. ${label} ${item.title}`);
      if (item.sourceQuote) {
        lines.push(`   Original wording: "${item.sourceQuote}"`);
      }
      lines.push(`   Note: ${item.explanation}`);
    });
  }
  lines.push('');

  // E. MISSING DECISIONS
  lines.push('E. MISSING DECISIONS (TO BE CONFIRMED BEFORE DEVELOPMENT)');
  lines.push('------------------------------------------------------------');
  if (missing.length === 0) {
    lines.push('- No missing decisions identified.');
  } else {
    missing.forEach((item, idx) => {
      lines.push(`${idx + 1}. ${item.title} — To be confirmed`);
      lines.push(`   Why it matters: ${item.explanation}`);
    });
  }
  lines.push('');

  // F. DELIVERABLES CHECKLIST
  lines.push('F. DELIVERABLES CHECKLIST');
  lines.push('------------------------------------------------------------');
  if (deliverables.length === 0) {
    lines.push('- To be confirmed.');
  } else {
    deliverables.forEach((del) => {
      const box = del.completed ? '[x]' : '[ ]';
      const statusText =
        del.status === 'CONFIRMED'
          ? 'Confirmed'
          : del.tbcReason || 'To be confirmed';
      lines.push(`${box} ${del.name} (${statusText})`);
    });
  }
  lines.push('');

  // G. QUESTIONS FOR THE CLIENT
  lines.push('G. QUESTIONS FOR THE CLIENT');
  lines.push('------------------------------------------------------------');
  if (questions.length === 0) {
    lines.push('- No pending questions.');
  } else {
    questions.forEach((q, idx) => {
      const status = q.isResolved ? '[Answered] ' : '';
      lines.push(`${idx + 1}. ${status}${q.question}`);
      if (q.answerNote) {
        lines.push(`   Client answer: ${q.answerNote}`);
      }
    });
  }
  lines.push('');

  // H. SCOPE AND ASSUMPTIONS
  lines.push('H. SCOPE AND ASSUMPTIONS');
  lines.push('------------------------------------------------------------');
  lines.push('1) Explicitly Requested Work:');
  if (confirmed.length === 0) {
    lines.push('   - None confirmed yet.');
  } else {
    confirmed.forEach((c) => lines.push(`   - ${c.title}`));
  }
  lines.push('');
  lines.push('2) Possible Assumptions (Unconfirmed):');
  if (brief.assumptions.length === 0) {
    lines.push('   - None listed.');
  } else {
    brief.assumptions.forEach((a) => lines.push(`   - ${a}`));
  }
  lines.push('');
  lines.push('3) Items Awaiting Confirmation:');
  if (brief.awaitingConfirmation.length === 0) {
    lines.push('   - None pending.');
  } else {
    brief.awaitingConfirmation.forEach((item) => lines.push(`   - ${item}`));
  }
  lines.push('');
  lines.push('4) Work Not Agreed Upon / Scope Boundaries:');
  if (brief.outOfScope.length === 0) {
    lines.push('   - None specified.');
  } else {
    brief.outOfScope.forEach((o) => lines.push(`   - ${o}`));
  }
  lines.push('');

  // I. CLIENT CLARIFICATION HISTORY
  lines.push('I. CLIENT CLARIFICATION HISTORY');
  lines.push('------------------------------------------------------------');
  if (replies.length === 0) {
    lines.push('No follow-up client replies logged in this session yet.');
  } else {
    replies.forEach((entry, rIdx) => {
      lines.push(`Reply #${rIdx + 1} (${entry.timestamp}):`);
      lines.push(`Client message: "${entry.rawReply}"`);
      entry.changes.forEach((chg) => {
        lines.push(
          `  - [${chg.status}] Original: ${chg.originalRequirement} | Reply: "${chg.laterStatement}" | ${chg.explanation}`
        );
      });
      lines.push('');
    });
    const unresolvedCount = questions.filter((q) => !q.isResolved).length;
    lines.push(`Unresolved clarification questions remaining: ${unresolvedCount}`);
  }
  lines.push('');
  lines.push('============================================================');
  lines.push('Generated locally in browser session with BriefReady.');

  return lines.join('\n');
}

export function formatQuestionsAsText(questions: ClarificationQuestion[]): string {
  if (questions.length === 0) return '';
  const lines = [
    'Hi, before we begin development, could you please confirm a few quick details?',
    '',
  ];
  questions.forEach((q, idx) => {
    lines.push(`${idx + 1}. ${q.question}`);
  });
  lines.push('');
  lines.push('Thanks!');
  return lines.join('\n');
}

export async function copyTextWithFallback(text: string): Promise<{
  success: boolean;
  method: 'clipboard' | 'execCommand' | 'manual';
}> {
  // 1. Modern Clipboard API
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return { success: true, method: 'clipboard' };
    } catch {
      // Fallback below
    }
  }

  // 2. Hidden textarea execCommand fallback
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.top = '-9999px';
    textarea.style.left = '-9999px';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    if (ok) {
      return { success: true, method: 'execCommand' };
    }
  } catch {
    // Manual fallback below
  }

  return { success: false, method: 'manual' };
}
