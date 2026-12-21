# Central LLM Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans (user chose inline execution, commit in phases).

**Goal:** One root `shared/llm.js` + root `.env` provide a provider-agnostic, OpenAI-compatible LLM client to all six projects; delete per-project LLM config/env/deps.

**Spec:** `docs/superpowers/specs/2026-12-21-central-llm-design.md`

## Global constraints

- No behaviour change beyond config source: same endpoints, JSON, status codes; services still receive an injected model, so existing tests pass unedited.
- Root `.env` is git-ignored; commit `.env.example` only. Root `.gitignore` gains `.env` + `!.env.example`.
- Version pins at root match the projects': `@langchain/openai ^1.8.6`, `dotenv ^16.4.7`.

### Task 1: shared/llm.js + root package

**Files:** Create `package.json`, `.env.example`, `shared/llm.js`, `shared/llm.test.js`; Modify `.gitignore`.

- [ ] Write `shared/llm.js` exporting `loadRootEnv()`, `loadLLMConfig(env)`, `createLLM(config)`, `requireEnv(name, hint)` per spec (defaults: model `gpt-4o-mini`, temp `0`, maxTokens `1200`, timeout `30000`, retries `1`; `baseURL`/`modelKwargs` only when set; dummy key only when base URL set and key empty).
- [ ] Write `shared/llm.test.js`: defaults; custom values incl. base URL + extra params reach the config/constructor; missing key+baseURL throws; `LLM_TEMPERATURE=hot` throws; bad `LLM_EXTRA_PARAMS` JSON and non-object JSON throw; `requireEnv` throws when unset.
- [ ] Root `package.json` (`"type": "module"`, script `"test": "node --test shared/"`), root `.env.example` with beginner comments per variable.
- [ ] `npm install && npm test` at root — all pass. Commit `feat(shared): centralised provider-agnostic LLM config`.

### Tasks 2–7: project NN (identical loop, ports 3001–3006)

**Files:** Delete `src/config.js`, `src/services/aiModel.js`, `.env.example`; Modify `src/server.js`, `package.json`, `README.md`.

- [ ] `server.js`: `loadRootEnv()` first, validate `PORT` against the project's `DEFAULT_PORT`, `createLLM(loadLLMConfig())`, `requireEnv('TAVILY_API_KEY', …)` in 03/06 only; rest of wiring unchanged.
- [ ] Remove `dotenv` + `@langchain/openai` from `package.json` dependencies.
- [ ] README setup/tree/walkthrough updated to root `.env` + root install.
- [ ] `npm install && npm run format && npm test` — all pass, `format:check` clean.
- [ ] Commit `refactor(NN): use central shared LLM config`.

### Task 8: global README + final verification

- [ ] Root README: document `shared/`, root `.env`/`npm install`, `LLM_*` variables, drop "independent, copy anywhere" claims.
- [ ] Root `npm test`; all six projects `npm test` + `format:check`; `git status` clean.
- [ ] Commit `docs: document central LLM configuration`.
