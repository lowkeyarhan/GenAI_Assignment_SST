# 04 — AI University Helpdesk Agent

An agent that answers university-policy questions by looking up facts in a small local dataset. This is an independent project.

## What you will build

`POST /helpdesk/chat` accepts a natural-language question. The agent decides when to call one custom tool: `get_university_information`.

There is **no Tavily search** in this assignment. University answers must come from the local starter data.

## Requirements

- Node.js 20 or newer
- npm
- An OpenAI API key

## Setup

```bash
cp .env.example .env
```

Add your OpenAI key to `.env`, then run:

```bash
npm install
npm test
npm run dev
```

The server starts on `http://localhost:3004` by default.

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

## Beginner code walkthrough

1. `src/server.js` creates the model, service and Express app once.
2. `src/app.js` defines `/helpdesk/chat`.
3. `src/service.js` validates the question and invokes the agent.
4. `src/agent.js` registers the custom university-information tool.
5. `src/tools.js` describes the tool, validates its input with Zod and calls the lookup function.
6. `src/domain.js` performs a normal JavaScript lookup against `src/data.js`.
7. `src/prompt.js` tells the agent to use the tool and never invent policies.

Read `data.js` and `domain.js` first to understand what the tool knows. Then follow the tool into `tools.js` and `agent.js`.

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
