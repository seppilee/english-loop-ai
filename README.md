# English Loop AI

Mobile-first English study MVP for a 300-day vocabulary project.

## Features

- Name-based local demo profiles, today vocabulary, TTS audio, student writing, Groq-powered server-side correction (when configured), three study examples
- Fill-in-from-Korean memorization quiz, preview writing, guardian confirmation of reading, per-day reward ledger, KakaoTalk-friendly text copy
- Responsive student and parent demonstration views

## Local run

```bash
npm install
cp .env.example .env.local
npm run dev
```

For AI corrections, configure `GROQ_API_KEY` **server-side**. The app uses Groq's `openai/gpt-oss-20b` model within the limits of your Groq plan. No key means the AI correction button returns a clear configuration message; it does not invent a correction.

## Deployment

Framework: Next.js. Import into Vercel or deploy with its API/CLI. Configure `GROQ_API_KEY` in Vercel Project Settings > Environment Variables for secure AI calls.

## Security and product limitations

**This is an MVP/demo, not a finished child-account service.** Progress is stored in the current browser's `localStorage`, not a database, and does not sync across devices. This is not suitable for storing a legally binding allowance balance or authenticating children. The parent overview has no access control; do not enter private student data until real authentication, parental consent, server-side ledger, and a database are implemented.

The curriculum currently contains five demo ranked words, starting on Dec 2, 2026. The remaining 295 ranked items need to be reviewed and uploaded; this version repeats the fifth demo lesson afterward, so should not be used as a 300-day production curriculum yet.

Sample words and examples use bundled US English MP3s generated with the [Kokoro-82M model](https://huggingface.co/hexgrad/Kokoro-82M), voice `af_heart`. Place the word and three example clips in `public/audio/en-us/v1/<word>/` as `word.mp3`, `1.mp3`, `2.mp3`, and `3.mp3` when adding a lesson. Course words have pre-generated MP3s using the same Kokoro voice. The word index and packed MP3 files are under `assets/course-audio` and are served as individual clips by `/api/pronunciation`. Update the word audio index when adding new vocabulary. Automated KakaoTalk messaging is **not** implemented; users can copy the generated message.

## Reward rules

- Read 3 sentences to guardian: 500 KRW (manual guardian-confirmed checkbox)
- Memorize 3 sentences: 1,500 KRW (all answers correct)
- Write tomorrow's vocabulary sentence: 500 KRW
- Today-word writing is not rewarded
- Demo profiles start at 0 KRW.

## Architecture upgrade backlog

1. Parent auth + student accounts, verifiable guardian signoff.
2. PostgreSQL tables: users, students, lessons, submissions, memorization_results, reward_ledger, payouts; unique(student, date, mission).
3. Full 300-word reviewed curriculum, admin management.
4. Speech recognition for pronunciation/reading verification, accessibility review.
5. Secure KakaoShare SDK (or official message APIs with approved permissions).
6. Rate limits, content moderation, test suite, account deletion/export, consent/privacy policy.
