# Design: centralised provider-agnostic LLM config

## Intent

Replace the six per-project LLM env/config setups with one root-level shared
module and one root `.env`. Every project gets its LLM client from
`shared/llm.js`; the endpoint is fully configurable and OpenAI-compatible, so
OpenAI, Ollama, LM Studio, vLLM, OpenRouter, etc. all work by changing `.env`
only — no code edits.

## Decision (approved) and trade-off

Root `package.json` owns `@langchain/openai` + `dotenv`; `shared/llm.js`
imports them from the root `node_modules` (Node resolves bare imports upward
from the shared file, so per-project deps cannot serve it). This deliberately
reverses the earlier "each project fully independent" rule: projects now need
the root install + root `.env`. Rejected alternative: dependency-free shared
file with `ChatOpenAI` injected by each project — more wiring, dep duplicated
six times.

## Root env (`.env.example` at repo root)

| Variable | Default | Meaning |
| --- | --- | --- |
| `LLM_API_KEY` | — (required unless `LLM_BASE_URL` set) | Key for the endpoint; local servers usually ignore it |
| `LLM_BASE_URL` | unset (provider default) | OpenAI-compatible base URL, e.g. `https://api.openai.com/v1`, `http://localhost:11434/v1` |
| `LLM_MODEL` | `gpt-4o-mini` | Model name/id the endpoint serves |
| `LLM_TEMPERATURE` | `0` | Sampling temperature |
| `LLM_MAX_TOKENS` | `1200` | Max output tokens per reply |
| `LLM_TIMEOUT_MS` | `30000` | Per-request timeout |
| `LLM_MAX_RETRIES` | `1` | Retries on transient failures |
| `LLM_EXTRA_PARAMS` | unset | Optional JSON object merged into `modelKwargs` for provider-specific extras |
| `TAVILY_API_KEY` | — | Only projects 03/06; validated at startup by those two servers |

`PORT` stays per-project: a shared value would collide when projects run
together. Each `server.js` keeps its own `DEFAULT_PORT` (3001–3006), still
overridable per run with `PORT=xxxx npm run dev`.

## `shared/llm.js` API

- `loadRootEnv()` — loads the repo-root `.env` (path resolved from the file,
  so any working directory works).
- `loadLLMConfig(env)` — parses/validates `LLM_*` into a frozen config;
  throws one clear error when key+base URL are both missing, or a numeric /
  JSON variable is malformed.
- `createLLM(config)` — the one `ChatOpenAI` factory: `configuration.baseURL`
  only when set, `modelKwargs` only when extra params are set.
- `requireEnv(name, hint)` — fail-fast check used for `TAVILY_API_KEY`.

Projects keep injecting the model into their services exactly as before, so
service/agent/tool code and all existing tests are untouched.

## Per-project changes

Delete `src/config.js`, `src/services/aiModel.js`, `.env.example`. Rewrite
`server.js` wiring (load root env → validate port → `createLLM(loadLLMConfig())`
→ existing service/controller/routes/app). Remove now-unused `dotenv` and
`@langchain/openai` from each `package.json`; reinstall (lockfiles committed).
READMEs updated to the root-env setup.

## Verification

New `shared/llm.test.js` (root `npm test`, fake envs, no network) pins
defaults, base-URL/extra-params passthrough, and every validation error.
Then per project: `npm install && npm test && npm run format` before committing.
