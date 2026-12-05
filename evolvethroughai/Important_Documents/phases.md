# Phases and production roadmap

Updated: 5 December 2026 (IST). Execution/status master.
Current checkpoint (5 December 2026): Steps 7B, 7C and 7D are completed locally (following the dependency security phase and Step 6), within the local/emulator/HTTP validation limits recorded below; no changes are committed, pushed or deployed. Next phase: Step 7E — final security verification — paused pending explicit owner approval. Stop and await approval before Step 7E, further fixes or coordinated release.
[Requirements](project%20requirement%20document.md) defines acceptance; [audit](audits/EVOLVE-PRODUCTION-AUDIT-2026-12-03.md) supplies dated findings.

## Phase status
| Phase | Established | Remaining |
| --- | --- | --- |
| Foundation/design | Existing source, official brand, homepage and pathway iterations; owner considers design complete | Preserve design; no implied release authorization |
| Core website | Homepage, public /about, five query pathway views, shared navigation | Production fallback/deep-link/SEO decisions and full authenticated checks |
| Curriculum/interactions | Flagship 18 modules/14 concepts/capstone; Azure/AWS outlines; FDE eight stages; career projects/mocks; rope/ink/carousel/FAQ | Original lab reconciliation, availability approval, all interaction/accessibility checks |
| Business functionality | Firebase Google/phone UI; local Step 7B atomic enquiry/receipt/60s-limiter code & rules and Step 7C Google-token enquiry policy & auth-state fixes (emulator/JSDOM tested) | Coordinated rules/client deployment, verify deployed rules, live approved tests, response process, SMS/provider policy, App Check/multi-account abuse protection and data practices |
| Production quality/launch | 3 December TypeScript/limited public browser evidence; local dependency patches (0 `npm audit` advisories), Step 6 slug/UTF-8 fixes, Step 7B/7C emulator/JSDOM checks and Step 7D secrets scan/env hardening/dev-preview `securityHeaders.ts` | Step 7E final security verification (paused pending approval), real-browser/live provider & header tests, performance/a11y, policies, asset rights, hosting/domain/HTTPS and publication approval |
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
| Resolved locally (4 Dec) | Three reported dependency advisory packages | Patched within existing ranges; npm audit reports zero known vulnerabilities. Live service validation remains separate. |
| P1 | Active media rights | Traceable source/license/permission for publication |
| Step 7B/7D implemented locally; P2 open | Abuse/quota controls & response headers | Local 60s per-UID Firestore limiter (Step 7B) and Vite dev/preview `securityHeaders.ts` + secrets/env hardening (Step 7D) pass local checks; multi-account/SMS/DDoS abuse controls, App Check, billing alerts, hosting CSP/HSTS adapter, live headers and monitoring ownership remain open |
| Step 7C implemented locally; P2 open | Google/phone enquiry policy | Enforced verified `google.com` token/email for enquiries locally while keeping phone pathway access (89 local/emulator cases); live browser/SMS/Blaze/provider policy and coordinated rules/client deployment remain open |
| Step 7B implemented locally; P2 open | Retry acknowledgement recovery | Stable-ID SHA-256 receipt recovery passes emulator lost-ack/concurrency cases locally; coordinated rules/client deployment and live verification remain open |
| Step 6 implemented | Invalid pathway slug | Parser/render and click-gate regressions pass; real-browser history/refresh checks remain untested |
| Step 6 implemented | Reported hero encoding corruption | Corrected VisualExperience eyebrow; five related components checked; no whole-repository text certification |
| Paused pending approval | Step 7E — final security verification | Next bounded security verification phase; requires explicit owner approval before execution |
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

## Step 7C - authentication and access verification - 5 December 2026
Status: completed within local/emulator scope; no production verification or deployment.
Confirmed local issues fixed: verified-email-only enquiry eligibility incorrectly admitted a linked phone session; eligibility now checks the current verified google.com token and matching email in both UI and submission wrapper. Token-change observation handles refresh/provider changes, stale async results, initialization recovery and remote logout. Shared operation locking prevents overlapping Google/phone/logout actions; pathway callbacks now track readiness. Expired OTP state resets for a fresh request. Phone users retain pathway access and receive explicit guidance to use verified Google sign-in for enquiries. Existing design, routing and Step 7B rules/receipt/limiter implementation preserved.

Verification: 24 actual-component JSDOM cases with mocked auth operations passed; 6 installed Firebase 13.1.0 browser-SDK cases passed against loopback demo Auth/Firestore emulators (Google identity, atomic enquiry/receipt retry, stale UID, token refresh/logout, wrong/correct phone OTP and phone enquiry denial); all 59 existing Step 7B security cases passed. Total: 89 cases. npm run lint (TypeScript, not ESLint) and temporary production build passed; existing >500 kB chunk warning remains. Temporary tooling only; no project dependency changes. The initial Node-SDK phone harness was unsupported; the final browser-SDK/JSDOM emulator harness passed.

