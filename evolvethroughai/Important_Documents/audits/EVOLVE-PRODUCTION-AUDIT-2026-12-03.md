# Evolve Through AI — production readiness audit
Date: 3 December 2026 (IST)
Repository: D:/evolvethroughai/digital_product_launch/WEBSITE
Application: evolvethroughai; branch development; commit 0e2b63d.
Mode: audit only. No source/document changes, dependency installation, Git mutation, deployment, real sign-in, SMS, or enquiry submission.

## A. Executive conclusion
Not ready for public launch approval. The local production preview renders the homepage and About page across seven requested viewport sizes without observed horizontal overflow, broken image elements, or JavaScript exceptions. That is a useful rendering baseline, not end-to-end certification.

The main outstanding items are authenticated enquiry validation, deployed Firestore rule verification, privacy/commercial information, asset publication rights, dependency remediation/triage, production routing/SEO, and performance/accessibility validation. Preserve the approved design while resolving these.

## B. Documentation matrix
The six exact requested files (project requirement document.md, architecture.md, rules.md, phases.md, design.md, memory.md) were not found under those names in the website project. Existing equivalents were reviewed:

| Requested reference | Existing evidence | Gap |
|---|---|---|
| Requirements | Important_Documents source handover, BUSINESS_VISION.md, BUSINESS_PLAN.md, PROGRAMS_AND_CURRICULUM.md | Detailed delivery/lab/commercial approval remains incomplete |
| Architecture | CURRENT_WEBSITE_HANDOVER.md, source/configuration | No single current architecture reference; actual app is React/Vite, not Next.js |
| Rules | Root and Important_Documents AGENTS.md, DECISIONS_AND_OPEN_ITEMS.md | Historical design gates need reconciliation with latest owner approval |
| Phases | WEBSITE_ROADMAP.md | Long historical implementation snapshots overlap |
| Design | DESIGN_REQUIREMENTS.md, REDESIGN.md, screen review documents, .21st/design.json | .21st snapshot describes older navigation/theme/composition |
| Memory | PROJECT_HISTORY.md, developer_notes.md | Old paths and historical behavior can be mistaken for current facts |
| README | Root and Important_Documents README | Starter material and older update dates require consolidation |

Do not create duplicate sources of truth without deciding the canonical mapping. Not every historical artifact or attachment has been independently revalidated. Prior QA is historical evidence, not a fresh pass.

## C. Feature matrix
| Feature | Current implementation | Audit status |
|---|---|---|
| Homepage, robots, imagery, two business tracks | Existing React components/local media | Public rendering checked |
| About | Dedicated /about client entry and story content | Public rendering checked; hosting fallback unverified |
| Five pathways | Query routes and authenticated client gate | Source reviewed; signed-in browser journeys untested |
| Flagship | 18 modules, 14 project concepts, lifecycle, capstone, progression | Source evidence; detailed lab/delivery approval outstanding |
| Azure/AWS | Separate outlines, practice scenarios | AWS source explicitly says practical material is in development |
| Forward Deployed Engineering | Programming, apps, integration, AI/RAG/agents, production stages | Owner-derived outline; delivery readiness unverified |
| Career | Two named platform/AIOps projects, resume/portfolio, five mock interview formats | Source evidence; delivery operations unverified |
| Google/phone login | Firebase popup and phone OTP UI | Local dialog checked; live providers not tested |
| Enquiries | Authenticated Firestore create | Code/rules reviewed; live end-to-end test not performed |
| Reviews | No approved production reviews; six development samples | Production homepage correctly hides sample names |
| Legal, SEO, public hosting | Incomplete/unverified | Launch work remains |

