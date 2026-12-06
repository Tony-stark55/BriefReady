# BriefReady — Freelancer Requirement & Scope Clarity Tracker

> *"Track what was requested, what was clarified, and what changed — before development begins."*

---

## Project Overview

**BriefReady** is a browser-based requirement clarity and project brief workspace built for freelancers and small development teams. Before writing a single line of production code, freelancers can paste an unstructured client message, separate explicit requirements from vague wording and missing decisions, generate targeted clarification questions, compare follow-up client replies, and produce an editable, ready-to-share 9-section project brief.

BriefReady focuses specifically on **pre-development scope clarity** rather than post-kickoff project management.

---

## Problem Statement

Freelancers and small development agencies regularly receive brief, ambiguous messages from prospective clients. Critical project details—such as exact page counts, payment gateways, content ownership, admin permissions, visual references, and launch deadlines—are frequently omitted or expressed in subjective terms like *"modern"*, *"easy to use"*, or *"ASAP"*.

Follow-up answers arrive across separate messages, and requirements are added, modified, or withdrawn informally. Without a structured record connecting original client wording to clarified decisions, teams face misunderstandings, scope creep, disputes, and unpaid rework.

---

## Solution

BriefReady turns raw client messages into an auditable, structured, and editable 9-section project brief inside the browser:

- Keeps the client's **exact original quotation** attached to every extracted requirement.
- Separates **Confirmed** scope from **Unclear** phrasing, **Missing** project decisions, and **Needs Review** statements.
- Generates **context-aware deliverables** (explicitly marking unclarified items as *To be confirmed*) and **non-technical client questions**.
- Compares follow-up client replies against prior scope to flag **New**, **Changed**, **Removed**, **Unchanged**, and **Conflicting** statements—requiring explicit human resolution for conflicts.
- Produces a live-synchronized, inline-editable **Project Brief** ready to copy or download as `.txt`.

---

## Key Features

- **Validated Client Request Intake**: Minimum length and word validation (15+ characters and 3+ alphabetic words), live character and word counters, clear input action, **Try Sample Request**, **Try Demo**, and 3 quick sample presets (Clothing Store, Photography Portfolio, Very Vague Request).
- **Rule-Based Requirement Extraction**: Deterministic sentence and clause analysis that preserves exact original sentences without inventing confirmed deliverables.
- **Interactive Requirement Ledger**: Status filtering (`ALL`, `CONFIRMED`, `UNCLEAR`, `MISSING`, `NEEDS REVIEW`), inline title editing, manual status reclassification, manual item addition, and item deletion.
- **Deliverables Checklist**: Dynamically generated deliverables separating `CONFIRMED` deliverables from `TO_BE_CONFIRMED` items with explicit reasons, completion checkboxes, inline renaming, status toggling, add, and delete.
- **Clarification Question Generator**: Topic-deduplicated questions tailored to unclear phrasing and category-relevant missing decisions, with inline editing, answered tracking, answer notes, custom question entry, and one-click clipboard copy.
- **Client Reply Comparison & Conflict Resolution**: Detects `NEW`, `CHANGED`, `REMOVED`, `UNCHANGED`, and `CONFLICTING` updates from pasted client replies with manual status override, batch application (**Apply Reviewed Changes**) for non-conflicting changes, and explicit manual conflict resolution (**Keep Original Scope**, **Accept New Statement**, **Mark Resolved**).
- **Editable 9-Section Project Brief**: Covers Project Overview, Verbatim Original Request, Confirmed Requirements, Unclear Requirements, Missing Decisions, Deliverables Checklist, Questions for the Client, Scope & Assumptions (4 subsections), and Client Clarification History—with Reading/Edit mode toggle and automatic synchronization.
- **Export & Session Controls**: Structured document and plain-text review modes, **Copy Final Brief** (with `execCommand` and manual selection fallbacks), **Download TXT**, `sessionStorage` persistence across refreshes, and **New Brief / Reset Session** confirmation modal.
- **Editorial Neo-Brutalist Interface**: Textured warm cream (`#F2EBDD`), jet black (`#171411`), neon lime (`#C7FF36`), hot pink (`#FF2E91`), electric blue (`#3568FF`), and paper beige (`#E8E0CE`) design system paired with bold `Anton`/`Oswald` display headings and `Inter`/`JetBrains Mono` typography across mobile (`320px+`), tablet, and desktop screens.

