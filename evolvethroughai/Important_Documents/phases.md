# Phases and production roadmap

Updated: 17 December 2026 (IST). Execution/status master.
Current checkpoint (17 December 2026): Owner confirmed Google login, profile access, curriculum access and logout checks passed; owner approved retaining Firebase Spark and removing website phone OTP authentication to avoid SMS expenses; targeted Google-only authentication, UID-scoped Firestore profile persistence (`userProfiles/{uid}`), the reusable conditional enquiry form (`EnquiryForm.tsx` + updated `conversations` schema/rules + `evolvethroughai@gmail.com` contact links), and draft-preserving pre-auth enquiry UX are implemented locally, with Firebase Console Phone provider disablement and coordinated `firestore.rules`/client deployment remaining open. Steps 7B/7C/7D remain completed locally within recorded limits; Step 7E is partially verified and outstanding security checks (including unexecuted JSDOM/emulator suites) remain open. Step 8 is partially completed and not cleared. Step 9A includes owner-run Lighthouse 13.6.0 baselines and the 17 December follow-up scores below; performance is provisionally accepted, not production-certified. Step 9B responsive testing is completed within the recorded scope; the approved mobile Screen 2 media order is implemented and large-desktop spacing was inspected without a confirmed defect. Step 9C/9D checks are completed only within the listed limits; comprehensive accessibility, detailed curriculum motion, reduced-motion and profiling remain pending. Step 9E.1-9E.3 and read-only 9E.5/9E.6 assessments are complete within limits; owner confirms basic route-splitting checks passed, not independently rerun. Step 9E.4 video compression/replacement is deferred pending asset permission clearance. Remaining 9F regressions and 9G final local verification remain pending. Authenticated curriculum coverage is partial, not fully complete. Production sample review cards remain intentionally hidden. Commercial launch remains blocked.
[Requirements](project%20requirement%20document.md) defines acceptance; [audit](audits/EVOLVE-PRODUCTION-AUDIT-2026-12-03.md) supplies dated findings.

## Phase status
| Phase | Established | Remaining |
| --- | --- | --- |
| Foundation/design | Existing source, official brand, homepage and pathway iterations; owner considers design complete | Preserve design; no implied release authorization |
| Core website | Homepage, public /about, five query pathway views, shared navigation | Production fallback/deep-link/SEO decisions and full authenticated checks |
| Curriculum/interactions | Flagship 18 modules/14 concepts/capstone; Azure/AWS outlines; FDE eight stages; career projects/mocks; rope/ink/carousel/FAQ | Original lab reconciliation, availability approval, all interaction/accessibility checks |
| Business functionality | Owner confirmed Google login, profile access, curriculum access and logout checks passed; Firebase verified Google-only UI & session gate (17 Dec; Spark retained); local `userProfiles/{uid}` Firestore persistence; local reusable conditional enquiry form (`EnquiryForm.tsx`, common + Learning/Digital/Both fields, draft preservation, profile prefill, `evolvethroughai@gmail.com` links, and updated Step 7B atomic enquiry/receipt/60s-limiter schema & rules) | Disable Phone provider in Firebase Console (deferred manual step); coordinated `firestore.rules`/client deployment (updated enquiry + profile rules); verify deployed rules, live approved tests, owner inbox follow-up workflow, App Check/multi-account abuse protection and privacy/retention practices |
| Production quality/launch | 3 December TypeScript/limited public browser evidence; local dependency patches (0 `npm audit` advisories), Step 6 slug/UTF-8 fixes, Step 7B/7C emulator/JSDOM checks, Step 7D secrets scan/env hardening/dev-preview `securityHeaders.ts`, Step 7E partial local audit/build/header verification, and partial Step 8 setup/legal/commercial/asset-record work | Preserve every unexecuted Step 7E suite and production blocker; finish legal/ownership/employment/asset clearance; then Step 9 performance/a11y, hosting/domain/HTTPS and publication approval |
| Content/marketing | Positioning, community/story content and future channel direction | Genuine permissioned feedback, verified impact and approved channels/cadence |
| Expansion | Wider education, AI/software/automation ambition | Demand, staffing, scope and explicit business approval |

## Historical audit verification: 3 December 2026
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
| Google-only implemented locally (17 Dec); Console disablement & live check open | Google-only authentication & enquiry policy | Website now enforces verified `google.com` token/email for both pathway access and enquiries, blocks/clears legacy phone sessions without deleting accounts/data; manual Firebase Console Phone provider disablement, coordinated rules/client deployment, and live browser/JSDOM/emulator reruns remain open |
| Step 7B implemented locally; P2 open | Retry acknowledgement recovery | Stable-ID SHA-256 receipt recovery passes emulator lost-ack/concurrency cases locally; coordinated rules/client deployment and live verification remain open |
| Step 6 implemented | Invalid pathway slug | Parser/render and click-gate regressions pass; real-browser history/refresh checks remain untested |
| Step 6 implemented | Reported hero encoding corruption | Corrected VisualExperience eyebrow; five related components checked; no whole-repository text certification |
| Partially verified locally; unexecuted suites remain | Step 7E — final security verification | Dependency audit, TypeScript, build and six local header checks passed; shared Firestore and JSDOM/Auth suites remain unexecuted because isolated tools/emulators are unavailable. Production blockers remain open. |
| P2 | Scroll, anchor, media performance and accessibility | Representative-device measurements; keyboard/touch/reduced-motion/contrast/fit checks |
| P2 | SEO and deployment | Host fallback, metadata, domain/HTTPS, caching/security settings and production smoke checks |
| P3 | Tooling/document drift | Meaningful regression coverage, accurate scripts and maintained masters |
| Partially completed; pending approval and clearance | Step 8 — brand, business, privacy, commercial and asset permissions | 8A-8E decisions are recorded and 8E asset audits completed read-only; legal ownership, employment policy/permission, mother arrangement legal/CA verification, operational accounts/registrations/banking/tax, final policies/retention/implementation, commercial prices/durations/video hosting, Pexels/source permissions, internet image rights and course-video review remain unresolved; no launch clearance is implied |
| Completed with limitations | Step 9A public performance baseline | Owner-run Lighthouse 13.6.0 homepage/About mobile and desktop results recorded 16 December; prior build/media baseline preserved. Authenticated curriculum audits remain pending |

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
Owner confirms development and production preview are working as of 16 December; earlier visual discrepancy root cause was not independently established. Historical evidence remains below.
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

## Step 8 - privacy, commercial details and asset permissions - partially completed 5 December 2026
8A Brand: Evolve Through AI branding is finalised; legal ownership is pending.

8B Business setup: Employment policy verification and written permission are pending. Mother's proposed ownership and management arrangement require legal and CA verification. Fresh prepaid SIM, WhatsApp Business, caller ID, account security and social-media ownership are pending. Udyam, GST applicability, trademark, local registrations, business banking, UPI, invoicing and taxation are pending.

8C Privacy/legal: Privacy Policy, Terms and Conditions, Refund Policy, enquiry consent and educational disclaimer drafts exist in ChatGPT. Both Google and mobile OTP authentication remain intended. Data retention, deletion procedures, legal review and final policy implementation are pending. Legal links will require integration into the existing footer without redesign.

8D Commercial strategy: Retain five learning pathways and five separate Digital Solutions categories. Learning is recorded, with two shared weekly live demonstration and doubt-clearing sessions. No WhatsApp doubt support is planned. Full DevOps is proposed as 75 hours with six months access; Career Guidance is proposed as 30 hours with three months access. Other programme durations remain pending. Proposed introductory prices are not final: Full DevOps ₹34,999; Azure ₹19,999; AWS ₹19,999; FDE ₹24,999; Career Guidance ₹12,999. Video hosting is pending. Digital Solutions remain quotation-based. Manual enrolment, business payments, invoicing and refund conditions are proposed. No full LMS or payment gateway is planned initially.

