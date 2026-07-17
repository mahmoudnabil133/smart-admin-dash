# Memory — AI Admin Copilot

Last updated: 2026-07-16

## What was built

Full AI Admin Copilot with:

**Backend** (`backend/` — NestJS):
- `src/products/` — Product CRUD, search, analytics, bulk update/delete (schema, controller, service, module)
- `src/audit/` — Audit logging (schema, service, module)
- `src/ai/` — Gemini 3.5 Flash integration, tool definitions (6 functions), safety validation (green/yellow/red), chat endpoint, confirmation flow
- `src/seed.ts` — 22 demo products across 6 categories
- API: `/api/products/*` (REST), `/api/ai/chat`, `/api/ai/audit`

**Frontend** (`frontend/` — vanilla HTML/CSS/JS):
- `index.html` — Layout: sidebar (nav) + main content + chat panel (400px)
- `css/styles.css` — Custom design system (Space Grotesk + Inter + JetBrains Mono, stone/indigo/teal palette, dark sidebar, warm off-white bg)
- `js/api.js` — Backend API wrapper
- `js/chat.js` — Chat interface with markdown rendering (marked.js + highlight.js), typing indicator, confirmation cards, suggestion chips
- `js/products.js` — Product table with search, stats cards
- `js/app.js` — Dashboard view, routing, initialization

## Decisions made

- **No Bootstrap** — custom design per frontend-design skill
- **Direct Gemini SDK** (`@google/generative-ai`) — no LangChain
- **No auth** — skipped JWT for MVP
- **No Docker** — local dev only
- **DB name**: `smart_admin_dash` (typo fixed)
- **Template-based summaries** instead of second Gemini call — reduces API usage and respects Gemini 3.5 Flash capabilities
- **History-based system instruction** — `systemInstruction` in model config hangs when combined with `startChat` + tools; moved to chat history instead

## Problems solved

1. **Model name**: User said "3.5-flash" — actual model is `gemini-3.5-flash` (not `gemini-1.5-flash`). Verified with ListModels API.
2. **Tool schema format**: Gemini 3.5 Flash requires `SchemaType` enum (e.g., `SchemaType.OBJECT`, `SchemaType.STRING`) not plain JSON strings (`"object"`, `"string"`). `tool-definitions.ts` uses SDK imports.
3. **systemInstruction hang**: Passing `systemInstruction` to `getGenerativeModel()` causes `startChat().sendMessage()` to hang indefinitely on Gemini 3.5 Flash. Workaround: pass system prompt as first user message in chat history.
4. **Gemini 3.5 Flash free tier**: Limited quota — 429 errors during testing. Need to wait ~1 minute between requests or upgrade API key.

## Current state

- Backend compiles clean (`npx nest build`), all routes mapped
- 22 products seeded in MongoDB Atlas
- Products REST API fully working (CRUD, search, analytics, bulk ops)
- AI chat endpoint works: intents correctly detected, tools called, results returned
- Safety levels working: green (instant), yellow/red (returns confirmation plan with confirmId)
- Audit logs working (6+ entries from testing)
- CORS enabled for any origin
- Exports: CSV (file), Excel (exceljs), PDF (pdfkit) — writes to `backend/exports/`
- Frontend connects to `http://localhost:3000/api` — works when both are running

Known issues:
- Gemini API key hits rate limits (429) after ~5 rapid requests — wait ~30-60s between tests
- `executeConfirmed` flow not fully tested end-to-end (hit rate limits before completing)
- No mobile-responsive menu toggle (sidebar/chat hide on <1024px but no hamburger)

## Next session starts with

1. Wait for Gemini quota to reset, then test the full confirmation flow (create → confirm → audit)
2. Or upgrade the API key to a paid tier
3. Export endpoint verification (the route returns file metadata but doesn't serve files via Express static)
4. Consider adding `app.useStaticAssets` or a download endpoint for exports

## Open questions

- Should exports be served statically or through a download endpoint?
- The Gemini 3.5 Flash free tier may be insufficient for demo purposes — should the user upgrade?
