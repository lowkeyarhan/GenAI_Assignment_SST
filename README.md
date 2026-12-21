# Week 1 GenAI Assignments

Six small Node.js APIs that use an LLM through LangChain.js to answer one
assignee task each. Each project has its own `package.json`, dependencies,
tests, and README — but they share one LLM setup: `shared/llm.js` at the root
builds the model client from one root `.env`, so endpoint, model, temperature,
token limits, and timeouts are configured in exactly one place for all six.
Any OpenAI-compatible endpoint works (OpenAI, Ollama, LM Studio, vLLM,
OpenRouter…).

> Provider note: the original assignment text asks for Google Gemini. These
> projects call an OpenAI-compatible endpoint via `ChatOpenAI` from
> `@langchain/openai`, configured by `LLM_BASE_URL` / `LLM_MODEL` in the root
> `.env`. That is a deliberate deviation; check with your instructor before
> submitting.

## Projects

| #   | Project                                                                           | Endpoint                   | Port | Needs           |
| --- | --------------------------------------------------------------------------------- | -------------------------- | ---- | --------------- |
| 01  | [AI Customer Support Assistant](./1_customer_support/README.md)                   | `POST /support/reply`      | 3001 | LLM             |
| 02  | [AI Interview Feedback System](./2_interview_evaluator/README.md)                 | `POST /interview/evaluate` | 3002 | LLM             |
| 03  | [AI Career Research Assistant](./3_career_research/README.md)                     | `POST /career/analyze`     | 3003 | LLM + Tavily    |
| 04  | [AI University Helpdesk Agent](./4_university_helpdesk/README.md)                 | `POST /helpdesk/chat`      | 3004 | LLM             |
| 05  | [AI Smart Expense Assistant](./5_expense_assistant/README.md)                     | `POST /expenses/chat`      | 3005 | LLM             |
| 06  | [AI Shopping Advisor and Market Comparison Agent](./6_shopping_advisor/README.md) | `POST /shopping/chat`      | 3006 | LLM + Tavily    |

Projects 01–02 call the model directly (`model.invoke()`). Projects 03–06 use a
LangChain agent (`createAgent()`) with tools; 03 and 06 also search the web
with Tavily. Deterministic work (totals, filters, stock, policy lookup) is
always plain JavaScript in the model layer — the LLM only explains results.

## Folder structure (beginner MVC)

Every project uses the same adapted MVC-lite layout, because these are JSON
APIs with no HTML pages — the "view" is the JSON response shape:

```text
src/
  server.js                        entry point: builds everything once, then listen()
  app.js                           createApp({ routes }) + global error handler
  routes/<name>Routes.js           which URL goes to which controller
  controllers/<name>Controller.js  reads the request, calls the service, sends the response
  views/responses.js               the JSON shapes every endpoint sends back
  middleware/errorHandler.js       all thrown errors become JSON responses
  services/<name>Service.js        the use case (LLM / agent call, validation)
  services/prompt.js               system/user messages for the AI
  services/aiText.js               helpers that read text out of AI results
  services/agent.js                agents only (03–06)
  services/tools.js                LangChain tool wrappers (04–06)
  services/search-tool.js          Tavily tool (03, 06)
  services/agent-utils.js          agent message/limit helpers (03–06)
  models/                          the facts + pure JavaScript logic
```

Above the projects sits the shared root: `package.json` (owns
`@langchain/openai` + `dotenv`), `.env.example`, and `shared/llm.js` —
`loadRootEnv()`, `loadLLMConfig()`, `createLLM(config)`, `requireEnv(name)`.
Each project's `server.js` calls `createLLM(loadLLMConfig())` to build its
model client; everything else stays inside the project.

A request flows one way: **routes -> controller -> service -> model -> view**.
Not every project has every file: project 03 has no `models/` folder because it
stores no data (its facts come live from Tavily search), and projects 01–02
have no agent files because they call the model directly. Each project's README
shows its exact tree. Designs:
[`docs/superpowers/specs/2026-12-21-mvc-refactor-design.md`](./docs/superpowers/specs/2026-12-21-mvc-refactor-design.md),
[`docs/superpowers/specs/2026-12-21-central-llm-design.md`](./docs/superpowers/specs/2026-12-21-central-llm-design.md).

## Run one project

One-time setup at the root (shared by all six):

```bash
cp .env.example .env           # set LLM_API_KEY and/or LLM_BASE_URL + LLM_MODEL
                               # add TAVILY_API_KEY too if you run 03 or 06
npm install                    # installs the shared LLM dependencies
```

Then per project:

```bash
cd 1_customer_support          # any project folder
npm install
npm test                       # automated tests use fakes — no API keys or network needed
npm run dev                    # starts on the port listed above
```

The root `.env` settings: `LLM_API_KEY`, `LLM_BASE_URL` (empty = provider
default, e.g. `http://localhost:11434/v1` for Ollama), `LLM_MODEL`,
`LLM_TEMPERATURE`, `LLM_MAX_TOKENS`, `LLM_TIMEOUT_MS`, `LLM_MAX_RETRIES`,
optional `LLM_EXTRA_PARAMS` (JSON, passed as `modelKwargs`), and
`TAVILY_API_KEY` (03/06 only — those servers refuse to start without it).
`PORT` is not in `.env`: each project keeps its own default port and accepts
`PORT=xxxx npm run dev`.

Each project also has `requests/assignment.http` and
`requests/acceptance-cases.http` with ready-to-send example requests, plus an
`evidence/` folder for test logs and screenshots.

## Conventions

- Plain JavaScript (ES modules), Node.js 20+, Express 5, Prettier formatting
  (`npm run format` inside any project).
- Every endpoint returns `{ "response": "..." }` on success, HTTP 400 with a
  `VALIDATION_ERROR` body for bad input (the AI is never called), and HTTP 502
  `UPSTREAM_AI_ERROR` when the AI provider fails or returns nothing.
- All credentials live in the single root `.env` (git-ignored): the LLM key
  and the Tavily key. Never commit a real `.env`; the root `.env.example`
  documents every variable.
- Only the LLM client/config is shared (`shared/llm.js`). Everything else —
  routes, services, prompts, tools, tests — stays inside its own project, so
  a project folder still reads standalone except for that one import.