8E Asset permissions: Step 8E.1 and 8E.2 read-only inventories and provenance reviews are completed. Pexels videos require source and licence confirmation; fonts and software licence evidence must be retained with notices. Internet-sourced images require permission verification or original replacements. Unused public assets require approved cleanup. Recorded course videos require copyright, confidentiality and exposed-credential review. Existing website design must remain preserved.

Step 8 is partially completed and is not a launch clearance. Step 9 — accessibility and performance testing — is next, pending explicit owner approval. Commercial launch remains blocked until required security, asset, legal, ownership and employment clearances are resolved.

## Step 9 current status and owner Lighthouse baseline - 16 December 2026
Evidence: owner-performed Lighthouse 13.6.0 local production-preview audits. The agent did not rerun them. Raw report files, exact preview build/commit, browser version and viewport dimensions were not supplied with this record.

| Step | Status / handover |
| --- | --- |
| 9A | COMPLETED: public homepage/About performance baseline with limitations below; prior 5 December build/media measurements preserved |
| 9B | MANUAL RESPONSIVE TESTING COMPLETED: owner-reported public-page and all-five-pathway checks; two improvements carried to 9F; aspect-ratio review retained |
| 9C | BASIC MANUAL CHECKS COMPLETED; heading hierarchy, ARIA compatibility, contrast, screen readers, reduced motion and comprehensive dialog/focus verification PENDING |
| 9D | PUBLIC-PAGE MANUAL CHECKS COMPLETED; detailed curriculum motion, reduced-motion verification and performance profiling PENDING |
| 9E | IN PROGRESS; bounded assessments recorded | 9E.1-9E.3 completed; 9E.5 CSS and 9E.6 animation/rendering reviews completed read-only. 9E.4 video compression/replacement deferred until asset permissions are cleared. Post-split Lighthouse/trace verification and any implementation changes remain separately gated. |
| 9F | PARTIALLY COMPLETED: approved mobile Screen 2 sequence implemented and targeted checks passed; 1920×1080 desktop inspected with no confirmed defect and unchanged geometry. Remaining comprehensive regressions and 9G verification stay pending |
| 9G | PENDING: final local verification |

### Lighthouse scores
Scores are Performance / Accessibility / Best Practices / SEO, out of 100.

| Audit | Performance | Accessibility | Best Practices | SEO |
| --- | --- | --- | --- | --- |
| Homepage mobile initial | 51 | 99 | 96 | 92 |
| Homepage mobile repeat | 53 | 99 | 96 | 92 |
| Homepage desktop | 96 | 99 | 96 | 92 |
| About mobile | 68 | 100 | 100 | 92 |
| About desktop | 86 | 100 | 100 | 92 |

### Performance metrics
| Audit | FCP | LCP | TBT | CLS | Speed Index |
| --- | --- | --- | --- | --- | --- |
| Homepage mobile initial | 5.9s | 11.7s | 260ms | Not supplied | 13.6s |
| Homepage mobile repeat | 5.2s | 11.1s | 190ms | 0 | 30s |
| Homepage desktop | 0.3s | 1.3s | 0ms | 0.052 | 0.7s |
| About mobile | 1.2s | 5.4s | 490ms | 0 | 1.5s |
| About desktop | 0.4s | 1.1s | 140ms | 0 | 7.9s |

### Owner follow-up results - 17 December 2026
Format: Performance / Accessibility / Best Practices / SEO.

| Page and viewport | Scores |
| --- | --- |
| Homepage mobile | 85 / 99 / 100 / 92 |
| Homepage desktop | 95 / 99 / 100 / 92 |
| Discover mobile | 76 / 100 / 100 / 92 |
| Discover desktop | 98 / 100 / 100 / 92 |
| Masterclass mobile | 91 / 100 / 100 / 92 |
| Masterclass desktop | 96 / 100 / 100 / 92 |

Owner confirms actual curriculum content appeared in the final screenshots. Prior public-page Performance scores remain preserved for comparison: homepage mobile 53, homepage desktop 96, Discover mobile 68, Discover desktop 86. Treat 17 December performance as provisionally accepted, not production-certified; raw reports and updated metric values were not supplied here. IndexedDB warnings, mobile TBT regression, Discover mobile LCP (prior recorded 5.4s), large network payload, heading hierarchy/ARIA, robots.txt errors and incomplete authenticated curriculum coverage remain open. Preserve the earlier Lighthouse metrics and run limitations.

### Findings and targeted follow-up (pending)
- Homepage payload: mobile 8,470 KiB; desktop 14,969 KiB. Potential image savings: mobile 2,986 KiB; desktop 2,862 KiB. Prioritize homepage mobile loading, responsive images and video network payload.
- About potential image savings: mobile 105 KiB; desktop 124 KiB. Investigate About mobile JavaScript blocking and LCP.
- Potential unused JavaScript: homepage 121-122 KiB; About 142-143 KiB. Potential unused CSS: homepage 53-55 KiB; About 69-70 KiB. Do not blindly remove code reported unused.
- Investigate render-blocking resources, forced reflow, DOM size, LCP discovery, long main-thread tasks and non-composited animations. Assess route-based code splitting, CSS optimisation, caching and back/forward cache compatibility.
- Preserve approved design, cinematic videos, animations and intentional continuous-playback behaviour during any later approved optimisation.
- Step 9C: homepage heading hierarchy and ARIA role compatibility require review; comprehensive manual accessibility remains pending; basic owner checks are recorded below. Steps 9B/9E: review incorrect image aspect ratios.
- Step 10: robots.txt reports 32 errors across all audits; investigate cause and intended indexing strategy.
- Steps 7/12: CSP, HSTS, COOP and Trusted Types recommendations require security and compatibility assessment. Do not blindly enforce policies that could break Google login, mobile OTP/reCAPTCHA or other functionality. Preserve outstanding Step 7 requirements.

### Limitations and preserved scope
Local production preview, not live hosting; simulated mobile Slow 4G and desktop custom throttling. IndexedDB warning persisted even in InPrivate. Results vary between runs; retain both mobile results, including differing Speed Index. Estimated savings are not guaranteed or additive. Automated scores do not establish complete accessibility or security compliance.

Owner confirms development and production preview now work. Earlier visual discrepancy root cause was not independently established. Production sample review cards remain intentionally hidden; this supersedes the 14 December sample-display checkpoint for current status only. No application change or independent visibility verification is claimed here.

All five authenticated curriculum pages retain the detailed scope extension below; owner manual layout/interactions and representative accordion checks are now recorded, while remaining requirements stay PENDING: Step 9 responsive layouts, curriculum content, accordions, navigation, refresh behaviour, accessibility, motion/interactions and representative authenticated Lighthouse audits; Steps 7/12 Google/mobile OTP restrictions, direct URL access, bypass, logout, session expiry and client-side content exposure; Step 10 locked curriculum SEO/indexing. Public audits do not complete curriculum testing. Preserve login restrictions and Google-only enquiries.

Launch blockers remain: unexecuted Step 7 security suites and authorized live provider/rules/enquiry/owner-response checks, abuse/quota/App Check/API/header/hosting controls; Step 8 legal, commercial, ownership, employment, privacy and asset-permission clearances; remaining Steps 9B-9G, Step 10 and Step 12 verification and explicit release approval. Next: await owner approval for Step 9E performance optimisation.
Documentation only: no additional tests, repository audit, code/assets/dependencies/configuration changes, commit, push, branch merge or deployment.

## Step 9A - bounded local performance baseline audit - completed read-only 5 December 2026
Scope: reuse existing production evidence and inspect active media/loading behavior only. No application, asset or configuration changed. No live Firebase or external service test was performed.

