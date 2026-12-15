# ShifaCare Family Clinic · Islamabad

A fictional appointment desk for the AI Clinic Booking Assistant challenge.


| Submission field | Complete before publishing |
|---|---|
| Team ID and name | Chill CodeX |

| University | Comsats Lahore |

| Members | Muhammad Farhan |

| Live URL | https://shifacare-c06ddb2a6e20.herokuapp.com/ |

| Video | https://drive.google.com/file/d/1eS9h0uePg7Tog37S43Poz8iwo67GS7Ch/view?usp=drive_link |

| GitHub | https://github.com/MFarhan32/AI-Clinic-Booking-Assistant |

## Running locally

Use Node 24, npm and a **dedicated empty PostgreSQL database**. Full Windows and Heroku instructions are in [SETUP.md](SETUP.md).

1. Copy .env.example to .env. Supply DATABASE_URL and a fresh JWT_SECRET of at least 32 characters. Keep CLINIC_TODAY at 2026-12-15 for judging. Set GOOGLE_GENERATIVE_AI_API_KEY for Gemini and GEMINI_MODEL for its model ID. An empty key enables local rules.
2. Run `npm ci`, `npm run db:init`, then `npm run dev`. Open http://localhost:3000.
3. Stop dev before `npm run build` and `npm start`. Test from a second terminal using `npm test`. Tests reset the database connected to the local server. Use a disposable database.
4. Deploy using the supplied Procfile. Its release command applies SQL once and seeds only an uninitialized clinic. Reception reset or `npm run db:reset` clears all visits, conversations and history.

## Demo access

All eight accounts use **Demo123!**. Tap the patient or reception chips to fill credentials. Doctors use manual sign-in.

| Email | Role |
|---|---|
| bilal@shifacare.example | Bilal Hassan |
| usama@shifacare.example | Usama Tariq |
| rabia@shifacare.example | Rabia Anwar, child appointment |
| hira@shifacare.example | Hira Siddiqui, initially empty |
| reception@shifacare.example | Reception, all visits, filters, history, reset |
| nadia@shifacare.example | Dr. Nadia Rehman, general physician |
| kashif@shifacare.example | Dr. Kashif Mir, dentist |
| amna@shifacare.example | Dr. Amna Farooq, paediatrician |

## Implementation

- Next.js App Router with TypeScript, Tailwind, a customized shadcn/ui Button, Lucide and locally bundled Inter. Responsive patient, reception and doctor views. Reception refreshes every five seconds.
- The API signs HTTP-only JWT cookies with jose. The authenticated subject determines every read and write. The server stores the active proposal and a conversation revision. A patient can only accept the latest proposal in their own account.
- Vercel AI SDK and Google provider use a read-only tool. The assistant can interpret English and Roman Urdu. Local rules handle key phrases, emergency and privacy prompts, and provide a fallback. Only the explicit Confirm button submits a write. A typed yes repeats the review step.
- PostgreSQL via Prisma and the pg adapter. A partial unique index on doctor and start applies only to BOOKED visits. The transaction updates the visit, audit record and chat together. A concurrent loser gets fresh alternatives. Cancelled records keep their original time. SQL migrations use the small transactional runner in prisma/init.mjs. Use db:init, **avoid prisma db push** which can miss the partial index.
- The demo clock is fixed at 09:00 Asia/Karachi. Visit times are sortable clinic-local YYYY-MM-DDTHH:mm strings. History stores actual server timestamps. Changing the date and resetting aligns seeds to the upcoming Wednesday and Thursday.

## Limits

Fictional demonstration only. All demo passwords are public. Anyone with the reception login can reset the entire demo. Do not use real health or personal information. With Gemini configured, requests and limited scheduling context go to Google. No clinical advice, real patient authentication, notifications or external calendars. The assistant retains 50 recent exchanges per patient. Local rules cover common phrasing and can miss nuanced requests. Review each proposal. Suggestions search 31 days and requests are limited to two years. Tabs sharing a browser profile share one login. Use separate profiles for simultaneous accounts.