---

## Complete User Workflow

1. **01 Request**: Paste the client's original message (or load a sample preset) and click **Analyse Requirements →**.
2. **02 Analysis**: Inspect detected project category (with manual override preserving reply history) and extracted items in the **Requirement Ledger**, adjust classifications or wording as needed, and review the **Deliverables Checklist**.
3. **03 Clarifications**: Edit and copy generated questions to send to your client, paste their reply into **Client Clarifications**, click **Compare Client Reply**, apply reviewed changes, and manually resolve any `CONFLICTING` statements.
4. **04 Draft Brief**: Review all 9 sections in **Draft Brief**, switch between Edit Mode and Reading View, refine assumptions and scope boundaries, and save to the browser session.
5. **05 Final Review**: Inspect either the Structured Document or Plain Text Output, and click **Copy Final Brief** or **Download TXT**.

---

## Technology Stack

- **React 19 (`react`, `react-dom`)**: Component architecture, state management across the 5-step workflow, and reactive UI rendering.
- **TypeScript**: Strict static typing across rule engines, ledger items, reply diffs, automated tests, and React component props.
- **Tailwind CSS v4 (`@tailwindcss/vite`, `tailwindcss`)**: Utility styling and responsive layout combined with custom Editorial Neo-Brutalist surface and button tokens in `src/index.css`.
- **Vite (`vite`, `@vitejs/plugin-react`)**: Local development server on port `3000` and static production bundler outputting to `dist/`.
- **Lucide React (`lucide-react`)**: Lightweight functional UI affordance icons.
- **Node Test Runner + `tsx` (`tsx --test`)**: Automated unit and integration verification suite in `tests/briefready.test.ts`.
- **Browser Web APIs (`sessionStorage`, Clipboard API, Blob URL)**: Client-side temporary session persistence, resilient clipboard copy, and `.txt` file download—with zero backend server, database, or external APIs.

---

## Architecture and Implementation

All analysis and document generation run locally in the browser inside modular TypeScript files separated from UI components:

- **Browser-Based Processing**: No network calls are made during analysis, comparison, or brief generation. The app runs as a standalone static bundle.
- **Rule-Based Requirement Extraction (`src/analyzer.ts`)**: Splits text into sentences and sub-clauses (preserving compound modifier phrases like *"wedding and architecture projects"*), strips leading intent phrases and subjective modifiers, and verifies concrete domain nouns or action-object patterns before marking an item `CONFIRMED`.
- **Keyword & Synonym Detection (`src/analyzer.ts`, `src/replyComparer.ts`)**: Uses configurable regex dictionaries for subjective terms (`modern`, `easy to use`, `attractive`, `fast`, `as soon as possible`, `etc.`, `scalable`, `cheap`), hedging words (`maybe`, `might`, `not sure`, `if possible`), and domain synonym groups for matching follow-up replies.
- **Project Category Detection (`detectProjectCategory`)**: Weighted keyword scoring across `ecommerce`, `portfolio`, `mobile_app`, `dashboard`, `website`, and `general_software` (with manual override in Step 2).
- **Requirement Classification**: Maps statements into `CONFIRMED`, `UNCLEAR` (vague phrasing with exact quote), `MISSING` (category-relevant omissions including mobile account/auth and dashboard export checks), and `NEEDS_REVIEW` (hedged or ambiguous statements).
- **Clarification Question Generation (`buildQuestionsFromRequirements`)**: Builds non-technical questions from `MISSING`, `UNCLEAR`, and `NEEDS_REVIEW` items and merges overlapping topics (`visual_style`, `completion_date`, `payment_provider`, `pages`, `admin`, `target_audience`, `content_assets`, `usability`, `performance`) to prevent duplicate questions.
- **Deliverables Generation (`buildDeliverablesFromAnalysis`)**: Derives deliverables from confirmed scope while tagging items tied to unanswered decisions as `TO_BE_CONFIRMED` with explicit reasons.
- **Client Reply Comparison (`src/replyComparer.ts`)**: Evaluates follow-up replies using explicit removal/negation patterns, replacement syntax, keep confirmations (`keep`, `retain`, `as is`), contradiction checks against both prior replies and active requirements, and weighted title/quote token-overlap matching—never marking a requirement `REMOVED` merely because it is omitted. Batch application (`applyReviewedReplyChangesBatch`) strictly skips `CONFLICTING` and `UNCHANGED` items so conflicts are never silently resolved.
- **Brief Generation (`src/briefGenerator.ts`, `src/App.tsx`)**: Synchronizes `overview` and `awaitingConfirmation` dynamically with edits to requirements and deliverables (unless manually overridden) and formats all 9 sections into a clean plain-text export.
- **Session-Based Data Handling**: State is stored in `sessionStorage` under `briefready_session_v1` so refreshing the tab preserves in-progress edits while keeping all client text strictly in the local browser session.

