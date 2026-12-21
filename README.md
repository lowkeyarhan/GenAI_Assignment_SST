# Week 1 GenAI Assignments

Six small, independent Node.js APIs that use an LLM (OpenAI through LangChain.js)
to answer one assignee task each. Every project stands alone: its own
`package.json`, dependencies, `.env.example`, tests, and README. Start with the
one you need — no project imports code from another.

> Provider note: the original assignment text asks for Google Gemini. These
> projects use OpenAI (`ChatOpenAI` from `@langchain/openai`) instead. That is a
> deliberate deviation; check with your instructor before submitting.

## Projects

| #   | Project                                                                           | Endpoint                   | Port | Needs           |
| --- | --------------------------------------------------------------------------------- | -------------------------- | ---- | --------------- |
| 01  | [AI Customer Support Assistant](./1_customer_support/README.md)                   | `POST /support/reply`      | 3001 | OpenAI          |
| 02  | [AI Interview Feedback System](./2_interview_evaluator/README.md)                 | `POST /interview/evaluate` | 3002 | OpenAI          |
| 03  | [AI Career Research Assistant](./3_career_research/README.md)                     | `POST /career/analyze`     | 3003 | OpenAI + Tavily |
| 04  | [AI University Helpdesk Agent](./4_university_helpdesk/README.md)                 | `POST /helpdesk/chat`      | 3004 | OpenAI          |
| 05  | [AI Smart Expense Assistant](./5_expense_assistant/README.md)                     | `POST /expenses/chat`      | 3005 | OpenAI          |
| 06  | [AI Shopping Advisor and Market Comparison Agent](./6_shopping_advisor/README.md) | `POST /shopping/chat`      | 3006 | OpenAI + Tavily |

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
  config.js                        loads and validates environment variables
  routes/<name>Routes.js           which URL goes to which controller
  controllers/<name>Controller.js  reads the request, calls the service, sends the response
  views/responses.js               the JSON shapes every endpoint sends back
  services/<name>Service.js        the use case (LLM / agent call, validation)
  services/prompt.js               system/user messages for the AI
  services/aiModel.js              creates the one reusable ChatOpenAI client
  services/aiText.js               helpers that read text out of AI results
  services/agent.js                agents only (03–06)
  services/tools.js                LangChain tool wrappers (04–06)
  services/search-tool.js          Tavily tool (03, 06)
  services/agent-utils.js          agent message/limit helpers (03–06)
  models/                          the facts + pure JavaScript logic
```

A request flows one way: **routes -> controller -> service -> model -> view**.
Not every project has every file: project 03 has no `models/` folder because it
stores no data (its facts come live from Tavily search), and projects 01–02
have no agent files because they call the model directly. Each project's README
shows its exact tree. The refactor design is in
[`docs/superpowers/specs/2026-12-21-mvc-refactor-design.md`](./docs/superpowers/specs/2026-12-21-mvc-refactor-design.md).

## Run one project

```bash
cd 1_customer_support          # any project folder
cp .env.example .env           # then add your OPENAI_API_KEY (and TAVILY_API_KEY for 03/06)
npm install
npm test                       # automated tests use fakes — no API keys or network needed
npm run dev                    # starts on the port listed above
```

Each project also has `requests/assignment.http` and
`requests/acceptance-cases.http` with ready-to-send example requests, plus an
`evidence/` folder for test logs and screenshots.

## Conventions

- Plain JavaScript (ES modules), Node.js 20+, Express 5, Prettier formatting
  (`npm run format` inside any project).
- Every endpoint returns `{ "response": "..." }` on success, HTTP 400 with a
  `VALIDATION_ERROR` body for bad input (the AI is never called), and HTTP 502
  `UPSTREAM_AI_ERROR` when the AI provider fails or returns nothing.
- API keys live only in each project's own `.env` (git-ignored). Never commit
  a real `.env`; `.env.example` shows which variables are needed.
- No shared code between projects: small helpers are deliberately duplicated so
  each folder can be copied anywhere and run on its own.
