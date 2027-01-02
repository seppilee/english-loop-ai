# English Loop AI

Mobile-first English study MVP for a 300-day vocabulary project.

## Features

- Name-based local demo profiles, today vocabulary, TTS audio, student writing, Groq-powered server-side correction (when configured), three study examples
- Fill-in-from-Korean memorization quiz, preview writing, independent reading and memorization checks, per-day reward ledger, KakaoTalk-friendly text copy
- Mobile self-study and local cinema practice via `/cinema.html` and a private Cinema01.json file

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

**This is an MVP/demo, not a finished child-account service.** Progress is stored in the current browser's `localStorage`, not a database, and does not sync across devices. This is not suitable for storing a legally binding allowance balance or authenticating children. The parent screen uses a PIN stored on the current device; do not enter private student data until real authentication, parental consent, server-side ledger, and a database are implemented.

The curriculum currently contains five demo ranked words, starting on Dec 2, 2026. The remaining 295 ranked items need to be reviewed and uploaded; this version repeats the fifth demo lesson afterward, so should not be used as a 300-day production curriculum yet.

Sample words and examples use bundled US English MP3s generated with the [Kokoro-82M model](https://huggingface.co/hexgrad/Kokoro-82M), voice `af_heart`. Place the word and three example clips in `public/audio/en-us/v1/<word>/` as `word.mp3`, `1.mp3`, `2.mp3`, and `3.mp3` when adding a lesson. Course words have pre-generated MP3s using the same Kokoro voice. The word index and packed MP3 files are under `assets/course-audio` and are served as individual clips by `/api/pronunciation`. Update the word audio index when adding new vocabulary. 

Vocabulary lessons 02 to 11 (`/vocabulary/project` and so on) are generated from `scripts/vocabulary/words/*.mjs`. After editing one, run `npm run vocabulary`. If its spoken sentences changed, also regenerate the MP3s in `public/audio/vocabulary/v1` with `scripts/vocabulary/audio.py` (instructions are at the top of that file).

The `/two-sounds` page (same spelling, two pronunciations) reads `lib/two-sounds.json`. If its sentences change, regenerate `public/audio/two-sounds/v1` with `scripts/two-sounds/audio.py`.

Automated KakaoTalk messaging is **not** implemented; users can copy the generated message.

## Reward rules

- Learner confirms reading three sentences aloud: 500 KRW once per student/day.
- Learner confirms memorization after three correct answers: 1,500 KRW once per student/day.
- Write a sentence of at least five English words including the target word and receive correction: 500 KRW once per student/day.
- The first opening of each distinct hint costs 100 KRW per student/day. Historical payouts remain included in balance calculations.
- Demo profiles start at 0 KRW.

## Architecture upgrade backlog

1. Parent auth + student accounts, verifiable guardian signoff.
2. PostgreSQL tables: users, students, lessons, submissions, memorization_results, reward_ledger, payouts; unique(student, date, mission).
3. Full 300-word reviewed curriculum, admin management.
4. Speech recognition for pronunciation/reading verification, accessibility review.
5. Secure KakaoShare SDK (or official message APIs with approved permissions).
6. Rate limits, content moderation, test suite, account deletion/export, consent/privacy policy.

## Verification and delivery

- `npm test`: deterministic unit tests for study, review, vocabulary, audio and rewards.
- `npm run build`: runs the unit tests before the Next.js production build and the browser tests afterward; any failure stops the build/deployment.
- `npm run test:e2e` (on macOS first run `npx playwright install chromium`): mobile Chromium tests against the locally built site. Uses synthetic, intercepted correction and sync responses; makes no external AI calls and writes no production data.
- GitHub Actions runs build + browser tests on pull requests and main pushes. Open a PR and wait for **English Loop quality / test** to pass before merging to main. Vercel then automatically builds and deploys, again running both test suites in its build. Linux CI and Vercel use the locked bundled headless browser, without a separate browser download.
- For local Chromium already installed, use `E2E_CHROMIUM_PATH=/path/to/chromium npm run test:e2e`.

## English Ladder
- The learning-first home organizes 11 original noun/verb stress lessons, 50 new words across five topic sections, and 10 original cinema-style conversational expressions.
- New lessons use six sentence steps (the cinema expressions use three conversational turns), with Korean scaffolding, offline-generated MP3s, playback speed, selectable repetitions, recall reveal, and local-only self-checks.
- Existing writing missions and reward/history behavior remain below the ladder. Guardian entry and cloud sync remain deferred; the private cinema JSON loader remains available.
- To regenerate the new clips: `node --import tsx scripts/ladder/clips.mjs | python scripts/ladder/audio.py MODEL_DIR`. Kokoro af_heart (US English), static MP3s, no playback API.
