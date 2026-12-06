# 05 — AI Smart Expense Assistant

An agent that answers natural-language questions about a fixed sample of monthly expenses. All money calculations are performed by JavaScript, not guessed by the model.

## What you will build

`POST /expenses/chat` accepts a question. A LangChain agent can call four custom tools:

1. `get_total_expenses`
2. `get_category_expenses`
3. `get_expense_breakdown`
4. `get_budget_status`

## Requirements

- Node.js 20 or newer
- npm
- An OpenAI API key

## Setup

```bash
cp .env.example .env
```

Add your OpenAI API key to `.env`, then run:

```bash
npm install
npm test
npm run dev
```

The server starts on `http://localhost:3005` by default.

## API

`GET /health` is a health check.

`POST /expenses/chat`

Request:

```json
{
  "prompt": "Where am I spending the most money and how much budget is left?"
}
```

The response is `{ "response": "..." }`. Empty prompts return HTTP 400. Agent/model failure or an empty answer returns HTTP 502.

## Sample data and expected totals

This is a fictional, static dataset for one simulated month. Amounts are in INR.

| Category | Total |
|---|---:|
| Food | ₹2,200 |
| Travel | ₹1,800 |
| Shopping | ₹5,500 |
| Entertainment | ₹2,200 |
| Utilities | ₹1,800 |
| **Total expenses** | **₹13,500** |
| **Monthly budget** | **₹20,000** |
| **Remaining** | **₹6,500** |

The budget tool also accepts an optional proposed purchase amount and calculates affordability and the amount over budget.

## Beginner code walkthrough

1. `src/server.js` creates the reusable model and app.
2. `src/app.js` validates the HTTP request.
3. `src/service.js` invokes the expense agent and extracts the final answer.
4. `src/agent.js` registers the four custom tools.
5. `src/tools.js` exposes the JavaScript calculations to the agent using Zod schemas.
6. `src/domain.js` contains the calculations.
7. `src/data.js` contains the sample records and budget.
8. `src/prompt.js` tells the model to use tool results for every number.

Start by testing `domain.js`. Once its numbers make sense, look at how `tools.js` exposes those functions to the agent.

## Tests and manual requests

```bash
npm test
```

Tests cover the reference totals, category breakdown, budget calculations, validation and agent/API behaviour. `requests/acceptance-cases.http` includes total spending, category spending, budget remaining, purchase affordability, saving suggestions and an unknown category.

For submission, run at least five API requests and capture successful/invalid response screenshots plus terminal logs showing the custom tools executing.

## Code quality

The dataset, calculation functions, LangChain tool adapters and HTTP service are separate. Calculations are deterministic and independently testable. The starter data is read-only; no database or unnecessary persistence is added.

Run `npm run format` to apply this project's Prettier style. Use `npm run format:check` to check formatting without changing files.

## Provider note

The course guide demonstrates Gemini. This version uses OpenAI through LangChain, as requested. Confirm that provider substitution is accepted if the provider is graded.
