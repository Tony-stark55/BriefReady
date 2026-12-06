import {
  AnalysisResult,
  ClarificationQuestion,
  DeliverableItem,
  ProjectCategory,
  RequirementItem,
} from './types';

export const CATEGORY_LABELS: Record<ProjectCategory, string> = {
  ecommerce: 'E-Commerce / Online Store',
  website: 'Website / Web Presence',
  portfolio: 'Portfolio / Showcase',
  mobile_app: 'Mobile Application',
  dashboard: 'Dashboard / Internal Tool',
  general_software: 'General Software Project',
};

export interface ValidationResult {
  valid: boolean;
  error?: string;
}

export function validateClientRequest(text: string): ValidationResult {
  const trimmed = text.trim();
  if (!trimmed) {
    return {
      valid: false,
      error: 'Please paste a client request before running analysis.',
    };
  }
  const realWords = trimmed.match(/[a-zA-Z]{2,}/g) ?? [];
  if (trimmed.length < 15 || realWords.length < 3) {
    return {
      valid: false,
      error:
        'Request is too short for meaningful analysis. Please enter at least 15 characters and 3 meaningful words.',
    };
  }
  return { valid: true };
}

interface VagueRule {
  id: string;
  pattern: RegExp;
  titlePrefix: string;
  explanation: string;
  question: string;
}

const VAGUE_RULES: VagueRule[] = [
  {
    id: 'modern_style',
    pattern: /\b(modern|sleek|trendy|stylish|contemporary|fresh)\b/i,
    titlePrefix: 'Modern / subjective visual style',
    explanation:
      'Contains subjective design language without concrete layout, typography, or reference examples.',
    question: 'What visual style or reference websites do you prefer?',
  },
  {
    id: 'usability',
    pattern: /\b(easy to use|user[- ]?friendly|intuitive|simple|smooth|effortless)\b/i,
    titlePrefix: 'Subjective usability expectation',
    explanation:
      'Describes usability in broad terms without specifying target user workflows, steps, or accessibility standards.',
    question:
      'Which specific user tasks need to be simplified, and do you have examples of interfaces you find easy to use?',
  },
  {
    id: 'aesthetic',
    pattern: /\b(attractive|beautiful|gorgeous|good[- ]?looking|eye[- ]?catching|nice|cool|awesome|amazing|professional[- ]?looking)\b/i,
    titlePrefix: 'Subjective aesthetic quality',
    explanation:
      'Visual appeal is subjective and requires brand guidelines, colors, or reference examples before design starts.',
    question:
      'Do you have brand guidelines, color preferences, or sample websites that reflect the look you want?',
  },
  {
    id: 'asap_timeline',
    pattern: /\b(asap|as soon as possible|urgently?|right away|immediately|super fast|real quick)\b/i,
    titlePrefix: 'Unspecific urgent timeline',
    explanation:
      'Expresses urgency without giving a target launch date, milestone schedule, or fixed deadline.',
    question: 'What is your expected project completion date or target launch window?',
  },
  {
    id: 'performance',
    pattern: /\b(fast|quick|quickly|speedy|instant|high[- ]?performance|super quick)\b/i,
    titlePrefix: 'Unquantified speed or delivery expectation',
    explanation:
      'Mentions speed without defining whether this refers to page load metrics or delivery turnaround.',
    question:
      'Are you referring to delivery speed or website performance targets (for example, heavy media optimization)?',
  },
  {
    id: 'open_ended',
    pattern: /\b(etc\.?|and more|and so on|similar things|stuff like that|whatever is needed|all the usual)\b/i,
    titlePrefix: 'Open-ended scope phrase',
    explanation:
      'Leaves additional features undefined, which can cause scope disagreements later.',
    question:
      'Could you list every remaining feature implied by open-ended wording so nothing is left out?',
  },
  {
    id: 'scalable_advanced',
    pattern: /\b(scalable|robust|advanced|powerful|flexible|world[- ]?class|top[- ]?notch|cutting[- ]?edge)\b/i,
    titlePrefix: 'Unbounded technical capability',
    explanation:
      'Broad technical adjective without concrete user volume, integrations, or feature limits.',
    question:
      'What expected traffic volume, user count, or future capabilities should we design for initially?',
  },
  {
    id: 'budget_vague',
    pattern: /\b(cheap|affordable|budget[- ]?friendly|low[- ]?cost|inexpensive|reasonable price)\b/i,
    titlePrefix: 'Unspecified budget constraint',
    explanation:
      'Indicates cost sensitivity without stating an actual budget range or feature priority.',
    question:
      'What is your target budget range, and which features are highest priority if scope needs phasing?',
  },
];

const HEDGING_PATTERN =
  /\b(maybe|might|possibly|probably|not sure|somehow|something like|ideally|or something|kind of|sort of|eventually|later on|if possible)\b/i;

