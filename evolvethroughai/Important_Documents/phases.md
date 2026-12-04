# Phases and production roadmap

Updated: 4 December 2026 (IST). Execution/status master.
Latest authorized phase: Step 6 only - scoped UTF-8 and invalid pathway handling (4 December 2026). Completed with validation limits below. Stop for approval before further fixes.
[Requirements](project%20requirement%20document.md) defines acceptance; [audit](audits/EVOLVE-PRODUCTION-AUDIT-2026-12-03.md) supplies dated findings.

## Phase status
| Phase | Established | Remaining |
| --- | --- | --- |
| Foundation/design | Existing source, official brand, homepage and pathway iterations; owner considers design complete | Preserve design; no implied release authorization |
| Core website | Homepage, public /about, five query pathway views, shared navigation | Production fallback/deep-link/SEO decisions and full authenticated checks |
| Curriculum/interactions | Flagship 18 modules/14 concepts/capstone; Azure/AWS outlines; FDE eight stages; career projects/mocks; rope/ink/carousel/FAQ | Original lab reconciliation, availability approval, all interaction/accessibility checks |
| Business functionality | Firebase Google/phone UI and create-only enquiry code/rules | Verify deployed rules, live approved tests, response process, provider policy, abuse protection and data practices |
| Production quality/launch | 3 December TypeScript and limited public browser evidence | Dependency triage, performance/a11y, policies, asset rights, hosting/domain/HTTPS and publication approval |
| Content/marketing | Positioning, community/story content and future channel direction | Genuine permissioned feedback, verified impact and approved channels/cadence |
| Expansion | Wider education, AI/software/automation ambition | Demand, staffing, scope and explicit business approval |

## Latest recorded verification: 3 December 2026
- Audit baseline development / 0e2b63d, D: application. No source changes by audit.
- npm run lint passed (tsc --noEmit). Temporary production output was generated and previewed.
- Homepage and /about checked in Chromium reduced-motion mode at 1920x1080, 1440x900, 1366x768, 1024x768, 768x1024, 390x844 and 360x800: no observed horizontal overflow, page exceptions or broken completed image elements in those states.
- Login dialog choices and Escape dismissal checked. No real login/SMS/submission.
- npm audit retry found esbuild low, ws high and websocket-driver critical package advisories; production reachability remains to be assessed.
- No blanket passing score: authenticated pathways, all motion states, other browser engines, screen readers, live rules and deployment remain unvalidated.
These are historical results, not checks rerun during this documentation phase.

## Prioritized launch blockers
| Priority | Work item | Required acceptance |
| --- | --- | --- |
| P1 | Live enquiry/rules/owner response verification | Authorized valid submission acknowledged; invalid and cross-user writes rejected; owner can retrieve/respond |
| P1 | Privacy, commercial/contact details | Approved accurate information and consent-linked policy; actual operational responsibilities confirmed |
| Resolved in this phase | Three reported dependency advisory packages | Patched within existing ranges; npm audit reports zero known vulnerabilities. Live service validation remains separate. |
| P1 | Active media rights | Traceable source/license/permission for publication |
| P2 | Abuse/quota controls | Proportionate enforced controls and monitoring ownership |
| P2 | Google/phone enquiry policy | Deliberate consistent behavior and matching rules/tests |
| P2 | Retry acknowledgement recovery | Lost-acknowledgement scenario does not produce misleading failure or duplicates |
| Step 6 implemented | Invalid pathway slug | Parser/render and click-gate regressions pass; real-browser history/refresh checks remain untested |
| Step 6 implemented | Reported hero encoding corruption | Corrected VisualExperience eyebrow; five related components checked; no whole-repository text certification |
| P2 | Scroll, anchor, media performance and accessibility | Representative-device measurements; keyboard/touch/reduced-motion/contrast/fit checks |
| P2 | SEO and deployment | Host fallback, metadata, domain/HTTPS, caching/security settings and production smoke checks |
| P3 | Tooling/document drift | Meaningful regression coverage, accurate scripts and maintained masters |