## D. Findings and actions
### P1 — Prove the live enquiry and data-protection path before launch
Evidence: src/auth/firebaseClient.ts (saveConversation), src/auth/ConversationAccess.tsx:21–22; firestore.rules; firebase.json.
Source rules restrict creates to verified Google users, matching UID/email, exact fields, bounded strings, consent, new status and server time; all client reads/updates/deletes are denied. This is a good restrictive baseline. It does not prove those rules are deployed or that the actual form can save successfully.
Impact: customers may sign in successfully but fail to send; private data handling remains unverified.
Fix: test with approved test accounts/data, confirm deployed rules, verify unauthenticated/cross-user/invalid writes fail and valid submissions succeed. Confirm an owner can retrieve and respond through an agreed operational process. No email notification or administrative inbox UI was established by this audit.
Effort: 0.5–1 day; dependency: project access and explicit test-data authorization.
Acceptance: recorded positive/negative tests, real error state and owner response workflow.

### P1 — Privacy and commercial launch information is missing
Evidence: enquiry consent text in ConversationAccess.tsx:22; no privacy/terms/cancellation route discovered in src/public; open items in canonical docs.
Impact: users provide identity/contact/message information without a complete published handling policy; fees, schedule, lab-cost responsibilities and cancellation arrangements remain unconfirmed.
Fix: approve accurate business/contact and data-handling content, link it beside consent, and obtain appropriate legal review for actual operations.
Effort: 1–3 days plus owner/legal input.
Acceptance: approved accessible policies and commercial information matching the delivered offer. This audit does not determine legal compliance.

### P1 — Dependency advisories require remediation and reachability assessment
Evidence: successful npm audit retry reports 3 affected packages: esbuild (low), ws (high), websocket-driver (critical). npm ls: esbuild 0.28.0 through Vite/tsx and direct dev dependency; ws 8.22.0 through @google/genai; websocket-driver 0.7.5 through Firebase database/faye-websocket.
Impact: advisories are real package findings, but package severity alone does not prove exploitable static-site browser behavior. The esbuild advisory concerns the Windows development server; other entries concern WebSocket processing and require actual reachability assessment.
Fix: review advisories and supported dependency upgrades; remove unused starter dependencies only after approval; rerun build/auth/regressions and npm audit. Do not blindly run audit fix.
Effort: 0.5–1 day; dependency: upgrade approval.
Acceptance: no unresolved exploitable high/critical issues; documented justification for any nonreachable residual finding.

### P1 — Media publication rights remain unverified
Evidence: public/images/SOURCES.md and public/videos/SOURCES.md explicitly state owner supply and publication rights/provenance not independently verified. Some derivatives are AI-enhanced rather than recovered HD detail.
Impact: production publication cannot be cleared solely because files exist locally.
Fix: record original source/license or permission for each active asset and derivative.
Effort: owner-dependent; acceptance: traceable publication permission for active media.

### P2 — Enquiry abuse controls are incomplete
Evidence: firestore.rules allows any qualifying Google account to create unlimited new conversation documents; no application rate-limit/App Check enforcement established.
Impact: authenticated spam and quota consumption remain possible despite schema validation.
Fix: choose proportionate abuse controls, monitor quotas, assess App Check and server-enforced throttling where needed. Client-only cooldown is insufficient as enforcement.
Effort: 1–2 days; dependencies: architecture and privacy decisions.
Acceptance: bounded repeated submission behavior and monitoring/alert ownership, tested safely.

### P2 — Phone login and enquiry eligibility differ
Evidence: usePathwayNavigation.ts:50 permits a signed-in user; ConversationAccess.tsx:22 requests verified Google for enquiries; firestore.rules requires google.com provider.
Impact: phone users can browse pathways but must switch accounts to contact the business. The UI explains this, but it is a conversion and product-consistency issue rather than a login defect.
Fix: explicitly approve the policy or implement an agreed verified contact alternative with matching rules. Do not silently weaken rules.
Effort: 0.5–2 days; acceptance: consistent provider-specific UX and positive/negative tests.

### P2 — Ambiguous acknowledgement/retry behavior
Evidence: ConversationAccess.tsx:16,21 reuses pendingId; firebaseClient uses setDoc; rules permit create but deny update/read.
Impact: if a create commits but acknowledgement is lost, retrying the same ID may be rejected as an update. Users cannot distinguish a saved enquiry from failure.
Fix: design an idempotent acknowledgement/recovery strategy compatible with privacy restrictions.
Effort: 0.5–1 day; acceptance: simulated lost acknowledgement produces an accurate, recoverable result without duplicates.

