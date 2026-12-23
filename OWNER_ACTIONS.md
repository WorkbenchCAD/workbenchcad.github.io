# Consolidated weekly owner review

Nonurgent decisions are recorded here for one weekly review. Report possible financial costs, imminent data exposure or destructive-operation blockers immediately. Agents must not change account settings, request expanded access or self-approve any deployment.

| ID | Decision or dependency | When needed |
|---|---|---|
| OA-1 | Review the consolidated `maintenance/validation-review` patch based on main `936eeac`. Existing repository access is read-only; apply the patch on a review branch using already-authorized access and review the resulting PR and quality checks. Foundation PR and Node.js 24 PR #2 are merged. | Next owner review |
| OA-2 | Provide access to appropriate existing, no-additional-cost CAD software or approve manual validation collaboration. | Before promoting content as CAD-verified |
| OA-3 | Decide whether a verified free first-party search/host reporting integration is useful. New integrations require explicit approval and the same strict cost/privacy controls. | Optional after accuracy checks |
| OA-4 | Approve a small organic pilot channel after engineering and accessibility milestones. Automated posts or outreach are prohibited; the owner handles publishing. | Before outreach |
| OA-5 | Configure a ruleset for `main` requiring reviewed PRs and passing quality checks, blocking force pushes and branch deletion, and restricting bypass. Public `github-pages` environment has a required-reviewer rule as of 23 December; owner should confirm reviewer identity, branch scope and main rules without expanding agent access. Review each release and manually invoke deployment from the verified main revision. | Before next production deployment |
| OA-6 | Confirm a hard, enforceable zero-paid-credit boundary for unattended Codex runs. The existing weekly schedule is paused until that boundary is verified. Resume only under the protected $0 condition. | Before resuming weekly automation |
| OA-7 | Verify free-only standard GitHub runners, zero additional spending controls wherever supported, no paid add-ons or trials, and free public secret scanning/push protection. Actual billing and private security configuration were not inspected; owner alone handles any changes. | Weekly owner review |
| OA-8 | Use a workspace-isolated, non-admin Workbench-only execution environment with no credentials or unrelated-files access. Keep agent services scoped to this repository and ordinary development permissions. | Before expanding unattended development |
| OA-9 | Node.js 24 migration PR #2 merged and main quality passed. Confirm deployment-job runtime annotations only during a separately authorized production release. | At next owner-approved release |

Merging a PR or passing CI is not approval to deploy. Every production deployment, new external integration and potentially destructive operation requires specific owner approval. No separate external outreach messages, accounts, subscriptions or paid resources are authorized.
