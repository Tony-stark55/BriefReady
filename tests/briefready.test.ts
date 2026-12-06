import test from 'node:test';
import assert from 'node:assert/strict';
import {
  analyzeClientRequest,
  buildAwaitingConfirmation,
  buildOverview,
  validateClientRequest,
} from '../src/analyzer';
import { formatBriefAsPlainText } from '../src/briefGenerator';
import {
  applyReviewedReplyChangesBatch,
  compareClientReply,
} from '../src/replyComparer';
import { PRIMARY_SAMPLE_REQUEST, SAMPLE_PRESETS } from '../src/sampleData';

test('1. Empty and very short input validation rejects invalid requests', () => {
  const empty = validateClientRequest('');
  assert.equal(empty.valid, false);
  assert.ok(empty.error);

  const spaces = validateClientRequest('   \n  ');
  assert.equal(spaces.valid, false);

  const short = validateClientRequest('Need site');
  assert.equal(short.valid, false);

  const punctOnly = validateClientRequest('a b c ..............');
  assert.equal(punctOnly.valid, false);

  const valid = validateClientRequest(PRIMARY_SAMPLE_REQUEST);
  assert.equal(valid.valid, true);
});

test('2. Clothing website analysis extracts confirmed, unclear, missing, and deliverables accurately', () => {
  const result = analyzeClientRequest(PRIMARY_SAMPLE_REQUEST);
  assert.equal(result.category, 'ecommerce');

  const confirmedTitles = result.requirements
    .filter((r) => r.status === 'CONFIRMED')
    .map((r) => r.title);
  assert.ok(confirmedTitles.includes('Clothing website'));
  assert.ok(confirmedTitles.includes('Product pages'));
  assert.ok(confirmedTitles.includes('Online payments'));
  assert.ok(confirmedTitles.includes('Mobile-friendly responsive design'));
  assert.ok(confirmedTitles.includes('Admin panel'));
  assert.ok(confirmedTitles.includes('Product management'));

  const unclearTitles = result.requirements
    .filter((r) => r.status === 'UNCLEAR')
    .map((r) => r.title.toLowerCase());
  assert.ok(unclearTitles.some((t) => t.includes('modern')));
  assert.ok(unclearTitles.some((t) => t.includes('easy to use')));
  assert.ok(unclearTitles.some((t) => t.includes('as soon as possible')));

  const missingKeys = result.requirements
    .filter((r) => r.status === 'MISSING')
    .map((r) => r.missingKey);
  assert.ok(missingKeys.includes('exact_pages'));
  assert.ok(missingKeys.includes('visual_references'));
  assert.ok(missingKeys.includes('payment_provider'));
  assert.ok(missingKeys.includes('admin_permissions'));
  assert.ok(missingKeys.includes('content_assets'));
  assert.ok(missingKeys.includes('completion_date'));

  const paymentDeliverable = result.deliverables.find((d) =>
    d.name.toLowerCase().includes('payment')
  );
  assert.ok(paymentDeliverable);
  assert.equal(paymentDeliverable.status, 'TO_BE_CONFIRMED');
});

test('3. Photography portfolio analysis omits irrelevant e-commerce questions', () => {
  const portfolioReq = SAMPLE_PRESETS.find((p) => p.id === 'portfolio_site')!;
  const result = analyzeClientRequest(portfolioReq.requestText);
  assert.equal(result.category, 'portfolio');

  const missingKeys = result.requirements
    .filter((r) => r.status === 'MISSING')
    .map((r) => r.missingKey);
  assert.equal(missingKeys.includes('payment_provider'), false);
  assert.equal(missingKeys.includes('admin_permissions'), false);

  const hasPaymentQuestion = result.questions.some((q) =>
    /payment|checkout|cart|shipping/i.test(q.question)
  );
  assert.equal(hasPaymentQuestion, false);

  const confirmedTitles = result.requirements
    .filter((r) => r.status === 'CONFIRMED')
    .map((r) => r.title);
  assert.ok(confirmedTitles.includes('Photography portfolio website'));
  assert.ok(confirmedTitles.includes('Showcase wedding and architecture projects'));
});

test('4. Very vague request does not invent confirmed requirements', () => {
  const vagueReq = SAMPLE_PRESETS.find((p) => p.id === 'vague_request')!;
  const result = analyzeClientRequest(vagueReq.requestText);

  const confirmed = result.requirements.filter((r) => r.status === 'CONFIRMED');
  assert.equal(confirmed.length, 0);

  const unclear = result.requirements.filter((r) => r.status === 'UNCLEAR');
  assert.ok(unclear.length >= 3);

  const missing = result.requirements.filter((r) => r.status === 'MISSING');
  assert.ok(missing.some((m) => m.missingKey === 'core_features'));
  assert.ok(missing.some((m) => m.missingKey === 'completion_date'));
});

test('5. Question generator prevents duplicate topic questions', () => {
  const result = analyzeClientRequest(PRIMARY_SAMPLE_REQUEST);
  const visualQs = result.questions.filter((q) =>
    /visual style|reference websites/i.test(q.question)
  );
  assert.equal(visualQs.length, 1);

  const deadlineQs = result.questions.filter((q) =>
    /completion date|launch window|deadline/i.test(q.question)
  );
  assert.equal(deadlineQs.length, 1);
});

test('6. Exact source quotations are preserved verbatim on extracted items and brief output', () => {
  const raw =
    'Build a modern clothing website with product pages and online payments. Complete everything as soon as possible.';
  const result = analyzeClientRequest(raw);

  const productPages = result.requirements.find(
    (r) => r.title === 'Product pages'
  );
  assert.ok(productPages);
  assert.equal(
    productPages.sourceQuote,
    'Build a modern clothing website with product pages and online payments.'
  );

  const asap = result.requirements.find((r) =>
    r.title.toLowerCase().includes('as soon as possible')
  );
  assert.ok(asap);
  assert.equal(asap.sourceQuote, 'Complete everything as soon as possible.');
});

