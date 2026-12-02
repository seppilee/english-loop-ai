# English Loop AI — Codex instructions

- This is a mobile-first Korean English tutoring MVP (Next.js App Router + TypeScript).
- Do not claim an exercise, reading, memorization, or reward completed unless it is recorded. Each mission can award at most once per student/day.
- Demo profiles begin at zero. When importing an opening balance, count any awards included in it only once.
- The "today writing" mission earns no points. Reading = 500; all-three-sentence memorization = 1,500; tomorrow preview writing = 500.
- The sample vocabulary list is NOT the complete 300-word ranked list. Label it as an MVP sample until the canonical curriculum is supplied.
- Never put OPENAI_API_KEY or student private information in a client bundle. Real production use requires parental auth and a shared database; localStorage alone is not a production identity or ledger.
- Avoid automatically collecting student PII. Parents must confirm any public launch with minors.
- Keep UI accessible and mobile-first. Provide Korean copy and clear error states.
- Test with `npm run build` before deploying; preserve existing copy/flows unless requested.
