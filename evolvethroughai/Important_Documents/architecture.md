# Architecture

Updated: 4 December 2026 (IST). Implementation master; source inspected, live services not newly tested.
Application: D:/evolvethroughai/digital_product_launch/WEBSITE/evolvethroughai.
Git root: parent WEBSITE. Keep unrelated Nestd projects separate.

## Actual stack
React 19, TypeScript, Vite 8, Tailwind CSS 4, Motion, Lenis, Lucide, Firebase SDK, clsx and tailwind-merge. This is not Next.js. No framework migration is authorized.
package.json still includes starter dependencies such as @google/genai, Express and dotenv; their presence does not establish an active server, AI endpoint or email backend.
Scripts: npm run dev serves port 3000; npm run build invokes Vite; npm run preview serves a build; npm run lint is tsc --noEmit, not ESLint. No dedicated test script is declared. The clean script is destructive and must not be used for routine validation.

## Composition and routing
src/main.tsx wraps the app in AccountProvider with ScrollActivity and SmoothScroll. It selects AboutPage for /about; otherwise App renders the homepage or a pathway.
usePathwayNavigation.ts uses query slugs: masterclass, azure-cloud-devops, aws-cloud-devops, forward-deployed-ai, career-development. Navigation uses history and anchor handling, not Next.js routes.
Pathway entry requires an authenticated user in the client UI and resumes the pending action after login. This is not server-side protection of bundled curriculum.
Reload intentionally removes the pathway query and hash and returns the homepage view to the top; /about remains /about. This owner-requested behavior conflicts with conventional persistent deep-link/SEO expectations and must be reconsidered only with approval.
Invalid query slugs currently return -1 and can index missing program data for a signed-in user; the audit identifies a pending fix.

## UI and data ownership
App.tsx composes cinematic hero/learning/business introductions, audience/rope selector, pathway list, business showcase, story, FAQ and footer.
websiteContent.ts supplies programs, flagship modules/projects, capstone and progression. PathwayPages.tsx and PathwayStudyPlan.tsx hold specialized pathway copy/study units. brandStory.ts supplies About chapters, growth areas and gated community samples.
BrandJourney provides the homepage story and /about experience. Header is shared.
Multiple imported CSS refinement/theme files determine the final cascade. Historical single-file token descriptions do not describe every active override.

## Scroll and media
SmoothScroll.tsx uses native wheel/touch behavior (smoothWheel:false, syncTouch:false) with controlled Lenis anchor/pull transitions. Header measurement contributes to anchor offsets. No mandatory snap is intended.
Shared contours are a cached texture rather than the old live canvas. Original assets remain under public; provenance is in public/images/SOURCES.md and public/videos/SOURCES.md.
The first two robots retain owner-requested continuous active-tab playback; other media uses visibility/manual activation and reduced-motion/data-saving handling. Screen 5 is manual ink reveal after rope activation. Source implementation is not proof that every timing/flicker report is resolved.

## Identity and enquiry flow
Visitor -> Google popup or phone OTP/reCAPTCHA -> Firebase Auth state -> pending pathway or account action.
Enquiry -> shared dialog -> consent and bounded fields -> Firestore Lite setDoc -> acknowledgement -> success UI.
Phone sign-in can unlock pathways, but enquiries require verified Google identity. This mismatch is explicitly surfaced in the UI and remains a product decision.
firebaseClient.ts reads public VITE_FIREBASE_* web-app settings. Do not put service-account credentials or private keys in browser variables. Dynamic SDK imports exist, but AccountProvider initialization starts on mount, not solely on user intent.
The application does not initialize Analytics merely because a measurement ID was supplied earlier; analytics approval/configuration remains separate.

## Firestore contract and security
Collection: conversations. Required fields: uid, email, name, organization, kind, topic, message, experience, budget, consent, status, createdAt.
Rules require authenticated verified Google provider, matching UID/email, exact field set, name 1-100, organization <=150, kind learning/business, topic 1-200, message 1-3000, experience <=100, budget null or integer 10000-100000, consent true, status new and createdAt equal to request.time.
Client read/update/delete is denied. Timestamp uses serverTimestamp. Enquiry ID is stable within the dialog; acknowledgement-loss retry behavior needs testing against create-only rules.
Source rules do not prove deployed rules. No confirmed server-enforced submission throttling or App Check enforcement was established.
Administrative review is historically described as Firebase console/IAM. No verified email notification service, production admin inbox or response SLA is established.

## Deployment and discovery
Vite emits static assets. firebase.json currently references Firestore rules only; it is not a complete hosting deployment configuration.
Hosting must support /about fallback, assets and agreed query/anchor behavior. Domain, HTTPS, caching/security headers and production smoke tests remain unverified.
index.html has static title/learning-oriented metadata and relative social image. Canonical URLs, route-specific metadata, sitemap/crawler behavior and production social preview verification remain pending.
Do not infer hosting from firebaseapp.com authentication domains.

## Evidence and risks
[Original audit](audits/EVOLVE-PRODUCTION-AUDIT-2026-12-03.md) records dependency findings, asset footprint and verification limits. The reported sizes are deployment/source output measurements, not initial transfer or Core Web Vitals.
Owner previously reported Google login and enquiry success; neither was freshly reproduced by the audit or consolidation.
