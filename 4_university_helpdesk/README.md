# 04 — AI University Helpdesk Agent

An agent that answers university-policy questions by looking up facts in a small local dataset. This is an independent project.

## What you will build

`POST /helpdesk/chat` accepts a natural-language question. The agent decides when to call one custom tool: `get_university_information`.

There is **no Tavily search** in this assignment. University answers must come from the local starter data.

## Requirements

- Node.js 20 or newer
- npm
- One-time root setup (see the repo-root README): `npm install` at the root and a root `.env` — copy the root `.env.example` to `.env` and set `LLM_API_KEY` / `LLM_BASE_URL` / `LLM_MODEL` there. Any OpenAI-compatible endpoint works.

## Setup

From this folder:

```bash
npm install
npm test
npm run dev
```

The server starts on `http://localhost:3004` by default. Override per run with `PORT=3004 npm run dev` if needed.

## API

`GET /health` is a health check.

`POST /helpdesk/chat`

Request:

```json
{
  "prompt": "What happens if my attendance is 70%?"
}
```

The response is `{ "response": "..." }`. Invalid prompts return HTTP 400. An agent/model failure or empty response returns HTTP 502.

## Starter information

The dataset contains policies for attendance, examinations, fees, library hours, late assignments and scholarships. These are fictional values supplied by the assignment. For example, minimum attendance is 75%, and students with CGPA above 9 are eligible to apply for a scholarship; eligibility is not a guarantee.

Unknown topics must be reported as unavailable. Questions covering multiple topics may cause the agent to call the custom tool more than once.

## Folder structure (beginner MVC)

```text
src/
  server.js                          entry point: builds everything once, then listen()
  app.js                             createApp({ routes }) + global error handler
  routes/helpdeskRoutes.js           which URL goes to which controller
  controllers/helpdeskController.js  reads the request, calls the service, sends the response
  views/responses.js                 the JSON shapes every endpoint sends back
  middleware/errorHandler.js         all thrown errors become JSON responses
  services/helpdeskService.js        validates the question and invokes the agent
  services/agent.js                  registers the custom university-information tool
  services/tools.js                  describes the tool, validates input with Zod, calls the lookup
  services/prompt.js                 system prompt: use the tool, never invent policies
  services/aiText.js                 helpers that read text out of agent results
  services/agent-utils.js            agent message/limit helpers
  models/data.js                     the university policies (pure data)
  models/domain.js                   plain JavaScript lookup against the data
```

The LLM client itself is not in this folder: `server.js` builds it with
`createLLM(loadLLMConfig())` from `../../shared/llm.js`, configured by the
root `.env`. A request flows one way: **routes -> controller -> service ->
model -> view**.
Read `models/data.js` and `models/domain.js` first to understand what the tool
knows, then follow the tool into `services/tools.js` and `services/agent.js`.

## Tests and manual requests

```bash
npm test
```

Tests cover topic normalization, known/unknown topics, request validation, agent output and HTTP behaviour. Use `requests/acceptance-cases.http` for paraphrases, multiple topics, unknown information and scholarship eligibility questions.

For submission, run at least five API requests and capture successful/invalid response screenshots plus terminal logs showing `get_university_information` executing.

## Code quality

University facts stay in `data.js`; matching logic stays in `domain.js`; `tools.js` is only the LangChain adapter around that logic. This keeps the business rule testable without an LLM. The lookup dependency can be replaced in tests.

Run `npm run format` to apply this project's Prettier style. Use `npm run format:check` to check formatting without changing files.

## Provider note

The course examples use Gemini. This version uses OpenAI through LangChain, as requested. Confirm that the substitution is accepted if the provider is graded.