Build baseline:
- Existing temporary production build `TEMP/evolve-step7e-dist` is 295,049,022 bytes (281.36 MiB) on disk. This includes public/static media; it is not network transfer size.
- Existing production assets include a 506,076-byte main JS chunk (157,178-byte gzip estimate), 420,734-byte CSS bundle (77,644-byte gzip estimate), plus separate JS chunks totaling 336,659 bytes raw and 103,057 bytes gzip across the remaining JS files. Combined listed JS/CSS gzip is approximately 338,061 bytes, excluding HTTP framing and public media.
- Vite reports the 506 KB main JS chunk as over 500 kB. Existing bundle-size warning remains.

Largest public assets and likely active media:
- Public directory footprint is 293,783,067 bytes (280.15 MiB), with many retained and superseded files included.
- Largest active/likely-active videos: thread-colour-pour-hd.mp4 29,658,298 bytes; hero 25,225,640-byte desktop source and 16,274,813-byte mobile source; screen4-learning.mp4 10,771,243 bytes; learning-robot-clear-1280.mp4 9,892,726 bytes; learning mobile 5,422,240 bytes; business-puzzle-clear-1280.mp4 3,967,028 bytes; learning-growth-crisp.mp4 3,715,107 bytes.
- Largest active/likely-active images: learning-path-card sources and digital-solutions card artwork 2.16/2.08 MiB originals with local optimized WebP destinations; learning-path-thread.png 1,653,620 bytes; charcoal variant 1,538,604 bytes; rope-knot 1,346,469 bytes; pull/robot derivatives 705-901 KB; business-world-enhanced.webp 525,038 bytes; Screen 7 stairway 328 KB; large brand/portal illustrations and curated background WebPs are smaller than 525 KB each.
- Preloaded fonts: Inter Latin 48,256 bytes; Inter Latin extended 85,068 bytes; Sora Latin 25,284 bytes; Sora Latin extended 12,156 bytes. Both Sora and Inter Latin assets are also bundled locally; only Inter/Sora Latin files are preloaded in index.html.

Loading and playback findings:
- Homepage and About share local fonts and static bundles; no unnecessary live API request was observed in the source review.
- Firebase SDK modules are dynamically initialized only through auth/enquiry paths, not eagerly on every page render.
- Search and the authenticated profile dropdown use lazy/Suspense loading; their active bundles are not required for the initial visitor homepage.
- Hero media is responsive, Save-Data/reduced-motion aware, metadata-preloaded, continuous/offscreen paused and uses a poster. Hero remains a potentially significant initial media candidate after source selection.
- Later SectionVideo elements use 250 px warmup and visibility thresholds, preserve reduced-motion behavior and share a single background decoder/playback selection. One manual Screen 5 video warms at 600 px around the rope slot and starts only after the owner-approved pull/tap/keyboard action.
- Several lower/lazy images use native `loading="lazy"` and async decoding. Scroll reveal is IntersectionObserver-based and reduced-motion aware.
- Public output copies retain superseded and experiment media; it contributes deployment footprint even when not network requested. Source references should be separated from inactive public assets before a production build cleanup is approved.

Lighthouse metrics:
- At this 5 December checkpoint, Lighthouse desktop/mobile scores and LCP, CLS, TBT, FCP and Speed Index were unavailable; later owner-run metrics are recorded in the 16 December baseline above. No Lighthouse package was cached, and no Lighthouse/Chromium/Chrome executable was found. No scores or timings are invented.
- Browser-based runtime waterfall, network transfer and real-device LCP/CLS/TBT evidence remain unmeasured.

Prioritized recommendations, subject to later owner approval:
1. High impact: remove or exclude approved inactive/superseded public media from production, and verify that active offscreen videos are not included in initial network/request waterfalls.
2. High impact: measure and optimize the thread-pour and hero encodes, while retaining poster, responsive source, metadata preload and manual/continuous playback behavior.
3. High/medium impact: split or defer the 506 KB main JS chunk if runtime evidence confirms it affects initial interactivity; preserve existing route/auth behavior and review CSS chunk composition.
4. Medium impact: compare responsive and poster images against actual decoded size; replace only if rights-approved optimized variants preserve design.
5. Medium impact: run a real local Chrome/Lighthouse pass for homepage and /about at desktop/mobile after Lighthouse/browser tooling is made available under a separate approved step.

No performance change was implemented. Step 9A did not alter Step 7 or Step 8 requirements. Further Step 9 accessibility/performance work remains pending owner approval.

## Step 7E - bounded local security verification - partially verified locally, 5 December 2026
Status: owner approved and the available bounded local subset was executed. It is not production readiness verification and does not authorize implementation fixes, cloud changes or release. The shared Firestore suite and JSDOM suite were not executable in the current shell because their isolated test tools/emulator environment are not configured; they were not repeated or provisioned.

Actual verification - 5 December 2026:
- `npm audit --json`: passed with 0 vulnerabilities across info, low, moderate, high and critical levels.
- `npm run lint`: passed TypeScript (`tsc --noEmit`). It does not claim ESLint coverage.
- Temporary production build to `TEMP/evolve-step7e-dist`: passed; the existing chunk over 500 kB warning remains.
- `node tests/security-headers.mjs`: passed all six checks for dev/preview `/`, `/about` and `/fonts/inter-latin.woff2`, including enforced framing/nosniff/referrer policy, report-only resource allowances and absence of COOP/HSTS.
- JSDOM authentication suite: not executed because `jsdom` is absent from project dependencies and `ENQUIRY_TEST_TOOLS` is unset. No package was installed.
- Shared Firestore emulator suite: not executed because `FIRESTORE_EMULATOR_HOST`, `ENQUIRY_TEST_TOOLS`, Firebase CLI and configured Java/emulator tooling are unavailable. The suite was not rerun or provisioned, and no live Firebase service was contacted.
- The Auth/Firestore emulator suite could not start for the same missing emulator/test-tool environment. It was not substituted with live credentials or cloud calls.
- No application source fix, dependency change, lockfile change, Firebase/rules change, live write, SMS, commit, push or deployment occurred. Existing earlier changes and the temporary 7E build are preserved.

Scope:
- Re-run only the documented local and loopback verification surfaces without live providers or cloud mutations.
- Preserve approved design, existing application behavior and all prior source/document changes.
- Record dated pass/fail evidence, exact limitations and any newly found unresolved work in phases.md and memory.md.
- Apply no production fix unless it is separately identified and explicitly approved under a new bounded gate.

Required tests:
- Dependency state: rerun the existing npm audit and lint/build checks, retaining the existing bundle-size warnings as warnings rather than passing them as security proof.
- Firestore security/recovery: rerun the 59-loopback-enquiry security cases where temporary local emulator tooling is available, including identity, schema, atomic batch, cooldown, concurrency, receipt isolation and lost-acknowledgement recovery.
- Authentication/access: rerun the documented 24 JSDOM component/policy cases and 6 installed-SDK Auth/Firestore emulator cases, plus the existing 59 Firestore cases where the fixtures remain valid.
- Headers/environment: rerun the existing local header test and secrets/environment checks only within the documented patterns and tracked-history scope.
- Record TypeScript/build outcomes and any fixture or tooling limitation without changing project dependencies or source for unrelated issues.

Acceptance criteria:
- Every executed check has a dated, reproducible result; fixture-only, emulator-only and local-HTTP evidence is not presented as live evidence.
- The 7B rules/client contract, 7C Google-only enquiry policy, 7D secret/environment/header controls and dependency state show no newly observed contradiction in the bounded local scope.
- No privileged secret or credential is exposed, no secret value is copied into documentation, and any ambiguous key/API permission remains unresolved rather than certified.
- No application behavior or design change is required by the verification alone; any proposed fix is listed separately for approval.
- Documentation names the exact remaining production blockers and does not assign a general launch-ready, privacy-ready or security-ready status.