## Approved-phase sequence to propose
1. Bounded local correctness and dependency triage; preserve visual design.
2. Authorized Firebase validation, retry/provider and data-protection work.
3. Offer/policy/contact and asset-rights approval.
4. Full pathway, responsive, interaction, accessibility and performance validation.
5. Hosting/discovery configuration and explicit release review.
6. Authorized deployment, production smoke testing, monitoring and owner response verification.
No fixed deadlines: original founder availability was approximately 5-7 hours/week; implementation estimates are not commitments.

## Unresolved conflicts
Historical documents say homepage approval pending; latest owner says design complete. Record design complete while retaining release gate.
Old snapshots describe smooth-wheel interpolation, Search/Experience navigation, downloads, live contour canvas and obsolete asset choices; current architecture/design masters supersede these descriptions.
Reverse-scroll white-shade reports remain unresolved, not proven fixed. Anchor section-top measurement alone did not prove cropped headings.
Production review cards are absent intentionally until verified; do not treat development samples as missing production data to republish.
Refresh-to-home is intentional but conflicts with persistent deep-link discovery. Decide before SEO work.


## Dependency security phase - 4 December 2026
Owner approved only compatible dependency security fixes, relevant checks and phases/memory updates. Existing documentation changes were preserved.
Changes:
- Direct development esbuild pin: 0.28.0 -> 0.28.1, the first patched release for GHSA-g7r4-m6w7-qqqr. tsx's ~0.28.0 range accepts it.
- Transitive ws: 8.22.0 -> 8.23.1 within @google/genai's ^8.18.0 range; resolves GHSA-37g9-w4hg-h9qr.
- Transitive websocket-driver: 0.7.5 -> 0.8.3 within faye-websocket's >=0.5.1 range. All six baseline driver advisories are cleared; the latest baseline affected range ended before 0.8.2. Its websocket-extensions dependency resolves to 0.3.0.
- package.json and package-lock.json only for dependency changes. No force, new overrides, top-level Firebase/@google/genai update or unrelated package upgrades. Matching esbuild platform packages updated with its patch.
- Firebase remains 13.1.0; @google/genai remains 2.31.0. No source, design, Firebase rules/configuration or infrastructure edits.

Investigation: esbuild's advisory concerns its Windows development server. ws enters through @google/genai (no src runtime import found). websocket-driver enters through Firebase's Realtime Database/faye-websocket tree; application code imports Auth and Firestore Lite, not Realtime Database. Package advisories were removed rather than treated as proven deployed exploits.
References: https://github.com/advisories/GHSA-g7r4-m6w7-qqqr ; https://github.com/advisories/GHSA-37g9-w4hg-h9qr ; https://github.com/advisories/GHSA-v36f-rjg3-3v46 . Full baseline driver advisory list was checked through npm audit; original audit remains unchanged.

Verification:
- npm audit --json: 3 affected packages before (1 low, 1 high, 1 critical); zero known vulnerabilities after; exit 0.
- npm run lint: passed TypeScript (not ESLint).
- npm run build -- --outDir TEMP/evolve-security-dist --emptyOutDir false: passed. Existing >500 kB chunk and plugin timing warnings remain.
- Isolated esbuild TypeScript transform/binary: passed.
- Local ws client with faye-websocket server: handshake, echo, ping/pong and close passed, exercising patched websocket-driver.
- Existing Firebase app/auth/firestore-lite module imports passed without live service calls.
- Seven emitted JS/CSS files match the previous audit output byte-for-byte. Local preview homepage and /about return HTTP 200.
- Attempted browser UI check was not executable: temporary Playwright module missing. No new tooling installed. Do not report a browser regression pass for this phase.
- No live Google authentication, SMS, Firestore write or cloud changes performed; these remain untested.
- git diff --check passed. No commit, push or deployment.

This closes the reported package-advisory item, not production security readiness. Privacy, asset rights, live rules/enquiry validation, abuse controls, route/retry/encoding defects, accessibility, performance and deployment gates remain open. Next action: await owner approval for the next bounded phase.


