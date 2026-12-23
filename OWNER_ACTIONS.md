# Consolidated weekly owner review

Nonurgent decisions are recorded here for one weekly review. Report possible financial costs, imminent data exposure or destructive-operation blockers immediately. Agents must not change account settings, request expanded access or self-approve any deployment.

| ID | Decision or dependency | When needed |
|---|---|---|
| OA-1 | Review the uploaded [maintenance branch](https://github.com/WorkbenchCAD/workbenchcad.github.io/tree/maintenance/project-foundation). The owner’s existing authenticated browser resolved upload access; the remote pending changes matched the tested local tree. Separate pull-request review and production approval remain pending. | Highest priority |
| OA-2 | Provide access to appropriate existing, no-additional-cost CAD software or approve manual validation collaboration. | Before promoting content as CAD-verified |
| OA-3 | Decide whether a verified free first-party search/host reporting integration is useful. New integrations require explicit approval and the same strict cost/privacy controls. | Optional after accuracy checks |
| OA-4 | Approve a small organic pilot channel after engineering and accessibility milestones. Automated posts or outreach are prohibited; the owner handles publishing. | Before outreach |
| OA-5 | Configure a ruleset for `main` requiring reviewed PRs and passing quality checks, blocking force pushes and branch deletion, and restricting bypass. Configure the existing `github-pages` environment with the owner as a required reviewer and main-only deployment. Review each release and manually invoke deployment from the verified main revision. | Before next production deployment |
| OA-6 | Confirm a hard, enforceable zero-paid-credit boundary for unattended Codex runs. The existing weekly schedule is paused until that boundary is verified. Resume only under the protected $0 condition. | Before resuming weekly automation |
| OA-7 | Verify free-only standard GitHub runners, zero additional spending controls wherever supported, no paid add-ons or trials, and free public secret scanning/push protection. Actual billing and private security configuration were not inspected; owner alone handles any changes. | Weekly owner review |
| OA-8 | Use a workspace-isolated, non-admin Workbench-only execution environment with no credentials or unrelated-files access. Keep agent services scoped to this repository and ordinary development permissions. | Before expanding unattended development |
| OA-9 | Review the Node.js 24 GitHub Actions migration PR and its quality check before merging. Confirm deployment-job runtime annotations only during a separately authorized production release. | Before merging the runtime migration and subsequent production deployment |

Merging a PR or passing CI is not approval to deploy. Every production deployment, new external integration and potentially destructive operation requires specific owner approval. No separate external outreach messages, accounts, subscriptions or paid resources are authorized.