Unresolved production blockers:
- Coordinated Step 7B rules/client release and verification of the deployed rules.
- Authorized live Google/phone browser, reCAPTCHA/SMS, enquiry delivery, owner retrieval/response and cross-tab/session behavior.
- Billing-plan/provider settings, SMS regions and quotas, App Check metrics/evaluation and enforcement decision, data retention, privacy/consent and abuse monitoring.
- Google Cloud API restrictions and enabled-API review, owner alert recipients and incident response.
- Hosting selection; edge CSP enforcement, removal of loopback/HMR exceptions, real-browser header compatibility, CSP reporting, HTTPS, domain/certificate/HSTS, fallback, CDN/DDoS controls and monitoring.
- Privacy/commercial/contact details, active asset rights, accessibility/performance validation and explicit publication authorization.

Owner approval gates:
1. Explicit owner approval is required before starting Step 7E itself.
2. No live database write, SMS, external message, billing change, provider console mutation, rules deployment or infrastructure change is implied by 7E approval.
3. Live/browser/provider/hosting work, coordinated rules/client deployment and production fixes require separate owner authorization with their concrete scope.
4. Deployment, commit, push and public release remain separately gated and require explicit owner approval.

Stop condition: after Step 7E verification, report the exact evidence and unresolved blockers. Do not proceed to production fixes, coordinated release, commit, push or deployment without the corresponding owner authorization.

## Development/production presentation parity - 14 December 2026
Owner selected the current port-3000 development presentation as the production design. Removed the sole src development-only presentation gate in CommunityVoices.tsx; homepage compact/About sample cards now render consistently in both modes, retaining the visible Sample stories label and illustrative metadata. No claim that samples are verified reviews. This supersedes the older development-only sample-display restriction for presentation only. Hero, branding, CSS, media, auth/security and navigation unchanged.
TypeScript/build passed; local port-4173 production HTML and new JS asset verified to contain sample-card presentation. Existing bundle-size warning remains; no new browser visual verification or public deployment. Existing user documentation changes preserved. No commit/push/deployment.

## Production/development discrepancy investigation - 14 December 2026
Owner reports remaining visual differences and scrolling stalls, especially Screen 3. Source/HTTP checks confirm current Screen 3 EngineeringJourney content and styles on port 3000, production Screen 3 CSS present, matching puzzle video/poster byte-range responses and matching learning-robot video responses on ports 3000/4173. Only identified DEV presentation branch was CommunityVoices, already removed. Theme storage is origin-specific and can differ between ports. These checks do not establish visual parity or smooth scrolling.
Browser automation host unavailable; native Edge accessibility capture also failed. No screenshots, frame timings or full-screen visual comparisons obtained. No speculative layout/playback/performance changes applied. Further diagnosis requires working browser inspection or paired Screen 3 screenshots with matching viewport/theme/zoom. Existing production/dev discrepancy remains unresolved; do not mark it fixed.

## Screen 3 targeted parity correction � 14 December 2026
Paired owner screenshots showed different landing positions and a pale lower-edge artifact. Unified regular introduction anchors and initial fragment landing with the introduction copy/header clearance, waiting for fonts; wheel/touch input cancels initial correction. Removed redundant backdrop filtering from the transparent Screen 3 copy container to reduce video compositing. Assets, messaging, layout and playback preserved. TypeScript and production build passed. Browser visual/frame-time verification remains unavailable; the pale artifact and reported wider scrolling stalls are not confirmed resolved. Attempted DOM regression harness could not run because the external jsdom dependency was unavailable; temporary harness removed without adding dependencies. No commit, push or deployment.


## Screen 3 pale-band follow-up � 15 December 2026
Owner confirms development has no pale band. Earlier redundant blur override was not a proven fix (existing important rules already disable it). Added a scoped opaque graphite backing and isolation on Screen 3 copy to prevent bright media compositing through that surface, preserving text, spacing, assets and continuous contour overlay. Visual confirmation remains pending because browser capture is unavailable; do not claim root cause or full parity established. TypeScript/build rerun; no deployment.
## Authenticated pathway testing scope extension - 16 December 2026
Status updated 16 December: owner manual layout and curriculum interaction checks across all five pages, plus representative keyboard/accordion checks, are recorded in the manual-testing evidence below. The original checklist remains the required comprehensive scope; unchecked items retain outstanding detailed verification and are not claims that no owner checks occurred. Full authentication verification, detailed motion/reduced motion, authenticated Lighthouse and locked-page SEO remain PENDING. No implementation, live-provider or release authorization is implied.

Applies to all five authenticated curriculum views:
1. Complete DevOps, Multi-Cloud & AI Engineering Masterclass: /?pathway=masterclass
2. Azure DevOps & Cloud Engineering: /?pathway=azure-cloud-devops
3. AWS DevOps & Cloud Engineering: /?pathway=aws-cloud-devops
4. Forward Deployed Engineering & Applied AI: /?pathway=forward-deployed-ai
5. Career & Interview Development: /?pathway=career-development

### Step 9 - remaining responsive, accessibility and performance testing
- [ ] PENDING: test every pathway at desktop, tablet and mobile widths; text contrast/wrapping, spacing, sticky-header clearance, clipping, overflow and natural scrolling.
- [ ] PENDING: reconcile each page's curriculum, projects and availability wording against its approved sources; test accordions, stage controls, links, back/forward navigation and return to homepage.
- [ ] PENDING: verify direct entry and refresh behaviour, including the existing owner-requested refresh-to-home policy; do not silently change that policy.
- [ ] PENDING: keyboard/focus order, visible focus, accordion semantics, screen-reader checks, touch interaction and reduced-motion behaviour; inspect reveals and animations for layout shifts and readability.
- [ ] PENDING: representative authenticated desktop/mobile Lighthouse audits on the production build, covering the long Masterclass and a structurally different pathway, expanding coverage where templates differ or regressions appear. Retain the authenticated state during audits; record exact route, viewport, browser/tool version, session method, scores and LCP/CLS/TBT/FCP/Speed Index. No login bypass or credentials in reports. Functional/responsive coverage still includes all five pages.

### Steps 7 and 12 - authentication, authorization and exposure
- [ ] PENDING: direct URL and unauthenticated access for all five valid slugs, invalid slug/query handling, attempted client-side authentication bypass and access during auth initialization.
- [ ] PENDING: permitted Google and mobile OTP sessions, logout, session expiry/token changes, reload and browser back/forward behaviour; verify locked content is not retained visibly after access is lost.
- [ ] PENDING: assess curriculum exposure in client bundles, source maps, static assets, network responses and pre-rendered/hidden DOM. Distinguish a UI login gate from enforceable content authorization; do not certify confidentiality from a hidden view alone.
- [ ] PENDING: Step 12 final regression/release verification repeats these access controls and confirms no regression in the completed enquiry limiter/receipt protections. Preserve Google-only enquiries and phone-user guidance to use Google.

### Step 10 - locked curriculum SEO/indexing
- [ ] PENDING: inspect each locked route's title/meta/canonical, robots directives and any sitemap entries; assess query-route duplication, unauthenticated crawler responses, rendered content and search-result leakage.
- [ ] PENDING: determine the intended indexing policy for locked curriculum and verify it against actual response/rendering behaviour. robots.txt or noindex must not be treated as access control. Hosting-dependent headers and live indexing checks remain unverified until available.

Preserve both Google and mobile OTP pathway login restrictions. Do not remove gates, expose locked content for Lighthouse/SEO testing, modify Firebase, or change application code under this scope addition. Report executed evidence separately from pending work and tooling/provider limitations.
## Owner manual testing and Step 9 handover - 16 December 2026
Evidence is owner-performed and owner-reported, not independently rerun by the agent. No additional tests were executed for this documentation update.

### Step 9B - manual responsive testing completed; improvements pending
Homepage and Discover/About tested at 360 x 800, 390 x 844, 768 x 1024, 1366 x 768 and 1920 x 1080. All five authenticated curriculum pages (Masterclass, Azure, AWS, FDE/Applied AI and Career) were tested at laptop, mobile and tablet sizes; exact per-pathway dimensions were not supplied. Owner reported satisfactory layouts and curriculum interactions. Google login and curriculum access worked during the owner's session; this is limited session evidence and full authentication verification remains pending.