const CATEGORY_KEYWORDS: Record<ProjectCategory, Array<[RegExp, number]>> = {
  ecommerce: [
    [/\b(e-?commerce|online store|online shop|storefront|clothing website|merchandise)\b/i, 4],
    [/\b(shopping cart|add to cart|checkout|online payments?|payment gateway|product pages?|catalog)\b/i, 3],
    [/\b(products?|inventory|orders?|shipping|discounts?|coupons?|sku)\b/i, 2],
  ],
  portfolio: [
    [/\b(portfolio|work samples|case stud(?:y|ies)|showreel)\b/i, 5],
    [/\b(photographer|photography|artist|illustrator|personal website|resume|cv|freelancer site)\b/i, 3],
    [/\b(gallery|exhibits?|projects? showcase)\b/i, 2],
  ],
  mobile_app: [
    [/\b(mobile app|ios app|android app|smartphone app|phone app)\b/i, 5],
    [/\b(ios|android|react native|flutter|app store|play store|push notifications?)\b/i, 3],
  ],
  dashboard: [
    [/\b(dashboard|analytics|crm|erp|admin portal|internal tool|reporting tool)\b/i, 4],
    [/\b(charts?|metrics?|kpi|data tables?|tracking system|saas)\b/i, 2],
  ],
  website: [
    [/\b(website|web site|landing page|company site|business site|brochure site|web presence)\b/i, 3],
    [/\b(blog|contact form|pages?|homepage|about page|services page)\b/i, 1],
  ],
  general_software: [
    [/\b(software|automation|script|api|cli|bot|workflow tool|system|platform)\b/i, 2],
  ],
};

export function detectProjectCategory(text: string): ProjectCategory {
  const scores: Record<ProjectCategory, number> = {
    ecommerce: 0,
    portfolio: 0,
    mobile_app: 0,
    dashboard: 0,
    website: 0,
    general_software: 0,
  };

  (Object.keys(CATEGORY_KEYWORDS) as ProjectCategory[]).forEach((cat) => {
    for (const [regex, weight] of CATEGORY_KEYWORDS[cat]) {
      if (regex.test(text)) {
        scores[cat] += weight;
      }
    }
  });

  // Portfolio shouldn't lose to generic "website" if portfolio keywords matched
  if (scores.portfolio >= 4 && scores.ecommerce < 4) {
    return 'portfolio';
  }
  if (scores.ecommerce >= 4) {
    return 'ecommerce';
  }

  let bestCat: ProjectCategory = 'general_software';
  let bestScore = 0;

  (Object.keys(scores) as ProjectCategory[]).forEach((cat) => {
    if (scores[cat] > bestScore) {
      bestScore = scores[cat];
      bestCat = cat;
    }
  });

  return bestScore > 0 ? bestCat : 'general_software';
}

function makeId(prefix: string, index: number): string {
  return `${prefix}_${index}_${Math.random().toString(36).slice(2, 7)}`;
}

