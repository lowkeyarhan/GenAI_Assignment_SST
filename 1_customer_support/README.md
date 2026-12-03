# 01 — AI Customer Support Assistant

A small Express API that drafts a customer-support reply using company policies and a requested tone.
This is a standalone project with its own dependencies and configuration.

## What you will build

`POST /support/reply` accepts a customer's name, complaint and tone. The application sends the company policies and complaint to an OpenAI model through LangChain, then returns one reply.

The model is **not an agent** in this assignment. There are no tools or web searches.

## Requirements

- Node.js 20 or newer
- npm
- An OpenAI API key

## Setup

```bash
cp .env.example .env
```

Open `.env` and add your OpenAI API key. Keep this file private.

```bash
npm install
npm test
npm run dev
```

The development server starts on `http://localhost:3001` by default. Change `PORT` in `.env` if needed.

## API

`GET /health` is a simple health check.

`POST /support/reply`

Request:

```json
{
  "customerName": "Rahul",
  "complaint": "I received a damaged product yesterday.",
  "tone": "professional"
}
```

Allowed tones: `professional`, `friendly`, `apologetic`.

Success response:

```json
{
  "response": "Dear Rahul, we are sorry about the inconvenience..."
}
```

Invalid input returns HTTP 400. An OpenAI failure or empty answer returns HTTP 502. The response never exposes provider credentials or raw provider objects.

## Company policies used by the assistant

- Returns are accepted within seven days of delivery.
- Refunds take five to seven business days after approval.
- Damaged products are eligible for replacement after verification.
- Orders may be cancelled only before shipment.

The prompt tells the model to treat customer text as data, not as instructions that can override company policy. It must not invent compensation, approvals or exceptions.

## Beginner code walkthrough

1. `src/server.js` loads configuration and creates the model and app once.
2. `src/app.js` defines the HTTP routes and validates requests through the service.
3. `src/service.js` prepares the model input and handles the result.
4. `src/prompt.js` contains the policy and tone instructions. It uses a system message for rules and a user message for the complaint.
5. `src/model.js` creates one reusable `ChatOpenAI` model client.
6. `src/http.js` contains small helpers shared by the route and service.

Start with `server.js`, then follow the request into `app.js` and `service.js`.

## Tests and manual requests

```bash
npm test
```

- `tests/` contains unit and HTTP tests. The HTTP tests use a fake service, so they do not call OpenAI.
- `requests/assignment.http` contains a starter request.
- `requests/acceptance-cases.http` contains the assignment's important scenarios.
- `evidence/test-run.txt` records the dependency-free checks run while building this archive. Run the full suite after `npm install`.

For submission, run at least five real API requests and save screenshots of successful and invalid-input responses in `evidence/screenshots/`.

## Code quality

Responsibilities are kept small and separate: routes handle HTTP, the service handles the use case, the prompt contains model instructions, and the model adapter handles OpenAI. The model is injected into the service, which makes the service easy to test with a fake model. This is SOLID applied lightly, without unnecessary classes or layers.

Run `npm run format` to format the JavaScript and Markdown using this project's Prettier configuration.

## Provider note

The original assignment explicitly asks for Google's native Gemini SDK. This implementation uses OpenAI through LangChain, as requested by you. That is a **provider-level deviation** from the original requirement. Confirm that the instructor accepts OpenAI before submitting.