test('7. Client reply comparison detects NEW, CHANGED, REMOVED, and UNCHANGED accurately', () => {
  const orig = analyzeClientRequest(
    'Build a clothing website with product pages and online payments.'
  );
  const reply =
    "We don't need online payments initially. Add WhatsApp ordering instead. Keep the product pages.";
  const changes = compareClientReply(reply, orig.requirements);

  const removed = changes.find((c) => c.originalRequirement === 'Online payments');
  assert.ok(removed);
  assert.equal(removed.status, 'REMOVED');

  const added = changes.find(
    (c) =>
      c.status === 'NEW' &&
      c.laterStatement.toLowerCase().includes('whatsapp ordering')
  );
  assert.ok(added);

  const kept = changes.find((c) => c.originalRequirement === 'Product pages');
  assert.ok(kept);
  assert.equal(kept.status, 'UNCHANGED');

  const omitted = changes.find((c) => c.originalRequirement === 'Clothing website');
  assert.ok(omitted);
  assert.equal(omitted.status, 'UNCHANGED');

  // Test CHANGED detection
  const changedReply = compareClientReply(
    'Update the product pages to now include 10 pages with size guides.',
    orig.requirements
  );
  const changedItem = changedReply.find(
    (c) => c.originalRequirement === 'Product pages'
  );
  assert.ok(changedItem);
  assert.equal(changedItem.status, 'CHANGED');
});

test('8. Contradictory client statements are marked CONFLICTING', () => {
  const orig = analyzeClientRequest(PRIMARY_SAMPLE_REQUEST);
  const priorReplies = [
    {
      id: 'rep_prior',
      timestamp: '10:00',
      rawReply: 'Please integrate PayPal for payments.',
      changes: [],
    },
  ];
  const changes = compareClientReply(
    'Use Stripe only for checkout. Also make sure it is desktop only.',
    orig.requirements,
    priorReplies
  );

  const conflicts = changes.filter((c) => c.status === 'CONFLICTING');
  assert.equal(conflicts.length, 2);
});

test('9. Apply All applies NEW/CHANGED/REMOVED, leaves UNCHANGED untouched, and NEVER auto-resolves CONFLICTING items', () => {
  const orig = analyzeClientRequest(PRIMARY_SAMPLE_REQUEST);
  const priorReplies = [
    {
      id: 'rep_prior',
      timestamp: '10:00',
      rawReply: 'Please integrate PayPal for payments.',
      changes: [],
    },
  ];
  const changes = compareClientReply(
    'Remove online payments. Add WhatsApp ordering. Also make sure it is desktop only.',
    orig.requirements,
    priorReplies
  );

  const batched = applyReviewedReplyChangesBatch({
    requirements: orig.requirements,
    deliverables: orig.deliverables,
    questions: orig.questions,
    changes,
  });

  // Online payments removed & WhatsApp ordering added
  assert.equal(
    batched.requirements.some((r) => r.title === 'Online payments'),
    false
  );
  assert.equal(
    batched.requirements.some((r) =>
      r.title.toLowerCase().includes('whatsapp ordering')
    ),
    true
  );

  // CONFLICTING item must remain unresolved and unapplied
  const conflictChange = batched.changes.find(
    (c) => c.status === 'CONFLICTING'
  );
  assert.ok(conflictChange);
  assert.equal(conflictChange.appliedToLedger, false);
  assert.equal(conflictChange.resolved, false);

  // Mobile-friendly requirement must NOT have been removed/modified by the unaccepted conflict
  assert.equal(
    batched.requirements.some((r) =>
      r.title.toLowerCase().includes('mobile-friendly')
    ),
    true
  );
});

test('10. Editing requirements and deliverables synchronizes overview, awaiting confirmation, and final plain-text brief', () => {
  const result = analyzeClientRequest(PRIMARY_SAMPLE_REQUEST);

  const editedReqs = result.requirements.map((r) =>
    r.title === 'Admin panel'
      ? { ...r, title: 'Role-based staff dashboard', isUserEdited: true }
      : r
  );
  const editedDeliverables = result.deliverables.map((d) =>
    d.name.toLowerCase().includes('payment')
      ? { ...d, status: 'CONFIRMED' as const, tbcReason: undefined }
      : d
  );

  const syncedOverview = buildOverview(
    result.category,
    editedReqs,
    PRIMARY_SAMPLE_REQUEST
  );
  const syncedAwaiting = buildAwaitingConfirmation(editedReqs, editedDeliverables);

  assert.ok(syncedOverview.includes('role-based staff dashboard'));
  assert.equal(
    syncedAwaiting.some((item) => item.includes('payment provider not specified')),
    false
  );

  const plainText = formatBriefAsPlainText(
    {
      projectTitle: result.projectTitle,
      projectCategory: result.category,
      overview: syncedOverview,
      originalRequest: PRIMARY_SAMPLE_REQUEST,
      assumptions: result.assumptions,
      outOfScope: result.outOfScope,
      awaitingConfirmation: syncedAwaiting,
      hasManualEdits: true,
    },
    editedReqs,
    editedDeliverables,
    result.questions,
    []
  );

  assert.ok(plainText.includes('Role-based staff dashboard'));
  assert.ok(plainText.includes(`"${PRIMARY_SAMPLE_REQUEST}"`));
  assert.ok(plainText.includes('A. PROJECT OVERVIEW'));
  assert.ok(plainText.includes('I. CLIENT CLARIFICATION HISTORY'));
});