### P2 — Invalid pathway values are not validated
Evidence: usePathwayNavigation.ts:5–7 returns findIndex (-1) for unknown slugs; line 50 returns it for signed-in users; PathwayPages.tsx:58,62 indexes program data directly.
Impact: an invalid query can reach undefined pathway data. This is a source-proven unsafe path; authenticated runtime reproduction was not performed.
Fix: normalize unknown values to null or a safe not-found state.
Effort: under 1 hour; acceptance: unknown/missing/valid slugs, back/forward and refresh all behave deliberately.

### P2 — Visible encoding corruption
Evidence: src/components/VisualExperience.tsx:14 and the 390px production screenshot show the eyebrow apostrophe as corrupted characters.
Impact: visible brand-quality defect despite successful TypeScript compilation.
Fix: repair actual UTF-8 content, then scan rendered text and sources. PowerShell display alone is not sufficient proof; this item was also observed in a browser screenshot.
Effort: 1–2 hours; acceptance: no corrupted text on homepage, pathways and About.

### P2 — Performance needs measured media and stylesheet work
Evidence: public contains 150 files totaling 293,783,067 bytes (~280 MiB); emitted main JS is 505,334 bytes and CSS 420,734 bytes before transfer compression. main.tsx imports many accumulated theme/refinement layers. Owner-requested first two videos continue outside their view.
Impact: deployment footprint is large; repeated video decoding and CSS complexity are plausible sources of weaker-device scrolling cost. Public file total is NOT initial download size and does not prove all media loads at once.
Fix: profile real scrolling/network/decoder work, inventory active assets, agree retention/deployment exclusions, consolidate only approved redundant CSS and reconsider continuous playback budgets if measurements warrant it.
Effort: 1–3 days; acceptance: documented throttled/mobile performance budget and representative-device measurements, with approved video behavior preserved.

### P2 — Production routing and discovery are not ready
Evidence: index.html:9–17 static learning-only metadata/relative OG image; no canonical, sitemap or robots file found; main.tsx selects /about client-side and removes pathway query/hash on reload; firebase.json contains rules configuration only.
Impact: refresh/deep-link/metadata behavior depends on host fallback. Pathways share homepage metadata and intentionally reset on reload; business discovery and previews are incomplete.
Fix: choose canonical production URL and hosting fallback; approve crawlable route/metadata strategy and refresh behavior before launch.
Effort: 1–2 days; acceptance: direct /about and pathway navigation work on production; canonical/social previews/sitemap are verified.

### P2 — Accessibility and full interaction coverage are not certified
Evidence: reduced-motion hooks, labelled controls and native dialog exist. Escape closes the tested login dialog. No current axe/screen-reader/contrast audit or authenticated keyboard journey was completed.
Impact: absence of layout errors is not accessibility compliance. Browser innerText includes measurement phrases that are aria-hidden, so that output is NOT evidence of a screen-reader duplicate-headline defect.
Fix: run scoped automated scans plus manual keyboard, focus-return, accordion, touch/drag alternatives and screen-reader checks, including animated background contrast.
Effort: 1–2 days; acceptance: recorded checks with material issues fixed.

### P3 — Verification/tooling and documentation drift
Evidence: package.json:6–11 calls tsc --noEmit 'lint'; no dedicated lint/test script. .21st/design.json is an older snapshot; six requested canonical filenames are absent. Production hides unverified reviews by design (CommunityVoices.tsx:11–15; brandStory.ts:20–32).
Fix: document actual architecture and verification commands; introduce meaningful regression checks after approval. Keep sample reviews distinct from approved feedback; do not manufacture testimonials or impact counters.
Effort: 0.5–2 days; acceptance: reproducible commands and a concise current handover.