## Step 6 - UTF-8 and pathway input handling - 4 December 2026
Owner approved only the reported text and invalid-slug fixes, nearby checks and phases/memory synchronization. This supersedes the older open invalid-slug statement in architecture.md; no broader architecture edit was authorized.
- VisualExperience.tsx: replaced the corrupted apostrophe in the hero eyebrow with the correct Unicode apostrophe, preserving wording, classes and layout.
- usePathwayNavigation.ts: readPathway normalizes missing/empty/unknown slugs to null (homepage) instead of -1. Valid slugs still map to their original indices. Login interception now applies only to valid pathway links.
- PathwayPages.tsx: existing guards were already present at inspection. Added integer and complete program/profile/direction checks to the intro and integer validation to the outline; existing not-found/empty fallbacks retained.
- Scoped related-occurrence check covered VisualExperience, RotatingHeadline, Hero, PathwayPages and usePathwayNavigation only. No additional corruption markers found there; no full repository scan.

Validation: npm run lint (TypeScript) passed; temporary production build TEMP/evolve-step6-dist passed with the existing >500 kB chunk warning. Isolated regressions passed for all five valid slugs; missing, empty, unknown, numeric-looking, case-mismatched and malformed values; encoded valid slug; invalid-click login avoidance and valid-click login preservation; invalid indices (-1, out-of-range, NaN, fractional); and all five valid intro renders with fixture program data. Correct UTF-8 and related-component marker assertions passed. The temporary harness used esbuild transpilation after the installed TypeScript package did not expose the expected legacy transpile API; that harness issue required no application/dependency change.
Untested: real-browser authenticated navigation, popstate/back-forward, refresh positioning, visual screenshots and live auth/enquiry. No claims of end-to-end coverage. No design, CSS, assets, Firebase, dependencies or unrelated source changed in Step 6.
Changed in this step: the three named components, phases.md and memory.md. Earlier uncommitted work preserved. No commit, push or deployment. Stop and await further approval.

## Step 7B - architecture checkpoint - 4 December 2026
Status: inspected; stopped before implementation under the owner's explicit architecture-change gate. No Step 7B source, rules, dependencies, Firebase configuration or infrastructure changes made.
Scope reused the targeted security assessment and inspected only instructions/masters, existing enquiry client/dialog, firestore.rules, firebase.json, package scripts and Git status. Existing uncommitted changes preserved.
The current random-ID, create-only conversations collection cannot enforce an aggregate per-account rate limit without additional shared state. Current deny-read/deny-update policy also prevents confirming a previously committed submission after its acknowledgement was lost. Client cooldowns or retrying a new random ID would not securely solve these requirements.
Proposed smallest architecture change for approval: retain the existing Firestore service and verified-Google-only policy; atomically create an immutable enquiry and a minimal owner-only receipt while advancing a per-UID limiter record. Use rules getAfter checks to bind all writes, server timestamps and a proposed 60-second cooldown. Receipt contains no enquiry/contact text and permits owner get only, never list; conversations remain create-only with client read/update/delete denied. Limiter updates must be strictly monotonic and coupled to a new valid enquiry; retries confirm the original immutable receipt instead of overwriting or duplicating enquiries. Bind the receipt to the submitted payload/version so an edited retry cannot be falsely acknowledged. Exact contract and limits require approval and emulator proof before implementation.
No new backend service is proposed; no billing-plan change is assumed or made. Extra Firestore documents and rule reads consume normal quotas. Per-UID limits do not prevent abuse through multiple accounts. App Check, SMS quotas and production settings remain separate unresolved work.
Non-whitespace validation for required name/topic/message can fit existing rules, but was not partially shipped because the user requested stopping first if the combined phase needs architecture changes.
Validation: no emulator tests, TypeScript or build executed for this checkpoint; no code was changed. Emulator positive/negative tests, concurrency, quota bypass, forged ownership, receipt isolation, retry recovery and validation regressions remain required after approval. No live database writes, deployment, full repo rescan, design changes, commit or push.
Next action: approve or revise the minimal Firestore limiter/receipt architecture before continuing Step 7B.

## Step 7B - approved limiter and receipt implementation - 4 December 2026
Status: implemented and emulator-tested locally; not deployed. Owner explicitly approved the existing-Firestore limiter/immutable-receipt architecture, superseding the architecture checkpoint above. This section supersedes architecture.md's older no-throttling/untested-retry statements for local source only; deployed configuration remains unverified.