function splitSentences(text: string): string[] {
  return text
    .replace(/\r\n/g, '\n')
    .split(/(?<=[.!?])\s+|\n+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
}

function splitClauses(sentence: string): string[] {
  const cleaned = sentence.replace(/[.!?]+$/, '').trim();
  const primaryChunks = cleaned
    .split(
      /\s*(?:,\s*(?:and|with|plus)\s+|\s+(?:with|plus|as well as)\s+|,\s+|\s+so\s+(?:we|i|users|customers|clients|visitors|admins?)\s+can\s+|\s+so\s+that\s+|\s+which\s+(?:lets|allows|supports)\s+)\s*/i
    )
    .map((c) => c.trim())
    .filter((c) => c.length > 0);

  const finalClauses: string[] = [];
  for (const chunk of primaryChunks) {
    const andParts = chunk.split(/\s+\band\b\s+/i);
    if (andParts.length === 1) {
      finalClauses.push(chunk);
      continue;
    }

    // Merge adjacent parts if splitting on 'and' leaves a bare single modifier (e.g., "showcase wedding" + "architecture projects")
    let buffer = andParts[0].trim();
    for (let i = 1; i < andParts.length; i++) {
      const nextPart = andParts[i].trim();
      let leftCore = buffer;
      for (let pass = 0; pass < 3; pass++) {
        leftCore = leftCore.replace(LEAD_PHRASE_REGEX, '').trim();
      }
      leftCore = leftCore
        .replace(/^(?:showcase|feature|present|display|show|host|publish)\s+/i, '')
        .replace(/^(?:a|an|the)\s+/i, '')
        .trim();
      const leftWords = leftCore.split(/\s+/).filter(Boolean);
      const isLeftIncompleteModifier =
        leftWords.length === 1 && !CONCRETE_DOMAIN_NOUNS.test(leftCore);

      if (isLeftIncompleteModifier) {
        buffer = `${buffer} and ${nextPart}`;
      } else {
        finalClauses.push(buffer);
        buffer = nextPart;
      }
    }
    if (buffer) finalClauses.push(buffer);
  }

  return finalClauses;
}

const LEAD_PHRASE_REGEX =
  /^(?:i\s+need(?:\s+to)?|we\s+need(?:\s+to)?|i\s+want(?:\s+to)?|we\s+want(?:\s+to)?|i\s+would\s+like(?:\s+to)?|we\s+would\s+like(?:\s+to)?|we'd\s+like(?:\s+to)?|i'd\s+like(?:\s+to)?|looking\s+for|need\s+to|want\s+to|please\s+|build|create|develop|make|design|include|add|implement|provide|support|enable|integrate|set\s+up|setup|complete|finish|deliver|it\s+should\s+be|it\s+must\s+be|should\s+be|must\s+be|should\s+have|must\s+have|needs\s+to\s+be|needs\s+to\s+have|has\s+to\s+be|has\s+to\s+have|also\s+|there\s+should\s+be|allow\s+(?:us|users|customers|clients)\s+to|let\s+(?:us|users|customers|clients)\s+to?)\s+/i;

const VAGUE_ADJECTIVE_STRIP_REGEX =
  /\b(modern|sleek|trendy|stylish|contemporary|fresh|clean|simple|easy to use|user[- ]?friendly|intuitive|smooth|effortless|attractive|beautiful|gorgeous|good[- ]?looking|eye[- ]?catching|nice|cool|awesome|amazing|professional[- ]?looking|fast|quick|quickly|speedy|high[- ]?performance|cheap|affordable|budget[- ]?friendly|low[- ]?cost|scalable|robust|advanced|powerful|flexible|world[- ]?class|top[- ]?notch|cutting[- ]?edge|asap|as soon as possible|urgently?|right away|immediately)\b/gi;

const NON_REQUIREMENT_ONLY_WORDS = new Set([
  'it',
  'this',
  'that',
  'everything',
  'something',
  'anything',
  'nothing',
  'stuff',
  'things',
  'all',
  'more',
  'etc',
  'project',
  'feature',
  'features',
  'design',
  'work',
  'app',
  'site',
  'here',
  'there',
  'us',
  'we',
  'they',
  'them',
  'please',
]);

const CONCRETE_DOMAIN_NOUNS =
  /\b(website|web\s+site|store|storefront|e-?commerce|shop|clothing|fashion|restaurant|portfolio|gallery|blog|landing\s+page|homepage|home\s+page|about\s+page|contact\s+page|contact\s+form|faq|pricing|product\s+pages?|product\s+catalog|catalog|products?|inventory|shopping\s+cart|cart|checkout|online\s+payments?|payments?|payment\s+gateway|stripe|paypal|razorpay|whatsapp|mobile[- ]?friendly|responsive|mobile\s+app|ios|android|admin\s+panel|admin\s+dashboard|dashboard|panel|cms|login|sign\s*up|authentication|accounts?|user\s+profiles?|search|filter|filters|booking|appointments?|calendar|notifications?|email|chat|messaging|reviews?|ratings?|analytics|reports?|export|csv|pdf|api|integrations?|multi-?language|dark\s+mode|seo|security|hosting|domain|case\s+stud(?:y|ies)|testimonials?|newsletter|map|location|projects?)\b/i;

function normalizeKey(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\b(a|an|the|for|our|my|their|your|with|and|to|of|in|on)\b/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function capitalizeFirst(str: string): string {
  if (!str) return str;
  return str.charAt(0).toUpperCase() + str.slice(1);
}

function cleanClauseToConfirmedTitle(rawClause: string): string | null {
  let working = rawClause.trim();

  // Strip repeated leading action/filler phrases
  for (let i = 0; i < 3; i++) {
    const next = working.replace(LEAD_PHRASE_REGEX, '').trim();
    if (next === working) break;
    working = next;
  }

  // Strip leading articles
  working = working.replace(/^(?:a|an|the)\s+/i, '').trim();

  // Remove vague terms from concrete clause
  working = working.replace(VAGUE_ADJECTIVE_STRIP_REGEX, ' ').replace(/\s+/g, ' ').trim();
  working = working.replace(/^(?:a|an|the|and|with|for|to|of|very|really|super|more)\s+/i, '').trim();
  working = working.replace(/\s+(?:and|or|to|for|with|in|on)$/i, '').trim();

  if (!working || working.length < 3) return null;

  const words = working.toLowerCase().split(/\s+/).filter(Boolean);
  const meaningfulWords = words.filter((w) => !NON_REQUIREMENT_ONLY_WORDS.has(w));
  if (meaningfulWords.length === 0) return null;

  // Special clean normalizations for common patterns
  if (/^mobile[- ]?friendly$/i.test(working) || /^responsive$/i.test(working)) {
    return 'Mobile-friendly responsive design';
  }
  if (/^manage\s+products?$/i.test(working) || /^product\s+management$/i.test(working)) {
    return 'Product management';
  }
  if (/^manage\s+orders?$/i.test(working) || /^order\s+management$/i.test(working)) {
    return 'Order management';
  }
  if (/^manage\s+users?$/i.test(working) || /^user\s+management$/i.test(working)) {
    return 'User management';
  }

  // Must match at least a concrete domain noun OR have clear multi-word action/noun structure
  const hasDomainNoun = CONCRETE_DOMAIN_NOUNS.test(working);
  const isActionObject =
    words.length >= 2 &&
    /\b(manage|track|upload|download|export|import|filter|search|book|order|pay|login|register|view|edit|delete|send|receive|display|show|list|showcase|present|publish|sell)\b/i.test(
      working
    );

  if (!hasDomainNoun && !isActionObject) {
    return null;
  }

  // Avoid treating bare generic "projects" without a qualifier as confirmed
  if (/^projects?$/i.test(working)) {
    return null;
  }

  // Avoid overly generic single word "website" if we already have a specific website type
  return capitalizeFirst(working);
}

export function analyzeClientRequest(
  rawText: string,
  overrideCategory?: ProjectCategory
): AnalysisResult {
  const text = rawText.trim();
  const category = overrideCategory ?? detectProjectCategory(text);
  const sentences = splitSentences(text);

  const requirements: RequirementItem[] = [];
  const seenKeys = new Set<string>();
  const seenVagueIds = new Set<string>();
  let counter = 1;

  const addRequirement = (item: Omit<RequirementItem, 'id'>) => {
    const key = `${item.status}:${normalizeKey(item.title)}`;
    if (seenKeys.has(key)) return;
    seenKeys.add(key);
    requirements.push({
      id: makeId('req', counter++),
      ...item,
    });
  };

  for (const sentence of sentences) {
    const isHedged = HEDGING_PATTERN.test(sentence);
    let sentenceProducedSomething = false;

    // 1. Detect vague / subjective terms in this sentence
    for (const rule of VAGUE_RULES) {
      const match = sentence.match(rule.pattern);
      if (match) {
        const matchedPhrase = match[0];
        if (!seenVagueIds.has(rule.id)) {
          seenVagueIds.add(rule.id);
          const cleanMatched = capitalizeFirst(matchedPhrase.toLowerCase());
          const title =
            rule.id === 'modern_style' ||
            rule.id === 'usability' ||
            rule.id === 'asap_timeline'
              ? `${cleanMatched} (${rule.titlePrefix.toLowerCase()})`
              : `${rule.titlePrefix}: "${matchedPhrase}"`;

          addRequirement({
            title,
            sourceQuote: sentence,
            status: 'UNCLEAR',
            explanation: `Flagged vague phrase "${matchedPhrase}". ${rule.explanation}`,
            vagueTerms: [matchedPhrase],
          });
          sentenceProducedSomething = true;
        }
      }
    }

    // 2. Extract concrete confirmed requirements (unless sentence is hedged/tentative)
    const clauses = splitClauses(sentence);
    for (const clause of clauses) {
      if (HEDGING_PATTERN.test(clause)) {
        addRequirement({
          title: capitalizeFirst(clause.replace(/[.!?]+$/, '')),
          sourceQuote: sentence,
          status: 'NEEDS_REVIEW',
          explanation:
            'Contains tentative or hedging wording (such as "maybe", "not sure", or "if possible"); confirm with client before committing.',
        });
        sentenceProducedSomething = true;
        continue;
      }

      const confirmedTitle = cleanClauseToConfirmedTitle(clause);
      if (confirmedTitle) {
        const norm = normalizeKey(confirmedTitle);
        // Prevent generic "Website" duplicate if e.g. "Clothing website" already exists
        const isGenericWebsite = norm === 'website' || norm === 'web site';
        const hasSpecificWebsite = Array.from(seenKeys).some(
          (k) => k.startsWith('CONFIRMED:') && k.includes('website') && k !== 'CONFIRMED:website'
        );
        if (isGenericWebsite && hasSpecificWebsite) {
          continue;
        }

        if (isHedged) {
          addRequirement({
            title: confirmedTitle,
            sourceQuote: sentence,
            status: 'NEEDS_REVIEW',
            explanation:
              'Mentioned in a tentative sentence with uncertain wording; confirm whether this is mandatory.',
          });
        } else {
          addRequirement({
            title: confirmedTitle,
            sourceQuote: sentence,
            status: 'CONFIRMED',
            explanation: `Explicitly stated in client request clause: "${clause.trim()}".`,
          });
        }
        sentenceProducedSomething = true;
      }
    }

    // 3. Fallback: If sentence had meaningful length (>= 4 words) but produced neither confirmed nor vague items
    if (!sentenceProducedSomething && sentence.split(/\s+/).length >= 4) {
      addRequirement({
        title: capitalizeFirst(sentence.replace(/[.!?]+$/, '')),
        sourceQuote: sentence,
        status: 'NEEDS_REVIEW',
        explanation:
          'Rule engine could not classify this statement with certainty. Review manually and assign Confirmed or Unclear.',
      });
    }
  }

  // 4. Context-Aware Missing Decisions
  const lower = text.toLowerCase();
  const confirmedCount = requirements.filter((r) => r.status === 'CONFIRMED').length;

  const missingQuestionMap = new Map<string, string>();

  const addMissing = (
    missingKey: string,
    title: string,
    explanation: string,
    question: string
  ) => {
    const id = makeId('req', counter++);
    const item: RequirementItem = {
      id,
      title,
      sourceQuote: '',
      status: 'MISSING',
      explanation,
      missingKey,
    };
    requirements.push(item);
    missingQuestionMap.set(id, question);
  };

  // A. Pages (relevant for websites, ecommerce, portfolios)
  if (
    category === 'website' ||
    category === 'ecommerce' ||
    category === 'portfolio'
  ) {
    const hasExplicitPageCount = /\b\d+\s+pages?\b/i.test(lower);
    const namedPages = [
      'home',
      'about',
      'contact',
      'faq',
      'pricing',
      'blog',
      'services',
      'checkout',
      'cart',
    ].filter((p) => new RegExp(`\\b${p}\\b`, 'i').test(lower));

    if (!hasExplicitPageCount && namedPages.length < 3) {
      addMissing(
        'exact_pages',
        'Exact number and list of pages',
        'The request does not state how many pages are needed or list the complete page structure.',
        'How many pages should the website contain, and which specific pages (e.g., Home, About, Contact) are needed?'
      );
    }
  }

  // B. Visual references / branding
  const hasDesignRef =
    /\b(figma|sketch|adobe xd|wireframe|mockup|brand guide|style guide|color palette|hex|dribbble|behance|reference site|example site|similar to)\b/i.test(
      lower
    );
  if (!hasDesignRef) {
    addMissing(
      'visual_references',
      'Preferred visual references and brand assets',
      'No reference websites, wireframes, or brand colors/logos were supplied in the request.',
      'What visual style or reference websites do you prefer, and do you have existing brand colors or a logo?'
    );
  }

  // C. Payment provider (ONLY relevant if ecommerce or payment keywords are present)
  const mentionsPayments =
    /\b(payment|payments|pay online|checkout|stripe|paypal|razorpay|billing|subscription|buy online)\b/i.test(
      lower
    );
  if (category === 'ecommerce' || mentionsPayments) {
    const namesSpecificGateway =
      /\b(stripe|paypal|razorpay|square|shopify payments|braintree|paystack|mollie|upi|cash on delivery|cod|apple pay|google pay)\b/i.test(
        lower
      );
    if (!namesSpecificGateway) {
      addMissing(
        'payment_provider',
        'Payment provider and supported methods',
        'Payments or e-commerce checkout are in scope, but no payment gateway (e.g., Stripe, PayPal, Razorpay) is specified.',
        'Which payment provider and payment methods would you like to use?'
      );
    }
  }

  // D. Admin permissions (ONLY if admin/management/CMS mentioned)
  const mentionsAdmin =
    /\b(admin|panel|cms|manage products|manage orders|manage users|staff|moderator)\b/i.test(
      lower
    );
  if (mentionsAdmin) {
    const specifiesRolesOrCrud =
      /\b(role|roles|permissions?|super admin|editor|add\/edit|edit and delete|approve|refund)\b/i.test(
        lower
      );
    if (!specifiesRolesOrCrud) {
      addMissing(
        'admin_permissions',
        'Admin permissions and management actions',
        'An admin or management area is requested, but user roles and specific allowed actions are undefined.',
        'What actions and permission levels should the admin panel support?'
      );
    }
  }

  // E. Content & media source
  const mentionsContentSource =
    /\b(we will provide|i will provide|i have photos|we have images|copy is ready|content ready|you write|copywriting|stock photos)\b/i.test(
      lower
    );
  if (!mentionsContentSource) {
    if (category === 'ecommerce') {
      addMissing(
        'content_assets',
        'Product content, descriptions, and images',
        'It is unclear who will supply product photos, pricing data, and descriptions.',
        'Will you provide the product images and descriptions, or do we need to include content preparation?'
      );
    } else if (category === 'portfolio') {
      addMissing(
        'content_assets',
        'Portfolio case studies, media, and copy',
        'It is not specified whether project imagery, write-ups, and bio copy are ready.',
        'Will you provide all project images, case study descriptions, and bio text before development starts?'
      );
    } else {
      addMissing(
        'content_assets',
        'Written copy and media assets',
        'Content ownership (who supplies text, photography, and graphics) is not specified.',
        'Who will provide the written text, logos, and images for the project?'
      );
    }
  }

  // F. Portfolio-specific checks (only when portfolio)
  if (category === 'portfolio') {
    if (!/\b(contact form|email|booking|calendly|inquiry|whatsapp)\b/i.test(lower)) {
      addMissing(
        'portfolio_inquiry',
        'Client inquiry / contact mechanism',
        'Portfolio does not state how prospective clients should reach out.',
        'How should visitors contact you from the portfolio (for example, a contact form, direct email, or booking link)?'
      );
    }
    if (!/\b(\d+\s+projects?|categories|filter|tags)\b/i.test(lower)) {
      addMissing(
        'portfolio_structure',
        'Number of projects and category filtering',
        'Project count and whether visitors should filter work by category are unspecified.',
        'Roughly how many projects will you showcase, and do you need category filtering?'
      );
    }
  }

  // G. Mobile-specific checks (only when mobile_app)
  if (category === 'mobile_app') {
    const hasIos = /\bios\b|\biphone\b|\bapp store\b/i.test(lower);
    const hasAndroid = /\bandroid\b|\bplay store\b/i.test(lower);
    const hasCross = /\bcross[- ]?platform\b|\bboth\b|\breact native\b|\bflutter\b/i.test(lower);
    if (!hasIos && !hasAndroid && !hasCross) {
      addMissing(
        'mobile_platform',
        'Target mobile platforms (iOS / Android)',
        'The request asks for a mobile app without stating whether iOS, Android, or both are required.',
        'Should the mobile app target iOS, Android, or both platforms?'
      );
    }
    if (!/\b(login|sign\s*up|account|auth|guest|no login)\b/i.test(lower)) {
      addMissing(
        'user_accounts',
        'User accounts and authentication rules',
        'Mobile app does not state whether users must create accounts or can use the app without logging in.',
        'Will users need to sign up and log in, or should the app work without accounts?'
      );
    }
  }

  // H. Dashboard-specific checks
  if (category === 'dashboard') {
    if (!/\b(csv|excel|api|database|manual|import|webhook|google sheets)\b/i.test(lower)) {
      addMissing(
        'dashboard_data_source',
        'Data sources and import methods',
        'The request does not specify where dashboard data originates or how it is updated.',
        'Where will the dashboard data come from (manual entry, CSV upload, or an external API)?'
      );
    }
    if (!/\b(export|pdf|csv|download|report)\b/i.test(lower)) {
      addMissing(
        'dashboard_exports',
        'Reporting and data export formats',
        'Dashboard does not state whether users need downloadable reports (CSV/PDF) or view-only charts.',
        'Do users need to export reports (such as CSV or PDF), or is on-screen viewing sufficient?'
      );
    }
  }

  // I. Concrete completion date
  const hasConcreteDeadline =
    /\b(\d+\s*(days?|weeks?|months?)|january|february|march|april|may|june|july|august|september|october|november|december|jan|feb|mar|apr|jun|jul|aug|sep|oct|nov|dec|q[1-4]|20\d{2}|\d{1,2}[/-]\d{1,2})\b/i.test(
      lower
    );
  if (!hasConcreteDeadline) {
    addMissing(
      'completion_date',
      'Expected completion date',
      'No calendar deadline, milestone date, or timeframe in weeks/months was provided.',
      'What is your expected project completion date?'
    );
  }

  // J. Sparse/vague request safeguard
  if (confirmedCount < 2) {
    addMissing(
      'core_features',
      'Core functional features and primary goal',
      'Very few concrete features were stated; key user actions must be defined before estimation.',
      'What are the top 3 specific features or actions users must be able to perform?'
    );
    if (
      category === 'general_software' &&
      !/\b(website|web app|mobile app|ios|android|desktop|dashboard|extension)\b/i.test(lower)
    ) {
      addMissing(
        'delivery_platform',
        'Target platform or product format',
        'The request does not state whether this should be a website, mobile app, or internal software tool.',
        'What type of product do you want to build (website, mobile app, or web application)?'
      );
    }
    if (
      !/\b(customers|shoppers|students|clients|team|b2b|recruiters|visitors|patients|members|employees|buyers|sellers|teenagers|kids|freelancers)\b/i.test(
        lower
      )
    ) {
      addMissing(
        'target_audience',
        'Target audience',
        'The request does not identify who the end users or customers are.',
        'Who is the primary target audience for this project?'
      );
    }
  }

  // 5. Build Clarification Questions (deduplicated, linked to Unclear & Missing items)
  const questions = buildQuestionsFromRequirements(requirements, missingQuestionMap);

  // 6. Build Deliverables Checklist
  const deliverables = buildDeliverablesFromAnalysis(category, requirements);

  // 7. Build Project Title, Overview, Assumptions & Scope Boundaries
  const projectTitle = inferProjectTitle(category, requirements);
  const overview = buildOverview(category, requirements, text);
  const { assumptions, awaitingConfirmation, outOfScope } = buildScopeAndAssumptions(
    category,
    requirements,
    deliverables
  );

  return {
    category,
    requirements,
    questions,
    deliverables,
    overview,
    projectTitle,
    assumptions,
    awaitingConfirmation,
    outOfScope,
  };
}

export function buildQuestionsFromRequirements(
  requirements: RequirementItem[],
  preMappedMissingQuestions?: Map<string, string>
): ClarificationQuestion[] {
  const questions: ClarificationQuestion[] = [];
  const seenTopicKeys = new Set<string>();
  let qCount = 1;

  const getTopicKey = (text: string): string => {
    const lower = text.toLowerCase();
    if (/visual style|reference websites|brand guidelines|brand colors/.test(lower)) {
      return 'topic_visual_style';
    }
    if (/completion date|launch window|deadline/.test(lower)) {
      return 'topic_completion_date';
    }
    if (/payment provider|payment methods/.test(lower)) {
      return 'topic_payment_provider';
    }
    if (/how many pages|specific pages/.test(lower)) {
      return 'topic_pages';
    }
    if (/admin panel|permission levels/.test(lower)) {
      return 'topic_admin';
    }
    if (/target audience/.test(lower)) {
      return 'topic_target_audience';
    }
    if (/written text|product images|project images|content preparation/.test(lower)) {
      return 'topic_content_assets';
    }
    if (/easy to use|simplified/.test(lower)) {
      return 'topic_usability';
    }
    if (/performance targets|delivery speed/.test(lower)) {
      return 'topic_performance';
    }
    return `exact_${lower.replace(/[^a-z0-9]/g, '')}`;
  };

  const addQ = (question: string, reason: string, linkedRequirementId?: string) => {
    const key = getTopicKey(question);
    if (seenTopicKeys.has(key)) {
      const existing = questions.find((q) => getTopicKey(q.question) === key);
      if (existing && !existing.reason.includes(reason)) {
        existing.reason = `${existing.reason}; ${reason}`;
      }
      return;
    }
    seenTopicKeys.add(key);
    questions.push({
      id: makeId('q', qCount++),
      question,
      reason,
      linkedRequirementId,
      isResolved: false,
    });
  };

  // Prioritize MISSING decisions first so specific questions (like brand colors + refs) lead cleanly
  for (const req of requirements) {
    if (req.status === 'MISSING') {
      const mapped =
        preMappedMissingQuestions?.get(req.id) ??
        questionForMissingKey(req.missingKey, req.title);
      addQ(mapped, `Missing decision: ${req.title}`, req.id);
    }
  }

  // Questions from UNCLEAR and NEEDS_REVIEW items (merging overlapping topics automatically)
  for (const req of requirements) {
    if (req.status === 'UNCLEAR') {
      let matchedQuestion: string | null = null;
      for (const rule of VAGUE_RULES) {
        if (
          rule.pattern.test(req.title) ||
          (req.vagueTerms && req.vagueTerms.some((t) => rule.pattern.test(t)))
        ) {
          matchedQuestion = rule.question;
          break;
        }
      }
      addQ(
        matchedQuestion ?? `Could you clarify what "${req.title}" means in concrete terms?`,
        `Unclear requirement: ${req.title}`,
        req.id
      );
    } else if (req.status === 'NEEDS_REVIEW') {
      addQ(
        `Should "${req.title}" be included as a confirmed requirement for the initial release?`,
        `Needs review: ${req.title}`,
        req.id
      );
    }
  }

  return questions;
}

function questionForMissingKey(missingKey: string | undefined, title: string): string {
  switch (missingKey) {
    case 'exact_pages':
      return 'How many pages should the website contain, and which specific pages are needed?';
    case 'visual_references':
      return 'What visual style or reference websites do you prefer?';
    case 'payment_provider':
      return 'Which payment provider would you like to use?';
    case 'admin_permissions':
      return 'What actions and permission levels should the admin panel support?';
    case 'content_assets':
      return 'Will you provide the text content, product details, and images?';
    case 'completion_date':
      return 'What is your expected project completion date?';
    case 'portfolio_inquiry':
      return 'How should visitors or prospective clients contact you from the portfolio?';
    case 'portfolio_structure':
      return 'How many projects do you plan to showcase, and do you need category filtering?';
    case 'mobile_platform':
      return 'Should the mobile app target iOS, Android, or both platforms?';
    case 'user_accounts':
      return 'Will users need to sign up and log in, or should the app work without accounts?';
    case 'dashboard_data_source':
      return 'Where will the dashboard data come from (manual entry, CSV, or API)?';
    case 'dashboard_exports':
      return 'Do users need to export reports (such as CSV or PDF), or is on-screen viewing sufficient?';
    case 'core_features':
      return 'What are the core features or user actions required for launch?';
    case 'delivery_platform':
      return 'What type of product do you want to build (website, mobile app, or web application)?';
    case 'target_audience':
      return 'Who is the primary target audience for this project?';
    default:
      return `Please clarify the missing decision regarding: ${title}.`;
  }
}

export function buildDeliverablesFromAnalysis(
  category: ProjectCategory,
  requirements: RequirementItem[]
): DeliverableItem[] {
  const deliverables: DeliverableItem[] = [];
  const seen = new Set<string>();
  let dCount = 1;

  const confirmed = requirements.filter((r) => r.status === 'CONFIRMED');
  const missingKeys = new Set(
    requirements.filter((r) => r.status === 'MISSING').map((r) => r.missingKey)
  );
  const allConfirmedText = confirmed.map((r) => r.title.toLowerCase()).join(' | ');

  const addDeliverable = (
    name: string,
    status: 'CONFIRMED' | 'TO_BE_CONFIRMED',
    tbcReason?: string
  ) => {
    const key = name.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    deliverables.push({
      id: makeId('del', dCount++),
      name,
      status,
      tbcReason,
      completed: false,
    });
  };

  // Base layout deliverable if web/portfolio/ecommerce
  if (category === 'ecommerce' || category === 'website' || category === 'portfolio') {
    if (missingKeys.has('exact_pages') || missingKeys.has('visual_references')) {
      addDeliverable(
        'Homepage & primary navigation structure',
        'TO_BE_CONFIRMED',
        'To be confirmed: exact page count and visual references not specified.'
      );
    } else {
      addDeliverable('Homepage & primary navigation structure', 'CONFIRMED');
    }
  }

  // Confirmed requirement-driven deliverables
  for (const req of confirmed) {
    const t = req.title.toLowerCase();

    if (/payment|checkout/.test(t)) {
      if (missingKeys.has('payment_provider')) {
        addDeliverable(
          'Online payment & checkout integration',
          'TO_BE_CONFIRMED',
          'To be confirmed: payment provider not specified.'
        );
      } else {
        addDeliverable('Online payment & checkout integration', 'CONFIRMED');
      }
      continue;
    }

    if (/product page/.test(t)) {
      addDeliverable('Product listing / catalog page', 'CONFIRMED');
      addDeliverable(
        'Product detail page',
        missingKeys.has('content_assets') ? 'TO_BE_CONFIRMED' : 'CONFIRMED',
        missingKeys.has('content_assets')
          ? 'To be confirmed: product images and descriptions source not specified.'
          : undefined
      );
      continue;
    }

    if (/admin/.test(t)) {
      addDeliverable(
        'Admin management panel',
        missingKeys.has('admin_permissions') ? 'TO_BE_CONFIRMED' : 'CONFIRMED',
        missingKeys.has('admin_permissions')
          ? 'To be confirmed: admin permissions and exact actions not specified.'
          : undefined
      );
      continue;
    }

    if (/mobile[- ]?friendly|responsive/.test(t)) {
      addDeliverable('Mobile-responsive layout across breakpoints', 'CONFIRMED');
      continue;
    }

    if (/product management|manage products/.test(t)) {
      addDeliverable(
        'Product CRUD & inventory controls',
        missingKeys.has('admin_permissions') ? 'TO_BE_CONFIRMED' : 'CONFIRMED',
        missingKeys.has('admin_permissions')
          ? 'To be confirmed: admin permissions and workflow not specified.'
          : undefined
      );
      continue;
    }

    if (/whatsapp/.test(t)) {
      addDeliverable(
        'WhatsApp ordering / inquiry flow',
        'TO_BE_CONFIRMED',
        'To be confirmed: target WhatsApp business number and message format.'
      );
      continue;
    }

    if (/gallery|showcase|portfolio/.test(t)) {
      addDeliverable(
        'Project gallery / work showcase section',
        missingKeys.has('portfolio_structure') ? 'TO_BE_CONFIRMED' : 'CONFIRMED',
        missingKeys.has('portfolio_structure')
          ? 'To be confirmed: number of projects and category filter rules.'
          : undefined
      );
      continue;
    }

    if (/contact/.test(t)) {
      addDeliverable('Contact & inquiry form', 'CONFIRMED');
      continue;
    }

    // Avoid turning broad project container phrase like "Clothing website" into duplicate generic item
    if (!/\b(clothing website|portfolio website|website|mobile app|dashboard)\b/i.test(t)) {
      addDeliverable(req.title, 'CONFIRMED');
    }
  }

  // Category-specific sensible TBC deliverables only when relevant and not already added
  if (category === 'ecommerce' && /product|clothing|shop|store|payment/.test(allConfirmedText)) {
    if (!seen.has('shopping cart & order summary')) {
      addDeliverable(
        'Shopping cart & order summary',
        'TO_BE_CONFIRMED',
        'To be confirmed: cart rules, taxes, and shipping requirements.'
      );
    }
  }

  if (deliverables.length === 0) {
    addDeliverable(
      'Core functional scope & wireframe',
      'TO_BE_CONFIRMED',
      'To be confirmed: core features and requirements await client clarification.'
    );
  }

  return deliverables;
}

export function inferProjectTitle(
  category: ProjectCategory,
  requirements: RequirementItem[]
): string {
  const confirmed = requirements.filter((r) => r.status === 'CONFIRMED');
  const firstSpecific = confirmed.find((r) =>
    /\b(website|store|shop|portfolio|app|dashboard|platform|portal|system)\b/i.test(r.title)
  );
  if (firstSpecific) {
    return `${firstSpecific.title} Project Brief`;
  }
  return `${CATEGORY_LABELS[category]} Brief`;
}

export function buildOverview(
  category: ProjectCategory,
  requirements: RequirementItem[],
  rawText: string
): string {
  const confirmed = requirements.filter((r) => r.status === 'CONFIRMED');
  const unclearCount = requirements.filter((r) => r.status === 'UNCLEAR').length;
  const missingCount = requirements.filter((r) => r.status === 'MISSING').length;

  const categoryLabel = CATEGORY_LABELS[category];

  if (confirmed.length === 0) {
    return `Preliminary ${categoryLabel.toLowerCase()} intake based on an initial client message (${rawText.trim().length} characters). No concrete functional deliverables are confirmed yet; ${unclearCount} unclear item(s) and ${missingCount} missing decision(s) must be clarified before scoping or development begins.`;
  }

  const confirmedSummary = confirmed
    .slice(0, 6)
    .map((r) => r.title.toLowerCase())
    .join(', ');

  return `Initial scoping brief for a ${categoryLabel.toLowerCase()} covering explicitly requested items (${confirmedSummary}). While core intent is captured, ${unclearCount} subjective/unclear requirement(s) and ${missingCount} missing decision(s) remain to be confirmed before development starts.`;
}

export function buildAwaitingConfirmation(
  requirements: RequirementItem[],
  deliverables: DeliverableItem[]
): string[] {
  const missingItems = requirements.filter((r) => r.status === 'MISSING');
  const unclearItems = requirements.filter(
    (r) => r.status === 'UNCLEAR' || r.status === 'NEEDS_REVIEW'
  );
  const tbcDeliverables = deliverables.filter((d) => d.status === 'TO_BE_CONFIRMED');

  const awaitingConfirmation: string[] = [
    ...unclearItems.map((u) => `${u.title} — To be confirmed with client`),
    ...missingItems.map((m) => `${m.title} — To be confirmed (missing from request)`),
    ...tbcDeliverables.map((d) => `${d.name} — ${d.tbcReason || 'To be confirmed'}`),
  ];

  return Array.from(new Set(awaitingConfirmation));
}

export function buildScopeAndAssumptions(
  category: ProjectCategory,
  requirements: RequirementItem[],
  deliverables: DeliverableItem[]
): {
  assumptions: string[];
  awaitingConfirmation: string[];
  outOfScope: string[];
} {
  const assumptions: string[] = [
    'Client will review and approve the clarified scope before development milestones begin (To be confirmed).',
    'Standard modern browser compatibility is assumed unless legacy browser support is requested (To be confirmed).',
  ];

  if (category === 'ecommerce') {
    assumptions.push(
      'Taxes, shipping rates, and currency rules are not yet defined and must be confirmed before checkout build.'
    );
  }

  const uniqueAwaiting = buildAwaitingConfirmation(requirements, deliverables);

  const outOfScope: string[] = [
    'Domain registration, paid hosting, and third-party SaaS/gateway transaction fees — Not agreed upon unless explicitly scoped.',
    'Original copywriting, product photography, or brand logo creation — Not agreed upon unless confirmed by client.',
    'Post-launch ongoing maintenance, marketing, or SEO campaigns — Not agreed upon in initial request.',
  ];

  if (category !== 'mobile_app') {
    outOfScope.push('Native iOS/Android mobile applications — Not requested in initial brief.');
  }

  return {
    assumptions,
    awaitingConfirmation: uniqueAwaiting,
    outOfScope,
  };
}
