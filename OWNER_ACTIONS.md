# Consolidated weekly owner review

Nonurgent decisions are recorded here for one weekly review. Report possible financial costs, imminent data exposure or destructive-operation blockers immediately. Agents must not change account settings, request expanded access or self-approve any deployment.

| ID | Decision or dependency | When needed |
|---|---|---|
| OA-1 | PR #3 merged. Before release, inspect one integrated answer-entry, CSWA diagnostic, and learning-experience review branch. Local required tests passed on verified main. Browser executable missing: still test keyboard, actual mass/X input, timed exam, all five disclosures, local progress and service-worker update at 320, 390, 768 and 1440 px. | Required before release |
| OA-2 | Verify both elliptical plate states in SOLIDWORKS (99.345 g and 96.698 g) and record centroid/feature rebuild evidence. | Before CAD-verified claims |
| OA-3 | Google Search Console URL-prefix property approved; review verification-marker PR, initiate protected deployment, then verify ownership and submit the existing sitemap. Cloudflare Web Analytics is held; no client analytics scripts added. New integrations retain strict cost/privacy controls. | Before Search Console verification |
| OA-4 | Approve a small organic pilot channel after engineering and accessibility milestones. Automated posts or outreach are prohibited; the owner handles publishing. | Before outreach |
| OA-5 | Configure a ruleset for `main` requiring reviewed PRs and passing quality checks, blocking force pushes and branch deletion, and restricting bypass. Public `github-pages` environment has a required-reviewer rule as of 23 December; owner should confirm reviewer identity, branch scope and main rules without expanding agent access. Review each release and manually invoke deployment from the verified main revision. The 25 December release guard HTTP 403 was traced to its unauthenticated API request; review the read-only authentication fix, then manually dispatch a fresh main run after merging. | Before next production deployment |
| OA-6 | Confirm a hard, enforceable zero-paid-credit boundary for unattended Codex runs. The existing weekly schedule is paused until that boundary is verified. Resume only under the protected $0 condition. | Before resuming weekly automation |
| OA-7 | Verify free-only standard GitHub runners, zero additional spending controls wherever supported, no paid add-ons or trials, and free public secret scanning/push protection. Actual billing and private security configuration were not inspected; owner alone handles any changes. | Weekly owner review |
| OA-8 | Use a workspace-isolated, non-admin Workbench-only execution environment with no credentials or unrelated-files access. Keep agent services scoped to this repository and ordinary development permissions. | Before expanding unattended development |
| OA-9 | Node.js 24 migration PR #2 merged and main quality passed. Confirm deployment-job runtime annotations only during a separately authorized production release. | At next owner-approved release |
| OA-10 | Review the single integrated UX and CSWA PR and hosted quality checks; complete remaining browser checks before owner-initiated release. Preserve v1 backups. | Before next release |

| OA-11 | Review the new advanced lab on narrow/desktop screens; have all nine native SOLIDWORKS states independently modeled and check drawing completeness plus removed sections, reference frame, feature-tree edits and reversible configuration/suppression behavior. Review precise asset allowlist. No outreach or deployment until these gates are reviewed. | Before advanced lab release |

| OA-12 | Verify beginner course routes and next/previous navigation in a browser, actual workflows in the four documented applications (including version-specific command names), task outcomes and independent novice testing. | Before promoting the course as complete |

| OA-13 | Have a learner construct WB-A05 native components from the sheets, verify the six instances, single X translation, limit settings, contact/interference and matched numerical results; review browser interaction and keyboard controls. | Before native assembly or learning-effectiveness claims |

| OA-15 | Review the visual refresh PR, four exact STEP-derived WebP image assets, mobile/desktop navigation, theme and offline shell update. Review the screenshot/layout manually because the local Chromium executable was unavailable. Owner alone may initiate a new release after required checks. | Before visual refresh release |

| OA-16 | Review draft policy and terms with a parent/guardian and qualified privacy/legal reviewer, verify actual collection and retention, including children’s privacy, and confirm whether a separate guardian-managed project contact is appropriate. Review feedback privacy wording and mobile/keyboard behavior before release. No personal contact details or private inbox added. | Before support-page release |

| OA-17 | Review two tabs with synthetic notes, a quiz, reset and a delayed import. Confirm the stale tab prompts for reload and preserves the newer record. Review Settings including reset confirmation and existing cookie preference placement, FAQ keyboard controls, note/bookmark persistence, mistake retry, calculator, and four lesson orbit views on mobile and desktop. Native browser and formal drawing review remain unavailable. Review policy wording with guardian/qualified reviewer. Owner initiates any production release after checks. | Before learning workspace release |

Merging a PR or passing CI is not approval to deploy. Every production deployment, new external integration and potentially destructive operation requires specific owner approval. No separate external outreach messages, accounts, subscriptions or paid resources are authorized.

## Google page-visit measurement — owner review

1. Check Realtime for the ordinary synthetic page view on `/learn/c40/` at 06:10:49 UTC on 28 December 2026. The debug visit to `/learn/c01/` was at 06:06:38 UTC. Both used the title Workbench CAD. Check the existing G-4WFLY7LMW2 stream, internal and developer filters and property time zone. [Google documents DebugView limitations](https://support.google.com/analytics/answer/7201382) when storage is denied. If the window has passed, coordinate one fresh visit. Share only a redacted yes/no outcome and time.
2. Review PR #18 with a qualified privacy reviewer. Preserve the existing property and history. Keep advertising, user data, Google signals and Enhanced Measurement off. No GTM publication is required. If a release is appropriate, review the exact main revision and initiate the protected Pages workflow as owner.
3. After activation, check a clean browser and a returning browser. Close Workbench tabs before reopening for worker activation. Verify v8 script and frame URLs, zero Google traffic before consent or on decline, one matching `g/collect` 2xx after allowing, and a matching Realtime or DebugView event. Withdraw and recheck navigation. Keep acceptance open until all checks pass.

## Additional GTM container — proposed owner-requested change

The requested GTM-5RX4S7VB container is loaded alongside direct G-4WFLY7LMW2 only after opt-in, in the existing opaque frame. Before merging/deploying, review the published GTM container with a qualified privacy reviewer: permit no advertising, user data, custom HTML or additional destinations; do not configure a second page-view tag for G-4WFLY7LMW2. Confirm v9 emits no traffic before consent and exactly one canonical GA4 page view after opt-in, and verify withdrawal. The container configuration and live behavior have not been verified. Do not weaken the frame CSP or sandbox to make GTM work.

## Analytics reporting consent correction — proposed

On December 28 the signed-in GA4 stream G-4WFLY7LMW2 displayed 0% consent and 100% denied consent signals, with user and event reporting impacted. The live v9 diagnostic observed a matching collection resource; the internal traffic filter was only in Testing. Review the proposed v10 change: fresh explicit analytics consent, old declines retained, default deny then analytics-only grant after the opt-in, advertising denied, temporary page identifier, native cookie access still blocked. Confirm the GTM container has no duplicate page view or advertising and obtain qualified privacy review. After owner deployment and normal offline worker activation, renew analytics consent and check one real collection request and the matching ordinary GA4 Realtime page view. Do not claim success until the report confirms it.