Untested: real browser Google popup, native reCAPTCHA, live SMS, mobile browser behavior, reload/cross-tab session persistence and live enquiry delivery. Emulator credentials/OTP do not prove real provider configuration. No live writes or SMS sent.
SMS assessment: real verification SMS requires Blaze; project billing, enabled phone provider, allowed SMS regions, authorized deployment domain and actual quotas remain unverified. Current official web phone guide excludes localhost as a hosted phone-auth domain; local Google success does not establish live phone support. Published limits include 150 verification requests/IP/hour and SMS IP/per-number limits; Firebase Authentication lists 3,000 SMS/day. Region restrictions, monitoring and appropriate quotas need console review before release. Do not claim a client cooldown prevents SMS abuse. See [phone setup](https://firebase.google.com/docs/auth/web/phone-auth) and [limits](https://firebase.google.com/docs/auth/limits).
App Check assessment only: Firestore is supported and Authentication support is Preview. Register/init an appropriate web attestation provider, inspect metrics and quotas/cost before separately approved enforcement; it complements auth/rules and does not stop all abuse. Existing App Check configuration/enforcement was not verified or changed. See [App Check](https://firebase.google.com/docs/app-check).

Changed for Step 7C: src/auth/ConversationAccess.tsx, PhoneSignIn.tsx, firebaseClient.ts, new authPolicy.ts; src/components/usePathwayNavigation.ts; new tests/auth-access.mjs and tests/auth-emulator.mjs; phases.md and memory.md. Existing unrelated changes preserved. Re-run fixtures with ENQUIRY_TEST_TOOLS pointing to temporary tools; emulator tests require loopback FIREBASE_AUTH_EMULATOR_HOST and FIRESTORE_EMULATOR_HOST and demo-evolve-step7b. No services, billing, infrastructure, design, commit, push or deployment. Coordinated Step 7B client/rules release and real-browser/provider checks remain separately gated. Stop; await approval.

## Step 7D - secrets, environment and response headers - 5 December 2026
Completed targeted local work; hosting/cloud controls remain unverified and deferred. Reused the existing audit and Step 7B/7C findings; no new full security reassessment.
Secrets scan: all 33 commits reachable from local Git refs; 2,037 reachable objects, 1,038 candidate text blobs plus the current 1,810 tracked paths (media/archive/binary formats excluded from text scanning). Patterns covered private-key markers, AWS access IDs, GitHub tokens, Stripe live keys, Google API keys and common quoted secret/password assignments. Candidate values were never printed. The sole key candidate was in TEMP/evolve-step7b-dist/assets/index-Bux6sGi9.js (blob 3a8d24303df2) and matches the public Firebase web API key in ignored .env.local. No privileged-secret matches found within this pattern-based scope; this is not proof against arbitrary/obfuscated secrets, binary contents, unreachable objects, remote-only history or credentials outside tracked files. Git connectivity check passed. No history rewrite or tracked artifact removal.
Credentials requiring rotation: none confirmed by this scan. Firebase web configuration is public, not an admin credential. Google Cloud API restrictions, key separation from billable non-Firebase APIs and actual enabled APIs must be verified in console before release; unexpected broader key permissions would require remediation/possible rotation. See https://firebase.google.com/docs/projects/api-keys . No secret values recorded here.
Environment: only .env.example tracked under environment filenames; .env.local contains six VITE_FIREBASE_* public settings. Existing .env* exclusion works for local/production variants; no widened envPrefix or privileged browser define found in Vite config. Added TEMP/, private-key and common service-account filename exclusions to prevent future accidental tracking (does not untrack existing files). Clarified optional server-only Gemini starter setting in .env.example; no environment values changed.
Headers: new securityHeaders.ts is used by Vite dev and preview. Enforced CSP frame-ancestors none plus X-Frame-Options DENY, nosniff and strict-origin-when-cross-origin. Resource policy is CSP Report-Only: self-hosted media/fonts, inline theme/styles/Motion, Google popup/reCAPTCHA/Firebase origins allowed; loopback/HMR connect exceptions are local-only candidates and must be removed in a production adapter. No COOP/COEP added, avoiding Google popup isolation breakage. No report collector exists: violations are available in browser console, not centrally monitored. Do not claim report-only resource policy blocks XSS. No meta CSP substitute used. See https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy-Report-Only .
Hosting handoff: Vite configuration does not install headers on a deployed static host. After hosting/domain selection, adapt these response headers at the serving edge, remove local exceptions, test Google popup/OTP/reCAPTCHA, fonts, video and animations in a real browser, collect violations and tighten policy before separately approved enforcement. Frame denial assumes no intentional external embedding. HTTPS redirects/certificate renewal and HSTS are deferred until domain/subdomains are verified; do not enable includeSubDomains/preload blindly. No HSTS over local HTTP.
DDoS/operations: select host/CDN protection after hosting selection; no WAF/CDN or denial-of-service test added. Step 7B per-UID limits do not stop multi-account/SMS/bandwidth abuse. Review Auth SMS regional limits/quotas, Firestore usage, API restrictions, App Check, owner alert recipients and incident response. Configure/verify billing alerts only with approval; alerts-only budgets are not spending caps (https://docs.cloud.google.com/billing/docs/how-to/budgets). Actual billing/monitoring settings were not inspected or changed. CSP collector, production response headers, TLS and provider-browser compatibility remain untested.
Verification: six real local HTTP checks passed (dev/preview homepage, /about and font asset): expected enforced/report-only headers, success response, compatibility allowances, no COOP/HSTS. TypeScript and production build passed; existing >500 kB bundle warning remains. Client JS/CSS filenames match Step 7C output; no design/source UI changes. Added tests/security-headers.mjs. No new dependencies, services, Firebase/rules/billing changes, live writes, commit, push or deployment. Changed only securityHeaders.ts, vite.config.ts, .gitignore, .env.example, the header test and phases/memory. Original audit and previous work preserved. Stop; await approval.
