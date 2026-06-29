# Demo

```bash
api-docs-doctor-suite examples/api-launch.md --min-score 85
api-docs-doctor-suite examples/billing-refund.md --type refund --markdown
api-docs-doctor-suite examples/bad.md --min-score 85 --expect-fail
api-docs-doctor-suite examples/api-launch.md examples/billing-refund.md --json
```
