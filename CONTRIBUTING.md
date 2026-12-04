# Contributing

Thanks for helping make this study aid more accurate.

## Report a wrong or unclear question

Open an issue and include:

- the question id (each question in the "Alle Fragen mit Lösungen" list of a topic page has an anchor, for example `/lernen/signs/#sgn-03`),
- what you think is wrong,
- the passage in the [California Driver's Handbook](https://www.dmv.ca.gov/portal/handbook/california-driver-handbook/) or on dmv.ca.gov that supports the fix.

Only facts that appear in the current handbook or on dmv.ca.gov are accepted.

## Change the code or the question bank

```bash
pnpm install
pnpm build      # runs scripts/verify-bank.mjs first
pnpm check
pnpm test:e2e
```

Question files live in `src/data/questions/<topic>.json`. Every question needs exactly three options, one correct
answer, a German explanation and a `ref` with the exact handbook section name. No em dash or en dash characters,
the validator rejects them.