## E. Validation evidence and limits
- TypeScript: npm run lint passed; this command is NOT a separate ESLint check.
- Production output generated into TEMP/evolve-production-audit-dist; served with Vite preview on 127.0.0.1:3002. No project dist overwrite for this audit.
- npm audit retry succeeded and exited nonzero due to the three affected packages above; initial restricted attempt failed registry access.
- npm ls traced affected packages; no upgrades applied.
- Browser Chromium: homepage and /about at 1920×1080, 1440×900, 1366×768, 1024×768, 768×1024, 390×844 and 360×800. Reduced-motion rendering: zero observed page exceptions, zero horizontal overflow, zero broken completed img elements in these 14 states. Lazy assets outside the viewport and all interactive states are not covered by this statement.
- Public production homepage did not show Rahul Sharma/sample reviews.
- Login dialog showed Google and phone choices; Escape dismissed it. No real account/SMS action performed.
- Learning card anchor was exercised; target section top measured ~16px with header bottom 57px. Section top alone does not establish heading cropping because internal padding must also be measured. Detailed anchor-fit verification remains outstanding.
- Sections intentionally grow beyond one viewport, especially mobile (solutions ~1,943px at 360px width). This is not by itself clipping. Forcing one-screen height would risk unreadable content.
- Authenticated pathway runtime, all carousel/rope/FAQ states, normal-motion sustained scrolling, all light/dark combinations, browser engines, screen readers, live Firestore rules, notification delivery and production hosting were NOT fully tested.
- 21st and Lighthouse CLIs unavailable on PATH; no new tools installed. No current axe/Lighthouse or formal WCAG/Core Web Vitals claim.
- Git working tree checked clean after audit commands.

## F. Readiness scores
A numeric production score would be misleading before the missing tests. Scoring method for the next gate: predeclare acceptance checks per category; score passed applicable checks / total applicable checks ×100; mark unexecuted checks unknown, never passed. The following categories remain N/V (not fully validated): UI/UX, responsiveness, functionality, architecture, code quality, security, database/backend, authentication, performance, accessibility, SEO, business content, legal readiness and deployment readiness. The rendering and TypeScript passes above are individual results, not blanket category scores.

## G. Prioritized roadmap
Mandatory before launch:
1. Confirm live rule deployment, approved test accounts and valid/invalid enquiry behavior; define owner response workflow.
2. Approve privacy/contact/commercial details and active asset rights.
3. Triage/remediate dependency advisories and establish proportionate abuse protections.
4. Fix invalid slug handling, retry recovery and visible encoding defects.
5. Validate authenticated five-pathway content, anchors, rope synchronization, keyboard/touch and accessibility.
6. Profile scrolling/media on representative mobile hardware; optimize measured bottlenecks.
7. Configure hosting fallbacks, production domain/HTTPS and metadata/crawl/social behavior.
8. Obtain explicit publication approval, deploy, then perform production smoke tests and monitoring checks.
Optional later: richer admin inbox, analytics after approval, real permissioned reviews, expanded programs, additional visual redesign. None should delay fixing the operational launch gates.

## H. Proposed documentation changes — not applied
Requirements: record confirmed offerings, availability, contacts, fees/schedules/lab obligations and actual business scope.
Architecture: record React/Vite composition, /about/query routes, Firebase Auth/Firestore schema and hosting responsibilities.
Rules: record provider-specific access, consent, retention, abuse controls and live validation evidence.
Phases: mark owner design-complete decision separately from release approval and unresolved launch gates.
Design: preserve approved visuals; replace outdated .21st/navigation/theme notes with current state and device evidence.
Memory: record D: path/branch/commit, exact checks, remaining known issues and approved follow-up work.

## I. Recommended next action
Approve a bounded launch-blocker implementation pass covering enquiry verification, privacy/operating details, dependency triage, invalid-route/encoding fixes and targeted regression coverage. Preserve the completed design. No fixes were applied in this audit. This is a source/runtime audit with explicitly incomplete release-test coverage, not a security certification or permission to publish.