Carry these two improvements into Step 9F for separately approved implementation and regression testing:
1. Mobile homepage: place the learning robot video above the Explore Learning Paths CTA, followed by the hands-joining video and Digital Solutions content. Preserve desktop layout.
2. At 1920 x 1080, investigate inconsistent section heights, spacing, scaling and viewport alignment after the first three homepage sections. Actual clipping is not confirmed. Do not blindly force every section to full viewport height.

### Step 9C - basic manual checks completed; remaining verification pending
Owner confirmed basic keyboard navigation, visible focus, homepage keyboard interactions, representative curriculum accordion interactions and Discover skip-to-content functionality. Preserve the intentional skip-to-content accessibility feature.
Pending: heading hierarchy, ARIA compatibility, contrast, screen-reader testing, reduced-motion accessibility and comprehensive dialog/focus verification. These basic checks do not establish complete accessibility coverage.

### Step 9D - public-page manual checks completed; remaining detail pending
Owner reported satisfactory forward/reverse scrolling, animations and interactions on homepage and Discover in mobile/desktop layouts. No flickering, freezing, unwanted white backgrounds or disappearing content was reported during these checks. Do not mark the historical white-background issue permanently resolved without regression verification; its earlier root cause was not independently established.
Pending: detailed curriculum motion checks, reduced-motion verification and performance profiling.

### Current handover and preserved requirements
9A completed with provisional 17 December owner scores; 9B manual responsive checks completed within their scope; 9C basic checks and 9D public-page checks completed within recorded limits. 9F mobile order work is partially complete; no desktop spacing change was justified. Remaining 9F regressions and 9G final local verification are pending.
All Lighthouse scores, metrics, limitations and earlier build/media measurements above remain preserved. All five authenticated curriculum testing requirements remain in scope; do not mark the overall curriculum suite complete. Steps 7/12 Google/mobile OTP restrictions, direct URL/bypass/logout/session expiry/client exposure checks and Step 10 locked-page SEO/indexing remain pending. Preserve Google-only enquiries. Outstanding Step 7 security and Step 8 legal, commercial, ownership, employment, privacy and asset-permission launch blockers remain unchanged.
Only phases.md and memory.md updated. No application, asset, dependency or configuration changes; no additional testing, commit, push, merge or deployment. Stop; await Step 9E approval.

## Step 9E.2 - bounded image-loading pass - 17 December 2026
Owner approved image-loading changes only following the read-only Step 9E.1 assessment. EngineeringJourney.tsx: three below-hero rope/knot/robot images now use native lazy loading, async decoding and actual intrinsic PNG dimensions (1774x887, 724x2172, 1320x1192). Their existing fixed CSS containers, transparency, drag handlers and video warm-up are unchanged. Native lazy loading requests images near the viewport; timing is browser-dependent and rope readiness still requires browser regression.
Hero.tsx: both potentially visible hero-card images explicitly remain eager, retaining async decoding, dimensions and current sources. No matching smaller card variants were found; no assets generated or replaced. BrandJourney.tsx: About hero remains eager/high-priority with its 991x793 dimensions and gains existing 640w/991w sources; sizes follows the 650px mobile breakpoint (100vw mobile, conservative 75vw otherwise). CSS/object-fit/aspect treatment unchanged; high-DPR clients may still select 991w.
Verification: npm run lint (tsc --noEmit) and npm run build passed. Attribute-only source regression passed for all three components after normalizing line endings; text, video markup and interaction handlers are unchanged. Both responsive sources exist. Production build retains the existing >500 kB main-chunk warning (507.31 kB); route splitting is outside scope. No browser screenshot, actual responsive source-selection/network timing, touch/keyboard rope exercise, CLS measurement or Lighthouse rerun performed. No performance-score or transfer improvement claimed.
Remaining: verify mobile/tablet/desktop visuals, rope image readiness and pull transition in browser; measure LCP/waterfall and About long tasks before further optimisations. Asset permissions remain unresolved; no compression/new variants/deletion, video changes, dependencies, routing, Firebase or backend changes. Preserve all five authenticated curriculum testing requirements, Step 7/8 blockers, 9F improvements and 9G verification. No commit, push, merge or deployment. Stop for owner approval before further fixes.

## Step 9E.3 - bounded route JavaScript splitting - 17 December 2026
Owner confirmation: Step 9E.2 visual and rope interaction checks passed. Network and Lighthouse verification remain pending; this is owner evidence, not independently repeated browser testing.
Implemented React.lazy/Suspense entry boundaries in main.tsx for homepage App and dedicated AboutPage. Extracted the unchanged About route body from shared BrandJourney.tsx into AboutPage.tsx so homepage story no longer includes that route implementation. App defers authenticated curriculum markup/interactions to PathwayContent.tsx (all five pathways); no curriculum names/content or authentication policy changed. usePathwayNavigation retains its gate, login continuation, history and refresh policy; startTransition retains current content during in-page chunk loading. Deferred pathway DOM applies existing anchor/header clearance before paint and registers existing one-time reveals after mount. RouteBoundary provides connection/reload recovery for failed route downloads; non-empty viewport-sized initial loading fallback is accessible. Browser-level no-flicker/CLS verification remains pending.
CSS preservation: route-styles.ts eagerly retains the original emitted stylesheet sequence, including Lenis. Compared against an isolated temporary pre-split source build: final compiled CSS is byte-identical (index-Dw3QZ3bv.css, 420,909 bytes). No CSS file content, video, playback control, image/asset, Firebase, dependency or configuration changes. Temporary baseline did not overwrite working source.
Bundle comparison (decimal kB; excludes CSS/media and optional Firebase/search chunks): prior actual production entry 507.31 kB / Vite gzip 159.11 kB. Final entry 262.16 / 82.76; deferred App own chunk 83.07 / 26.43, AboutPage own 13.05 / 4.18, PathwayContent own 59.17 / 18.60. Shared Header 39.24 / 13.77 and motion 55.08 / 19.47 also contribute. Manifest static-dependency totals including entry: homepage 439,573 bytes raw / 141,216 summed Node-gzip bytes; About 314,666 / 99,908; curriculum boundary plus entry/shared dependencies 499,249 / 160,098 (does not include homepage chunk already cached during in-page navigation). Isolated pre-split baseline: 507,164 raw / 157,671 Node-gzip. Vite gzip and Node-gzip differ; these are build metrics, not actual transferred bytes, measured startup latency or Lighthouse improvements. Whole application download can grow slightly from chunk/recovery overhead; this pass reduces unnecessary initial route code rather than total curriculum payload. No >500 kB chunk warning in final build.
Verification: npm run lint (tsc --noEmit), npm run build -- --manifest passed. Targeted source assertions passed for all five valid/four invalid route queries, unchanged auth gate/login continuation and reload reset, unchanged About body (line endings normalized), identical full curriculum JSX/handlers and byte-identical compiled CSS. A first source equality assertion detected line endings only; normalized comparison passed. Auth implementation remains unchanged: Google/mobile OTP curriculum access and Google-only enquiries preserved. Code splitting is not content security; existing client-side exposure assessment remains pending.
Limitations/next: real browser cold/warm route loading, failed-download recovery, direct authenticated entry, logout/session expiry, Google/mobile OTP, browser back/forward, anchor focus/scroll, responsive visuals, CLS, reveal/video continuity and network/Lighthouse regression remain pending. Preserve all Step 9 authenticated curriculum requirements, 9F layout improvements, 9G verification and Step 7/8 launch blockers. Further optimisation requires owner approval. No commit, push, merge or deployment.

