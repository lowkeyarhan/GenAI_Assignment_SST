# Beginner MVC-Lite Refactor Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans (user already chose inline execution: "keep committing in phases").

**Goal:** Move all six projects to the adapted MVC-lite structure in the design doc, formatted, tested, README-updated, one commit per project, then rewrite the global README.

**Spec:** `docs/superpowers/specs/2026-12-21-mvc-refactor-design.md`

## Global constraints

- No behaviour change: same endpoints, JSON shapes, status codes.
- No cross-project imports or shared root package; each project stays independent.
- Per project, before committing: `npm install` (creates lockfile, committed), `npm run format`, `npm test` all pass.
- Exact response factories live only in `views/responses.js`:
  `validationError(message)`, `successResponse(answer)`, `upstreamErrorResponse()`,
  `internalErrorResponse()`, `payloadTooLargeResponse()`, `asyncRoute(handler)`.
- `services/aiText.js` holds AI-output helpers moved from `http.js`
  (`getTextContent`, `isNonEmptyString` where used, `getFinalAgentText`,
  `createUpstreamError`, plus P3/P6 source-URL helpers).
- Naming per project `<name>`: 01 support, 02 interview, 03 career, 04 helpdesk,
  05 expense, 06 shopping. Files: `routes/<name>Routes.js` exporting
  `create<Name>Routes({ controller })`, `controllers/<name>Controller.js`
  exporting `create<Name>Controller({ service })` returning `{ handle }`,
  `services/<name>Service.js` exporting `create<Name>Service`.
- `app.js` becomes `createApp({ routes })`; `server.js` wires
  config -> aiModel -> service -> controller -> routes -> app -> listen.
- `config.js` and `server.js` listen/shutdown logic unchanged.

## Review focus

- Malformed JSON still returns 400 VALIDATION_ERROR (app error handler).
- Empty AI answer still returns 502, never 200 with empty `response`.
- Invalid input still returns 400 without calling the AI (api tests pin this).
- P5 totals and P6 filter/stock results unchanged (domain tests pin this).
- Every README walkthrough path must exist after the move (checked by eye against `find`).

---

### Task 1-6: Refactor project NN (repeat identical loop for 01..06)

**Files (per project):**

- Create: `src/routes/<name>Routes.js`, `src/controllers/<name>Controller.js`,
  `src/views/responses.js`, `src/services/aiText.js`, renamed service/aiModel/prompt/agent/tools files (`git mv`)
- Create (models): 01 `src/models/companyPolicies.js`; 02 `src/models/rubric.js`;
  04-06 `src/models/data.js` + `src/models/domain.js`; 03 none (see spec).
- Modify: `src/app.js`, `src/server.js`, all `src/services/*` imports, `tests/*.js` imports,
  `README.md` (folder tree + walkthrough)
- Delete: `src/http.js`, `src/model.js`, `src/service.js`, `src/prompt.js`, `src/{agent,agent-utils,tools,search-tool,data,domain}.js` (moved)

- [ ] **Step 1:** `git mv` files into `routes/ controllers/ views/ services/ models/` per spec tree.
- [ ] **Step 2:** Split `http.js` into `views/responses.js` + `services/aiText.js`; extract model data (01 policies / 02 rubric) out of `prompt.js`.
- [ ] **Step 3:** Write controller (old `app.js` handler, using view factories) and routes (`GET /health`, `POST <endpoint>`); rewrite `app.js` to `createApp({ routes })`; rewire `server.js`.
- [ ] **Step 4:** Update test imports/signatures only (no assertion changes): service path/name, `http.test.js` -> `ai-text.test.js`, `api.test.js` builds controller+routes from the fake service.
- [ ] **Step 5:** `cd <project> && npm install && npm run format && npm test` — expect all pass.
- [ ] **Step 6:** Update project README structure/walkthrough; `npm run format` again if README changed.
- [ ] **Step 7:** Commit: `refactor(<project>): adopt beginner MVC-lite structure` including `package-lock.json`.

### Task 7: Global README

**Files:** Modify: `README.md`

- [ ] **Step 1:** Replace the 1103-line handoff with a short index: what this repo is, projects table (path, endpoint, port, README link), the MVC-lite structure explained once, how to run/test one project, conventions, provider note (OpenAI not Gemini).
- [ ] **Step 2:** Verify every linked path exists (`ls` the six project dirs + READMEs).
- [ ] **Step 3:** Commit: `docs: replace handoff with global project index`.

### Task 8: Final verification

- [ ] **Step 1:** For all six projects: `npm test` and `npm run format:check`.
- [ ] **Step 2:** `git status` clean (except ignored `.DS_Store`/`node_modules`), `git log --oneline` shows phase commits.