---

## Project Structure

```text
.
├── index.html                        # HTML entry point, title, meta tags, and Google Fonts (Anton, Oswald, Inter, JetBrains Mono)
├── metadata.json                     # Application metadata (client-only static web app)
├── package.json                      # Dependencies and npm scripts (dev, build, lint, test)
├── tsconfig.json                     # TypeScript compiler configuration
├── vite.config.ts                    # Vite build configuration
├── README.md                         # Project documentation
├── ROUND2_SUBMISSION.md              # Hackathon submission summary
├── tests/
│   └── briefready.test.ts            # Automated Node test suite (10 end-to-end & rule-engine specs)
└── src/
    ├── main.tsx                      # React root mount
    ├── index.css                     # Tailwind v4 import and Editorial Neo-Brutalist tokens/utilities
    ├── types.ts                      # Core TypeScript interfaces and status types
    ├── analyzer.ts                   # Category detection, rule-based extractor, questions & deliverables
    ├── replyComparer.ts              # Client reply diff engine & batch/conflict application helpers
    ├── briefGenerator.ts             # 9-section plain-text brief formatter & clipboard fallback
    ├── sampleData.ts                 # Sample client requests and sample client reply presets
    ├── App.tsx                       # 5-step workflow state, sessionStorage sync, and reset modal
    └── components/
        ├── Header.tsx                # Jet-black top bar (Wordmark, Workspace/How It Works, New Brief)
        ├── StepBar.tsx               # 5-step guided progress bar and session privacy notice
        ├── StatusStamp.tsx           # High-contrast rectangular status stamps
        ├── RequestStep.tsx           # Step 1: Request intake, validation, and sample presets
        ├── AnalysisStep.tsx          # Step 2: Requirement Ledger and Deliverables Checklist
        ├── ClarificationsStep.tsx    # Step 3: Clarification questions, reply comparison & conflict resolution
        ├── BriefEditorStep.tsx       # Step 4: Editable 9-section draft brief
        ├── FinalReviewStep.tsx       # Step 5: Formatted/plain-text review, Copy, and Download TXT
        └── HowItWorksView.tsx        # Methodology, privacy explanation, and Team Khabib info
```

---

## Installation and Setup

```bash
npm install
npm run dev
```

Open `http://localhost:3000` in your browser.

---

## Development Commands

- `npm run dev` — Start the Vite development server on port `3000`.
- `npm run lint` — Run TypeScript typechecking (`tsc --noEmit`).
- `npm test` — Run the automated rule-engine, reply-comparison, and brief-sync test suite (`tsx --test tests/briefready.test.ts`).
- `npm run build` — Build the static production bundle into `dist/`.
- `npm run preview` — Preview the production build locally.