## Step 9E.5 - targeted CSS performance assessment - read-only, 17 December 2026
Current production CSS asset measured from existing `dist`: 425,126 bytes raw and 78,400 bytes gzip output estimate. The 9E.3 isolated pre-split comparison was 420,909 raw bytes, about 1% smaller; no before/after gzip baseline is recorded. `dist/index.html` references one normal stylesheet link, so CSS is render-blocking. Vite has no custom CSS build override. `route-styles.ts` eagerly imports global and component styles in source order; 9E.3 verified the emitted CSS was byte-identical across its JS route split.

Stylesheet candidates by ownership include the shared global/theme/refinement cascade, homepage learning/business/FAQ/story styles, About story/growth-deck styles, and authenticated pathway/study-plan styles. BrandJourney styles are shared between the homepage story and /about. CSS selectors overlap across themes, routes, state and media breakpoints. Duplicate import declarations in the source are not confirmed duplicate emitted rules; the bundle already contains a single stylesheet. No individual rule was proven genuinely redundant in this targeted read-only review.

The 16 December Lighthouse record estimates potential unused CSS of 53-55 KiB on homepage and 69-70 KiB on About. These are route/state coverage estimates, not approved deletion candidates. Decision: retain eager CSS and exact ordering until route-specific CSS coverage is gathered across all five pathways, both themes, responsive breakpoints, dialogs, focus/hover, animation and reduced-motion states. Do not defer the whole stylesheet or purge based on Lighthouse unused-CSS output alone.

Low-risk measurable follow-up: confirm production-host Content-Encoding and transfer size for the hash-named CSS; compare repeat Lighthouse FCP/LCP/CLS/TBT and network transfer with a coverage-captured route-specific prototype only after approval. Verify CSS ordering, screenshots and no visual flash/shade regression across homepage, About and all pathway states before considering a split. No CSS or application files were changed; no new tests or Lighthouse runs performed.

## Step 9E.6 - targeted animation and rendering assessment - read-only, 17 December 2026
Evidence: owner Lighthouse baseline from 16 December reports About mobile TBT 490 ms and LCP 5.4 s (desktop TBT 140 ms, LCP 1.1 s). Those measurements predate the 17 December 9E.3 route split. Owner separately confirms basic route-splitting browser checks passed; these checks were not independently repeated. No raw Lighthouse JSON, Chrome Performance trace, exact preview build/browser metadata, forced-reflow call stack or four-element non-composited selector list is present in the workspace. Therefore the exact Lighthouse attribution and current post-split About main-thread cost are unverified; this assessment did not run a profiler or Lighthouse.

Source-inspected candidates and classification:
- Confirmed pattern, not confirmed bottleneck: `EngineeringJourney.tsx` manual Screen 5 activation reads section/list/row geometry and writes CSS variables in the same activation path. Per-row measurement after style writes could force synchronous style/layout; it is user-triggered, not a continuous scroll loop. A trace is required to establish cost.
- Confirmed broad observer, impact unmeasured: `EngineeringJourney.tsx` keeps a `MutationObserver` on `document.body` subtree to rediscover `learning-path-cord-slot`. The slot is present in the rendered LearningPathSection; subsequent DOM child-list mutations still call `getElementById`. Its callback avoids state updates when the node is unchanged. Measure callback count before considering disconnect-on-found; preserve remount recovery.
- Confirmed event-driven geometry reads, not per-scroll-frame loops: `SmoothScroll.tsx` reads layout on explicit anchor clicks/font-ready landing; `BusinessSolutions.tsx` reads card/viewport geometry after a selected-card change; `Layout.tsx` uses `ResizeObserver` for viewport/hero size; `backgroundPlayback.ts` reads video rectangles when playback coordination is notified, including scroll start/settle transitions and visibility changes. Forced reflow from these reads is not established.
- Scroll/render candidate: `Header.tsx` has a passive scroll listener that calls `setScrolled` each event, but its state is a boolean threshold and normally changes only when crossing 40 px; React should bail for identical values. `ScrollActivity.tsx` uses a passive listener, timer and document class, dispatching its custom event only when the moving state toggles. No repeated render bottleneck is confirmed.
- About-specific path: `AboutPage.tsx` observes five chapters and updates active chapter state when an entry intersects; `Reveal` uses one-time IntersectionObservers and class changes. `GrowthStoryDeck` rerenders and runs its entrance transition on user selection, not every scroll frame. The old 490 ms TBT cannot be assigned to these paths without the trace.
- Non-composited candidates, not an attribution of Lighthouse's four elements: `EvolveIcon.css` animates SVG `stroke-dashoffset` in active BrandLogo instances; `PathwayContent.tsx` uses stroke-dashoffset for the user-started masterclass loop. Stroke changes can require paint. `BrandRibbon` is not imported by the active source graph. About story/reveal entrances primarily use opacity/transform. Do not claim these are the four reported nodes without the report selectors.
- Media/compositing: homepage video layers use static CSS masks, gradients and some filters; static gradient/mask layers and video frame compositing may increase raster/GPU work on mobile, but no paint trace attributes a bottleneck. About uses an eager, high-priority workspace image and no background-video component. Preserve the two intentional continuous robot videos, manual rope-triggered playback, masks/gradients, scroll transition, responsive layouts and reduced-motion behavior.

Measurable low-risk recommendations, pending approval:
1. Capture a current production-preview Chrome Performance trace for About mobile cold/warm load and scroll; identify exact forced-layout call stacks, long tasks, paint/composite events and the four animation selectors. Re-run the same Lighthouse profile after 9E.3 and compare TBT/LCP to the pre-split baseline.
2. Count the cord-slot MutationObserver callbacks during About/home interactions and test disconnecting once the stable slot is found only if callbacks are frequent; verify route remount and rope activation still work.
3. If a trace attributes forced layout to Screen 5 activation, batch all geometry reads before CSS-variable writes and compare the pull-to-reveal frame/transition while preserving video start timing.
4. Use browser paint flashing/layer borders on mobile for the video masks, SVG stroke animations and blur/filter layers. Change only an element proven to cause repeated paint or dropped frames, then verify both themes, reduced motion, continuous playback and reverse-scroll white-shade behavior.

The historical white-background/reverse-scroll issue remains unproven as fixed; Step 9D owner checks did not include a trace-based root-cause verification. Do not alter masks, gradients, playback or animation solely from source inspection. No application files, assets or dependencies changed and no profiler/test was run. Preserve Step 7/8 blockers and all five authenticated curriculum requirements. Step 9E.4 video compression/replacement remains deferred pending asset-permission clearance; await owner approval before any performance implementation.

## Signed-in profile refinement - 17 December 2026
Owner requested a richer signed-in account view and Google profile image. Added AccountProfile.tsx with My profile / Account settings views, provider-supplied name/email or phone, learning-program shortcut, existing contact/enquiry flow and existing sign-out. Google settings links to Google's own account management in a new tab; no pretend local profile editor, saved preferences or new backend. AccountAvatar uses Firebase photoURL (Google provider fallback), fixed dimensions, HTTPS-only source, no-referrer and initials/icon fallback on absent/failed photos. Header AccountButton now shows My profile and the same avatar. Scoped additions to ConversationAccess.css; login/enquiry branches retain their existing policies and handlers.
Verification: TypeScript and production build passed. Mocked server-render checks passed for Google photo markup, shortcuts, phone OTP guidance/icon fallback and rejection of non-HTTPS photo URLs. No live login, account changes, enquiry writes or new Firebase settings. Actual provider-photo loading, blocked-photo browser fallback, responsive/keyboard dialog exercise and logout regression remain pending browser checks. Existing Google/mobile OTP pathway restrictions, Google-only enquiries and Step 7B protections unchanged. Existing route splitting and previous work preserved. Files: src/auth/AccountProfile.tsx, ConversationAccess.tsx, ConversationAccess.css; phases.md and memory.md synchronized. No dependencies, commit, push or deployment. Performance/browser verification and launch blockers remain open.

