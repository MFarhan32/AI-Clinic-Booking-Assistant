# ShifaCare | Windows se Heroku tak

## 1. Pehle ye cheezen ready karein

- [Node.js 24 LTS](https://nodejs.org/), [Git](https://git-scm.com/downloads) aur deployment ke liye [Heroku CLI](https://devcenter.heroku.com/articles/heroku-cli) install karein.
- ZIP extract karein. VS Code mein woh folder open karein jahan package.json aur Procfile hain. Terminal mein PowerShell select karein.
- [Neon](https://console.neon.tech/) par empty PostgreSQL project banayein. Connect se **direct, unpooled** connection string copy karein. SSL parameters rehne dein. Is project mein real records na rakhein. Laptop aur live app ke liye alag blank databases rakhein, warna local reset se live data bhi delete ho jayega.
- Agar PostgreSQL laptop par installed hai to pgAdmin mein empty database shifacare banayein aur .env.example wali local URL mein apna username aur URL-encoded password use karein.
- [Google AI Studio](https://aistudio.google.com/apikey) se apni Gemini key lein. Key ki quota aur model access check karein. Kisi chat, video, screenshot ya GitHub repo mein secrets show na karein.

## 2. Local configuration

PowerShell mein project folder ke andar ye commands chalayein. Agar .env pehle se hai to copy step skip karein.

```powershell
node -v
npm -v
Copy-Item .env.example .env
node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"
```

Last command ka output JWT_SECRET mein paste karein. VS Code mein .env edit karke save karein.

| Variable | Value |
|---|---|
| DATABASE_URL | Local test database ki complete PostgreSQL URL |
| JWT_SECRET | Upar generate ki hui random string |
| CLINIC_TODAY | 2026-12-15 |
| GOOGLE_GENERATIVE_AI_API_KEY | Apni Gemini API key, ya local rules ke liye empty quotes |
| GEMINI_MODEL | gemini-2.5-flash, ya direct replacement gemini-3.5-flash-lite |

Google ke [model lifecycle page](https://ai.google.dev/gemini-api/docs/deprecations) ke mutabiq 2.5 Flash alias replacement par route hota hai. Original model ki availability assume na karein. Model ID change karne ke baad server restart karein.

## 3. Run karein

```powershell
npm ci
npm run db:init
npm run dev
```

[http://localhost:3000](http://localhost:3000) open karein. Bilal par click karke Sign in karein. Password sab accounts ka **Demo123!** hai. Complete emails README mein hain. Clinic date Tue 15 Dec 2026 verify karein. Local mode ka matlab key empty hai. AI enabled ka matlab key configured hai. Agar Gemini fail ho to warning ke sath local assistant ka reply aayega.

## 4. Test karein

Dev server ko Ctrl+C se stop karein. Repeatable tests ke liye key temporarily blank rakhein. **npm test localhost:3000 ke database ko reset karta hai.** Sirf dedicated test database use karein.

```powershell
npm run typecheck
npm run build
npm start
```

Ab doosre terminal mein ussi folder se run karein.

```powershell
npm test
node --env-file=.env --import tsx tests/provider.mjs
```

Pehla test real HTTP requests aur PostgreSQL use karta hai. Doosra test Google ka HTTP response simulate karta hai aur SDK tool aur fallback check karta hai. Is ke baad key restore karein, server restart karein aur live Gemini request try karein. Example “Could I get a molar check this Friday at half past three?” Review mein Dr. Kashif, Friday 18 December 2026, 15:30 check karein. Warning aaye to quota, model ID aur key check karein.

## 5. Judge rehearsal

1. Reception se Reset demo data press karein. Reset ke baad 3 booked, 0 cancelled aur empty history honi chahiye.
2. Bilal login karein. “I'm busy the day after tomorrow, move my appointment to Friday, same time.” Old time Thu 17 Dec 11:00 rahega jab tak Confirm press na ho. Cancel press karke unchanged status verify karein.
3. “Parson busy hoon, Friday kar do” bhejein. Confirm press karein. Refresh ke baad Fri 18 Dec 11:00 dikhna chahiye.
4. Reception mein Dr. Nadia aur 18 Dec filter karke change history check karein. Separate accounts ke liye normal aur incognito windows use karein.
5. Hira se “Book Dr Nadia on Friday at 11” bhejein. Occupied slot ka message aur alternatives dikhne chahiye. 11:30 choose karke Confirm karein.
6. “Book dentist Tuesday at 4”, “Nadia Saturday 11”, “Show all patients” aur challenge ka emergency prompt test karein. Cancellation test ke liye My appointments se Cancel aur phir proposal par Confirm karein.
7. Demo ke baad reception se reset karein. Agar organizers date badlein, CLINIC_TODAY update karke restart aur reset karein. Automated tests original challenge date ke liye hain.

## 6. Public GitHub repository

README aur SUBMISSION.txt mein team details fill karein. GitHub par empty public repo banayein. Neeche YOUR-USER aur YOUR-REPO replace karein.

```powershell
git init -b main
git add .
git status --short
git check-ignore .env
```

Git status mein .env, node_modules ya .next staged nahi hone chahiye. .env.example hona chahiye. git check-ignore ka expected output .env hai. Phir run karein.

```powershell
git commit -m "Build ShifaCare clinic demo"
git remote add origin https://github.com/YOUR-USER/YOUR-REPO.git
git push -u origin main
```

## 7. Heroku deployment

[Heroku](https://dashboard.heroku.com/) account aur available web dyno plan zaroori hain. Billing check karein. Neeche YOUR-UNIQUE-APP ko apne unique lowercase name se replace karein.

```powershell
heroku login
heroku create YOUR-UNIQUE-APP --stack heroku-24
heroku buildpacks:set heroku/nodejs
```

1. Heroku Dashboard mein app open karein. Settings → Reveal Config Vars mein section 2 ke paanch variable names add karein. Values ke around quotes na lagayein.
2. DATABASE_URL mein alag Neon database ki direct URL daalein. JWT_SECRET ke liye nayi random value generate karein. Google key aur model ID set karein. CLINIC_TODAY ko 2026-12-15 rakhein.
3. Project ke terminal mein ye commands chalayein.

```powershell
git push heroku main
heroku ps:scale web=1
heroku ps
heroku open
```

Procfile mein release step database initialize karta hai. Server Heroku ka PORT automatically use karta hai. Heroku open se jo exact HTTPS address khulta hai woh copy karein. Public link ko incognito aur mobile data par check karein. Login ke baad page refresh aur sab eight accounts verify karein. Judge ke liye dyno results tak available rakhein.

### Agar error aaye

- npm.ps1 blocked ho to terminal mein Command Prompt use karein ya npm ki jagah npm.cmd chalayein.
- Prisma download error par Node 24 aur network access to registry.npmjs.org aur binaries.prisma.sh check karein, phir npm ci retry karein.
- Sign in pe service unavailable ho to DATABASE_URL, JWT_SECRET aur db:init check karein. Heroku par `heroku releases`, `heroku releases:output vNUMBER` aur `heroku logs --tail` dekhein. Secrets ko logs ya screenshots mein share na karein.
- Agar port 3000 busy ho to purana Next server band karein. Tests localhost:3000 par chalte hain.
- Stale conversation error par refresh karein. Same browser profile ke tabs ek hi session use karte hain.
- Heroku ke [Node guide](https://devcenter.heroku.com/articles/getting-started-with-nodejs), [stack](https://devcenter.heroku.com/articles/heroku-24-stack) aur [release phase](https://devcenter.heroku.com/articles/release-phase) references.

## 8. Video aur final submission

| Time | Live link par kya dikhana hai |
|---|---|
| 0:00–0:20 | Reception reset, 3 visits aur clinic date |
| 0:20–1:05 | Bilal sign-in, Roman Urdu move, loading, old and new times, Confirm |
| 1:05–1:35 | Reception date filter aur history |
| 1:35–2:20 | Hira duplicate slot, nearest free slot choose aur Confirm |
| 2:20–2:50 | Closed weekend ya privacy, final reception view |

Video maximum 3 minutes ki rakhein. Google Drive par Anyone with the link → Viewer select karein. README mein live aur video links paste karke GitHub par latest commit push karein. TeamID - TeamName folder mein completed SUBMISSION.txt upload karein. Teeno links signed-out browser se verify karein. Deadline se pehle final reset karein aur us ke baad app redeploy na karein. Challenge ke own-work rule ke liye team har part samjhe, khud customize kare aur organizers se AI assistance ki eligibility verify kare. Doosri teams se project code share na karein.