Implementation:
- Each new submission is one atomic batch: immutable conversations/{id}, immutable enquiryReceipts/{uid}/requests/{id}, and enquiryLimits/{uid}. Conversation IDs remain stable for retries within the enquiry dialog.
- Rules use request.time, a 60-second duration and getAfter dependencies. The limiter must identify the same new enquiry and receipt, preventing standalone/partial writes, clock spoofing, mismatched references and multiple enquiries sharing one limiter write. Per-UID limiter records cannot be read or deleted by clients; updates are bound to a fresh valid batch after the cooldown.
- Conversations retain denied client read/list/update/delete. Google-only verified identity, matching UID/email, schema/length/type/budget/consent/status checks remain enforced. Required name/topic/message now reject whitespace-only input, including JavaScript-trim Unicode whitespace; multiline and Unicode text remain accepted.
- Receipts contain only uid, SHA-256 requestHash and server createdAt. Verified Google owners may get their own receipt, including an absent receipt; listing, cross-account access, changes and deletion are denied. Creation requires the matching newly created enquiry and limiter in the same batch. No contact/message content is returned.
- src/auth/enquirySubmission.ts hashes the canonical versioned payload and verifies the server receipt before retrying or after commit failure. Same-ID retries confirm success without another write; changed payloads are not falsely acknowledged. If write/receipt acknowledgement is unavailable, success is not shown and the stable ID can be retried. Receipt hashes are client-generated integrity identifiers bound by rules, not server-recomputed hashes or signatures.
- saveConversation delegates to this helper. Existing consent/dialog, Google enquiry policy, layout, assets and design are unchanged; permission errors explain the 60-second interval.

Verification:
- 59 isolated emulator security/recovery cases passed using demo-evolve-step7b on loopback only. Test file refuses non-local emulator hosts and reads no application .env or production credentials.
- Positive atomic writes and owner receipt lookups; anonymous/unverified/phone/password rejection; forged ownership/email/hash/timestamps; partial batches; extra fields; budget/schema/size/whitespace rejection; immutable records; denied reads/lists; cross-account receipt isolation; existing-enquiry receipt forgery; multiple enquiries in one batch all checked.
- Six concurrent new submissions accepted exactly one; four concurrent same-ID client calls produced one enquiry. Per-account independence and denied immediate repeat verified. Cooldown boundary tests seeded only emulator limiter timestamps at 59/61 seconds old and used actual emulator request.time for decisions.
- Actual emulator commits with injected lost acknowledgements, failed receipt lookups and pre-commit failures verified recovery/no false success/no duplicate. An additional case uses the app's installed Firebase 13.1.0 Firestore Lite SDK; rule fixtures use temporary Firebase 13.4.0 / rules-unit-testing 6.0.0.
- Local tools: Firebase CLI 15.38.1, Firestore emulator 1.22.0 and portable Java 21, installed outside project dependencies in TEMP. Initial fixture callback-return issue was fixed; final suite passed.
- npm run lint (TypeScript) and production build to TEMP/evolve-step7b-dist passed. Existing >500 kB chunk warning remains. No live Google/SMS/auth browser flow, database writes, billing/service changes, deployment, commit or push.

Re-run: with Firestore emulator on loopback and demo-evolve-step7b, set FIRESTORE_EMULATOR_HOST and ENQUIRY_TEST_TOOLS to an isolated directory containing firebase and @firebase/rules-unit-testing, then run node --test tests/enquiry-security.mjs from the application root. esbuild uses the existing app dependency. The temporary emulator config leaves project firebase.json unchanged.
Changed only in this phase: firestore.rules, src/auth/firebaseClient.ts, new src/auth/enquirySubmission.ts, new tests/enquiry-security.mjs, phases.md and memory.md. Earlier uncommitted work preserved.
Remaining: coordinated rules/client release and live verification require separate approval; old deployed rules do not support the new schema. Three documents per accepted enquiry plus rule/receipt reads use ordinary quotas. Per-UID limits cannot stop multiple-account abuse; App Check/SMS quotas, retention and production monitoring remain pending. Idempotency covers a stable request ID, not semantically identical submissions with new IDs after the cooldown or across a fresh dialog. No general production-readiness claim. Stop; await next approval.