### Google profile-photo follow-up - 17 December 2026
Owner reports photo not showing. AccountAvatar now prioritizes Google provider photo, then Firebase user photo and cached ID-token picture; failed image URLs advance to another current-user source before initials. HTTPS-only sources, fixed dimensions and no-referrer preserved. No forced token refresh, Google API scopes, profile/database writes or email-based photo lookup. TypeScript/build and five source-resolution cases passed. Browser tool failed initialization (missing kernel asset path); actual Google photo loading/root cause remains unverified. Refresh preview to load rebuilt bundle; live regression still pending. No commit/deployment.

### Google photo changed after sign-in - 17 December 2026
Owner confirmed the former purple E was the actual Google avatar, then changed the Google photo. Added a Google-only Refresh Google profile action in the existing account view, reusing the existing guarded Google popup sign-in and session subscription. Guidance asks for the same Google account. This obtains provider profile data through a fresh sign-in instead of relying solely on the cached Firebase session; no Google API scope, profile write, auth policy or design/theme changes. Existing absent/failed-photo fallback remains.
Verification: TypeScript and production build passed; targeted source assertions verified Google-only rendering and existing login callback wiring. Actual new-photo propagation, popup completion and browser image cache behaviour remain owner/browser checks; Google may not yet supply the updated image. Updated AccountProfile.tsx and ConversationAccess.tsx only, plus these master notes. No dependencies, database writes, commit, push or deployment.

### Account refresh prompt removed - 17 December 2026
Owner confirms the updated Google photo appeared after logout/login. Removed the temporary Refresh Google profile block and unused callback prop from AccountProfile.tsx/ConversationAccess.tsx at owner request. Provider photo rendering, account settings, sign-out and auth/enquiry policies remain unchanged. TypeScript and production build passed. Photo success is owner-reported; no additional live authentication performed. No commit, push or deployment.

### Account navigation shortcuts - 17 December 2026
Added direct signed-in account links to the flagship projects and Digital Solutions sections alongside the existing learning-program and contact actions. Profile information remains limited to name/email or phone and sign-in provider; no DOB, gender, occupation or location is collected or persisted because there is no approved purpose, profile schema, retention/deletion policy or consent flow. Existing sign-in, enquiry and logout behavior unchanged. `npm run lint` and `npm run build` passed; authenticated browser interaction was not exercised. No dependencies, rules, database writes, commit, push or deployment.

### Browser-only profile details - 17 December 2026
Owner approved local-browser-only editing for name, date of birth and gender. AccountProfile now saves optional details in localStorage under a versioned key scoped to Firebase UID, shows provider email/phone read-only, states that data stays on this device and is not sent/synced, and provides clear saved details. Gender options are Female, Male and Prefer not to say. No Firestore collection/rules, network write or dependency added. `npm run lint` and `npm run build` passed. A browser-mocked user flow verified edit/save/display, same-UID remount loading and clear; the localStorage item was removed afterward. The form fit a 390px viewport without horizontal overflow. No live auth or Firebase service was used. Shared-device risk is disclosed; browser storage is not encrypted or cross-device synced. Legal/privacy review and production clearance remain pending.

### Profile editor controls simplified - 17 December 2026
Replaced the visible “Edit details” and “Clear saved personal details” actions with one pencil icon beside the Profile details heading. Edit mode now exposes one Save details button; clearing all optional fields and saving removes the UID-scoped localStorage record. Mock-user browser verification passed: one pencil in view mode, no separate edit/clear labels, one save action in edit mode, blank-save removal; no horizontal overflow at 390px. `npm run lint` and `npm run build` passed. No Firebase, rules or network changes. Local-only storage disclosure remains; do not treat as legal/privacy clearance.

Profile heading wrap follow-up - 17 December 2026: corrected CSS specificity where the generic `.account-profile-details>div` grid overrode the heading flex row. Browser check at 390px confirms “Profile details” is one line with the pencil beside it; no wider layout or design change.

## Google-only authentication implementation - 17 December 2026
Decision: owner approved retaining the Firebase Spark plan and removing phone OTP authentication from the website to avoid SMS expenses. This supersedes earlier dual Google/phone pathway access in Steps 7C/8C while preserving historical records below. Phone number collection remains a retained requirement for the upcoming enquiry form update (current enquiry schema and `firestore.rules` remain untouched and verified-Google-only).

Implementation:
- Removed `src/auth/PhoneSignIn.tsx` (phone sign-in UI, OTP inputs, and phone-specific `RecaptchaVerifier` / `signInWithPhoneNumber` calls) and `.phone-signin` styles from `src/auth/ConversationAccess.css`.
- Updated `src/auth/ConversationAccess.tsx` so `AccountProvider` validates `canSendEnquiry(next)` before setting `user`, rejecting phone-only, linked-phone, and unverified sessions (`user` stays `null`, pathway/profile/enquiry access blocked), clearing only the local browser Firebase session (`signOut`) without deleting Firebase Auth accounts or `localStorage` user data, and failing closed on token-lookup errors.
- Updated `src/auth/ConversationAccess.tsx` and `src/auth/AccountProfile.tsx` copy/UI to Google-only flow, removing obsolete phone-OTP text while preserving Google sign-in, logout, account settings, avatar handling, UID-scoped local profile storage, curriculum gates, and Step 7B enquiry protections.
- Updated `tests/auth-access.mjs` and `tests/auth-emulator.mjs` to enforce Google-only assertions (absence of phone/OTP/reCAPTCHA UI, blocking/local sign-out of legacy phone-only and linked-phone sessions without deleting stored user data, fail-closed token errors, and emulator rejection of legacy phone tokens).

Deferred Firebase Console action:
- Firebase Console -> Authentication -> Sign-in method -> disable the **Phone** provider manually without deleting existing phone-only user accounts or user data (no cloud configuration changes were made in this phase).

Verification - 17 December 2026:
- `npm run lint` (`tsc --noEmit`): passed.
- `npm run build` (`vite build`): passed in 3.00s (entry `dist/assets/index-Beya6irq.js` 268.47 kB; no >500 kB chunk warning).
- `node tests/security-headers.mjs`: passed all 6 local HTTP checks (dev/preview `/`, `/about`, `/fonts/inter-latin.woff2`).
- `node --check tests/auth-access.mjs` and `node --check tests/auth-emulator.mjs`: syntax passed.
- Isolated `authPolicy.ts` runtime check (4 cases: verified Google, phone-only, linked phone, mismatched email) and production app-chunk check (10 app JS chunks free of `RecaptchaVerifier`, `signInWithPhoneNumber`, `PhoneSignIn`, and phone-OTP strings) passed.
- Unexecuted in this shell: `tests/auth-access.mjs` (`jsdom` and `ENQUIRY_TEST_TOOLS` absent), `tests/auth-emulator.mjs` and `tests/enquiry-security.mjs` (loopback Auth/Firestore emulators and isolated tools absent), and real-browser Google popup / live Firebase session tests. No packages installed, no accounts deleted, no cloud changes, commit, push or deployment.

## Owner auth confirmation & Firestore profile persistence - 17 December 2026
Owner confirmation: Google login, profile access, curriculum access and logout checks passed locally on 17 December 2026.

