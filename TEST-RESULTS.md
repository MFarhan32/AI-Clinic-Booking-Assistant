# Verification record

Tested locally with Node 24.24, a real disposable PostgreSQL instance and a Next.js production server. The fixed challenge date was 15 December 2026. The API suite used local language rules.

- Clean ZIP extraction, cached npm ci and TypeScript check passed on Linux. This environment could not download native Prisma engines. For these checks the engine path variables were overridden to skip those downloads. Runtime uses the Prisma JavaScript engine and pg adapter. The project ships standard npm commands and no machine-specific paths.
- Production build, database initialization twice, seed preservation and explicit reset passed.
- Browser checks with Chromium at 1366×850, 390×844 and 360×780 passed. Tested tap-to-fill, sign-in, loading, Roman Urdu review, confirm, mobile appointments, reception filter, duplicate request, choosing an alternate slot and reset.
- Simulated Google HTTP success and failure passed with the real AI SDK, server tool and PostgreSQL. A live Gemini key, remote database, Windows host and deployed Heroku app still need independent checks. See SETUP.md.

## HTTP test run

The nine reported tests include the parent suite and eight subtests.

```text
▶ Demo clinic acceptance checks (resets local data)
  ✔ demo logins, cookie, roles and exact seed (1648.014126ms)
  ✔ English, no, Roman Urdu, Yes, refresh and confirmation (785.537556ms)
  ✔ old slot free, double-booking, alternatives and cancel button (2160.874431ms)
  ✔ cancellation with explicit consent and reuse (876.473574ms)
  ✔ closed, off day, click option, past, hours and privacy (3058.37492ms)
  ✔ follow-up day, time, option and second doctor (1135.326797ms)
  ✔ concurrent confirmations leave exactly one booking (207.968041ms)
  ✔ reset invalidates pending proposals, clears chats and logout ends browser session (332.281384ms)
✔ Demo clinic acceptance checks (resets local data) (10219.609716ms)
ℹ tests 9
ℹ suites 0
ℹ pass 9
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 10621.063762
```
