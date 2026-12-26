# 🎓 PrepPath AI • Elite Admissions & Academic Accelerator

[![CI Pipeline](https://github.com/jeetpsinha-max/highschoolpreppathai/actions/workflows/ci.yml/badge.svg)](https://github.com/jeetpsinha-max/highschoolpreppathai/actions)
[![License: MIT](https://img.shields.io/badge/License-MIT-indigo.svg)](https://opensource.org/licenses/MIT)
[![Gemini 2.5](https://img.shields.io/badge/Gemini%20Flash-AI%20Admissions-cyan.svg)](https://ai.google.dev)

**PrepPath AI** is an intelligent college admissions platform providing personalized university matching, essay rubric feedback, standardized test optimization, and high school extracurricular roadmap planning.

---

## 🌟 Key Capabilities

- **College Fit & Acceptance Probability Engine**: Multi-dimensional scoring evaluating GPA, rigor, SAT/ACT, leadership, and geographic profile.
- **AI Common App Essay Mentor**: Line-by-line stylistic, thematic, and voice evaluation with actionable improvements.
- **SAT/ACT Adaptive Drill Studio**: Topic-level weakness identification with step-by-step video/text solution generation.
- **Extracurricular Impact Matrix**: Evaluates tier 1-4 extracurricular activities for maximum admissions committee resonance.

---

## 🚀 Quick Start

```bash
npm ci            # install exact dependency versions
npm run dev       # web app on http://localhost:8080
npm run server    # Gemini API server on http://localhost:3002
```

### Page counts (off until you set a key)

Set `VITE_POSTHOG_KEY` in `.env` to see in [PostHog](https://posthog.com) which pages people use. The key is public by design, so it can be committed. For a US account, also set `VITE_POSTHOG_HOST=https://us.i.posthog.com`.

Each count holds the page as a route (`/schools/:id`, never which school) and a random number that is forgotten when the tab closes. It holds no names, emails, essays, form contents, clicks or recordings, and stores nothing on the device. Browsers that ask not to be tracked are skipped. See `src/lib/pageViews.ts`.

### Quality checks (all run in CI)

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

### Contact and school sign-up emails

The Contact and Beta for Schools forms are emailed to PrepPath by the `send-message` edge function, using [Resend](https://resend.com). Set these as secrets in Lovable, never in `.env`:

| Secret | Purpose |
| --- | --- |
| `RESEND_API_KEY` | Turns sending on. Without it, the forms ask the visitor to email instead |
| `CONTACT_TO_EMAIL` | The inbox that gets the messages |
| `CONTACT_FROM_EMAIL` | Optional sender on a domain verified at Resend, such as `PrepPath <hello@preppath.ai>`. Without it, Resend only delivers to the account owner's own address |

### API server configuration

| Variable | Default | Purpose |
| --- | --- | --- |
| `GEMINI_API_KEY` | — | Enables live Gemini answers (otherwise a fallback reply is returned) |
| `PORT` | `3002` | Port for `npm run server` |
| `ALLOWED_ORIGINS` | any | Comma-separated CORS allowlist, e.g. `https://app.example.com` |
| `RATE_LIMIT_MAX` | `100` | Requests allowed per IP per window |
| `RATE_LIMIT_WINDOW_MS` | `3600000` | Rate-limit window length (ms) |

`POST /api/gemini/ask` accepts `{ prompt, context?, systemInstruction? }` (8,000 characters combined max).

### Error reports (off until you set a key)

Set `VITE_SENTRY_DSN` in `.env` to have [Sentry](https://sentry.io) tell you when a page breaks for someone. The value is public by design, so it can be committed. Without it, no Sentry code is in the build.

A report holds the kind of error, where in the built code it happened, the page as a route (`/schools/:id`, never which school), and the browser and system. It never holds names, emails, essays, documents, form contents, page addresses, clicks or recordings. `src/lib/errorReporting.ts` has the full list, and its tests run the real Sentry code to check it.

---

## 📜 License
MIT License.