---

## Deployment Instructions

BriefReady compiles into a static website with no backend runtime requirements:

1. Run `npm run build` to produce the `dist/` directory.
2. Deploy using any static hosting provider:
   - **Vercel**: Import repository → Framework Preset: **Vite** → Build Command: `npm run build` → Output Directory: `dist`.
   - **Netlify**: New site from Git → Build Command: `npm run build` → Publish Directory: `dist`.
   - **Cloudflare Pages / GitHub Pages**: Build Command `npm run build`, publish contents of `dist/`.

---

## Privacy

- All request parsing, reply comparison, and brief generation run **100% locally in your browser**.
- Client messages are **never sent to any external AI API, analytics endpoint, or backend server**, and no database or account system exists.
- Workspace state is stored temporarily in browser `sessionStorage` (`briefready_session_v1`) only to prevent accidental loss on page refresh, and can be wiped at any time via **New Brief → Reset Session**.

---

## Limitations

- The analyzer uses deterministic JavaScript pattern rules and keyword dictionaries rather than full natural-language understanding.
- Complex multi-topic sentences, domain-specific slang, or nuanced implied contradictions may be flagged as `NEEDS_REVIEW` or require manual classification adjustment.
- **Human review is required**: freelancers should always verify extracted requirements, edit wording where needed, resolve `CONFLICTING` statements, and confirm *To be confirmed* items before sending or signing off on scope.

---

## Testing

Automated unit and integration tests live in `tests/briefready.test.ts` and run via `npm test`:

1. **Input Validation**: Rejects empty, whitespace-only, punctuation-heavy, and under-15-character requests while accepting valid briefs.
2. **Clothing Website Request**: Detects `ecommerce`; extracts 6 confirmed items (`Clothing website`, `Product pages`, `Online payments`, `Mobile-friendly responsive design`, `Admin panel`, `Product management`), 3 unclear items (`Modern`, `Easy to use`, `As soon as possible`), 6 relevant missing decisions, deduplicated questions, and marks payment deliverables `TO_BE_CONFIRMED`.
3. **Photography Portfolio**: Detects `portfolio`; preserves `"Showcase wedding and architecture projects"` and generates portfolio-relevant missing decisions and questions with **zero** irrelevant e-commerce payment/cart questions.
4. **Very Vague Request**: Produces **0** invented confirmed requirements, flags subjective phrases as `UNCLEAR`, and surfaces foundational missing decisions (`core_features`, `completion_date`).
5. **Question Deduplication**: Ensures overlapping unclear/missing items (e.g., visual references, launch timeline) produce a single merged question per topic.
6. **Verbatim Source Preservation**: Confirms extracted items retain exact original client sentences unmodified.
7. **Reply Comparison (`NEW` / `CHANGED` / `REMOVED` / `UNCHANGED`)**: Verifies explicit removals, new additions, kept items, omitted-but-unchanged items, and updated specifications.
8. **Conflict Detection**: Flags contradictions against both prior client replies (PayPal vs. Stripe only) and active scope (`Mobile-friendly responsive design` vs. `"desktop only"`).
9. **Safe Batch Application**: Confirms **Apply Reviewed Changes** applies `NEW`/`CHANGED`/`REMOVED`, leaves `UNCHANGED` intact, and **never** auto-applies or auto-resolves `CONFLICTING` items.
10. **Brief Synchronization**: Verifies requirement title and deliverable status edits update `overview`, `awaitingConfirmation`, and `formatBriefAsPlainText` across all 9 sections (`A`–`I`).

---

## Team Members and Contributions

**Team Khabib**
- **Chinmay Khandal** — UI/UX and Frontend Development
- **Gaurav Panwar** — Core JavaScript Logic and Processing

---

## Round 3 Future Improvements

1. **Smarter requirement analysis with improved context and conflict detection**
2. **Client-facing clarification and approval pages**
3. **Saved project history and version comparison**