Implementation:
- `firestore.rules`: added `userProfiles/{uid}` rules allowing `get`, `create`, and `update` only when `googleAccount() && request.auth.uid == uid`, denying `list` and `delete`, enforcing exact 7-key schema (`uid`, `name`, `dateOfBirth`, `gender`, `occupation`, `location`, `updatedAt == request.time`), 100-char limits on text fields, `YYYY-MM-DD` (or empty) `dateOfBirth`, and gender enum `['', 'female', 'male', 'prefer-not-to-say']`. Preserved existing `conversations`, `enquiryReceipts`, and `enquiryLimits` rules untouched.
- `src/auth/profilePersistence.ts`: added Firestore Lite UID-scoped profile loading/saving, input trimming/validation (rejects future or invalid calendar dates and >100-char text), per-UID in-memory session cache to avoid repeat reads, dirty-check write skipping when unchanged (conserving Spark quotas), safe read-only fallback to legacy `localStorage` (`evolve-through-ai:profile:v1:${uid}`) when no cloud record exists (never overwriting existing cloud data, clearing stale legacy `localStorage` once cloud data loads or saves), and `clearProfileCache()`.
- `src/auth/firebaseClient.ts` & `src/auth/ConversationAccess.tsx`: added `loadProfile`, `saveProfile`, and `clearProfileSessionCache`, re-verifying `currentUser.uid === user.uid` and `canSendEnquiry(currentUser)`, clearing cache on logout/auth loss/UID change to prevent cross-account leakage, and passing `active={dialogOpen}` so opening the homepage or pathways performs zero profile reads.
- `src/auth/AccountProfile.tsx`: added optional `occupation` and `location` (City / location) alongside `name` (Full name), `dateOfBirth`, and `gender`; preserved existing layout/editing design; added accurate loading, saving, success, no-change, and failure states; disables edit while loading or unreadable to prevent cloud overwrites; updated privacy notice to reflect cross-device Firebase Firestore storage.
- Tests added/updated: `tests/profile-security.mjs` (emulator rules & persistence regressions), `tests/auth-access.mjs` (JSDOM profile quota/cache/save/error/isolation cases), and `tests/auth-emulator.mjs` (Google profile persistence & legacy phone rejection).

Privacy & coordinated deployment requirements:
- Privacy: optional profile details are stored in `userProfiles/{uid}` in Firestore and disclosed in the UI; Step 8C Privacy Policy, Terms, data retention, and account/profile deletion procedures remain pending before commercial launch.
- Coordinated deployment: `firestore.rules` (both Step 7B enquiry rules and `userProfiles/{uid}` rules) must be deployed alongside the updated client under separate owner authorization before live profile persistence and enquiries work in production.

Verification - 17 December 2026:
- `npm.cmd run lint` (`tsc --noEmit`): passed.
- `npm.cmd run build` (`vite build`): passed in `2.19s` (`dist/assets/index-qQMY_PN7.js` `273.53 kB`; zero Vite warnings).
- `node tests/security-headers.mjs`: passed all 6 local HTTP checks (dev/preview `/`, `/about`, `/fonts/inter-latin.woff2`).
- `node --check` passed on `tests/auth-access.mjs`, `tests/auth-emulator.mjs`, `tests/profile-security.mjs`, and `tests/enquiry-security.mjs`.
- Isolated mocked-Firestore unit run of `src/auth/profilePersistence.ts` passed (legacy fallback without write, cache reuse, cloud save + legacy cleanup, unchanged-save skip, cloud-over-localStorage precedence, cross-account isolation, and future-date/length validation).
- Outstanding verification (unexecuted in this shell due to missing local `jsdom` / emulator / `ENQUIRY_TEST_TOOLS` tooling and deferred cloud deployment): `tests/profile-security.mjs`, `tests/enquiry-security.mjs`, `tests/auth-emulator.mjs`, `tests/auth-access.mjs`, and live deployed-rules cross-browser/device persistence tests. No dependencies, billing changes, cloud rules deployment, commit or push.

## Reusable conditional enquiry form & rules update - 17 December 2026
Implementation:
- `src/auth/EnquiryForm.tsx` & `src/auth/ConversationAccess.tsx` & `src/auth/ConversationAccess.css`: built one responsive reusable enquiry form across all entry points (Header, Footer, Pathway outline, Digital Solutions, FAQ, About, Account Profile) with source attribution (`Header`, `Footer`, `Digital Solutions: ...`, `FAQ`, `About Header`, `About Story`, `Account profile`, `Pathway: ...`).
- Common fields: Full name, Email address (any valid provider), user-provided Phone number with country code (not OTP-verified), City/location (optional), Preferred contact method (`Email | Phone | WhatsApp`), Interested in (`Learning Programmes | Digital Solutions | Both`).
- Conditional sections: Learning Programmes (5 existing programme titles + `Need Guidance`, status, Technical/Non-Technical background, experience years, optional role/skills, career goal, timeline, optional notes) and Digital Solutions (5 existing services + `Need Consultation`, company name, business stage, years in business, industry, Online/Offline/Both, existing website/app + optional URL, challenges, optional budget, timeline, optional notes); displays both sections when `Both` is selected.
- Visitor UX & prefill: visitors can view and fill the form before authentication; drafts persist in React state and `sessionStorage` across Google sign-in; authenticated profile details (`name`, `contactEmail`, `location`, `roleAndSkills`) prefill empty untouched fields without overwriting user input.
- Contact integration & honest states: added clickable `mailto:evolvethroughai@gmail.com` links in `EnquiryForm.tsx`, post-submit confirmation, `SiteActions.tsx` (footer), `SiteFAQ.tsx`, `AboutPage.tsx`, and `AccountProfile.tsx` without inventing a business phone number; confirmation explicitly notes no automated confirmation email is sent.
- `src/auth/enquirySubmission.ts` & `firestore.rules`: updated `conversations/{id}` schema (`enquiry-v2` SHA-256 hash) with strict field lengths, allowed enums, conditional `learning`/`digital` map validation, `accountEmail == request.auth.token.email`, `status: 'new'`, `category`, `selectedPrograms`, `selectedServices`, `source`, and `createdAt == request.time` for owner-side Firebase Console lead categorisation without adding a custom CRM/admin dashboard; preserved existing `enquiryReceipts`, `enquiryLimits` 60s cooldown, and `userProfiles` rules.
- Updated `tests/enquiry-security.mjs`, `tests/auth-access.mjs`, and `tests/auth-emulator.mjs` for the new common + conditional schema, pre-auth draft preservation, and profile prefill checks.

Verification - 17 December 2026:
- `npm.cmd run lint` (`tsc --noEmit`): passed.
- `npm.cmd run build` (`vite build`): passed in `2.06s` (`dist/assets/index-B0pyWRNi.js` `305.65 kB`; zero Vite warnings).
- `node tests/security-headers.mjs`: passed all 6 local HTTP checks.
- `node --check` on `tests/auth-access.mjs`, `tests/auth-emulator.mjs`, `tests/enquiry-security.mjs`, `tests/profile-security.mjs` and isolated `enquirySubmission.ts` validation/payload checks (`Learning`, `Digital`, `Both`, URL/phone/programme errors) passed.
- Unexecuted in this shell: `tests/enquiry-security.mjs`, `tests/profile-security.mjs`, `tests/auth-emulator.mjs`, `tests/auth-access.mjs` (`jsdom` / emulator tooling unavailable locally), and real-browser/live deployed-rules tests. Coordinated `firestore.rules` + client release remains required before live testing. No new dependencies, cloud changes, commit or push.

### Header general enquiry and field alignment - 17 December 2026
Owner reported header Enquire incorrectly selected Cloud/DevOps curriculum and inconsistent field boxes. App.tsx and AboutPage.tsx header callbacks now open General enquiry with no learning/business preset. enquirySubmission.ts allows an empty draft category only; existing submission validation still requires one of the three approved categories. Programme/business-specific defaults are preserved. EnquiryForm.tsx groups visible label text; scoped ConversationAccess.css gives equal two-column label tracks, 46px inputs/selects, full-width textareas and single-column mobile fields. Existing form content, Google submission guard, rate-limit/receipt logic and profile changes preserved.
Verification: TypeScript and production build passed; enquiry-security test syntax check passed. Isolated default-state assertions cover neutral enquiry and contextual programme/business defaults. No live submission, browser layout screenshots or emulator security rerun; visual desktop/mobile regression remains pending. No Firebase/rule/dependency changes, commit, push or deployment in this pass.