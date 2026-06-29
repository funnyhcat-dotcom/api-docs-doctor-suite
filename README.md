# api-docs-doctor-suite

A zero-dependency CLI suite that audits API and SaaS documentation quality from one command.

Instead of installing dozens of tiny linters, use one tool that auto-detects the document type and scores docs for launch, migration, webhooks, billing, refunds, privacy, and operations readiness.

## Quick start

```bash
npx api-docs-doctor-suite docs/api.md docs/webhooks.md --min-score 85
# shorter alias after install
npx api-docs-doctor-suite docs/refund-policy.md --type refund --markdown
```

## What it checks

| Type | Focus |
|---|---|
| `launch` | quick start, auth, endpoints, examples, errors, pagination/rate limits, SDKs, support |
| `migration` | affected scope, concrete dates, before/after examples, migration steps, impact, support, tracking |
| `webhook` | event catalog, HMAC signatures, retry, idempotency, ordering, replay/DLQ, payload examples, logs |
| `billing` | plans, entitlements, proration, invoices, tax/currency, refunds/disputes, API examples, audit |
| `refund` | eligibility, non-refundable cases, refund method/timing, credits/tax, approvals/SLA, API/audit |
| `privacy` | data categories, retention/deletion, subprocessors, regions/transfers, security, DSAR/export requests |
| `ops` | incident/runbook scope, severity, SLA/SLO/RTO/RPO, steps, rollback, comms, monitoring, owners |

## Examples

```bash
api-docs-doctor-suite docs/api.md --type launch
api-docs-doctor-suite docs/migration.md --type migration --json
api-docs-doctor-suite docs/*.md --min-score 85 --markdown > docs-quality-report.md
```

## CI

```yaml
- run: npx api-docs-doctor-suite docs/api.md docs/webhooks.md --min-score 85
```

## Why this is useful

Most API docs fail for predictable reasons: no realistic examples, unclear auth, missing error handling, vague deprecation timelines, unsafe webhook retry docs, incomplete billing/refund rules, or weak privacy disclosures. This suite gives teams a fast, copy-pasteable readiness gate.

## License

MIT
