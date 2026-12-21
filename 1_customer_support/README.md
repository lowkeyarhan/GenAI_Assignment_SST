# 01 — AI Customer Support Assistant

A small Express API that drafts a customer-support reply using company policies and a requested tone.
The LLM client and its configuration are shared by all six projects — see `shared/llm.js` and the root `.env`.

## What you will build

`POST /support/reply` accepts a customer's name, complaint and tone. The application sends the company policies and complaint to an OpenAI model through LangChain, then returns one reply.

The model is **not an agent** in this assignment. There are no tools or web searches.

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

The development server starts on `http://localhost:3001` by default. Override per run with `PORT=3001 npm run dev` if needed.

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

## Folder structure (beginner MVC)

```text
src/
  server.js                        entry point: builds everything once, then listen()
  app.js                           createApp({ routes }) + global error handler
  routes/supportRoutes.js          which URL goes to which controller
  controllers/supportController.js reads the request, calls the service, sends the response
  views/responses.js               the JSON shapes every endpoint sends back
  middleware/errorHandler.js       all thrown errors become JSON responses
  services/supportService.js       the use case: validates input, calls the AI model
  services/prompt.js               system/user messages built from the policies
  services/aiText.js               helpers that read text out of AI results
  models/companyPolicies.js        the company policies (pure data)
```

The LLM client itself is not in this folder: `server.js` builds it with
`createLLM(loadLLMConfig())` from `../../shared/llm.js`, configured by the
root `.env`. A request flows one way: **routes -> controller -> service ->
model -> view**. Start with `server.js` to see how the pieces are wired, then
follow a request through `routes/`, `controllers/`, and `services/`.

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

Responsibilities are kept small and separate, following the folder structure above: routes map URLs, the controller handles HTTP, the service handles the use case, the prompt contains model instructions, and the AI model client handles OpenAI. The model is injected into the service, which makes the service easy to test with a fake model.

Run `npm run format` to format the JavaScript and Markdown using this project's Prettier configuration.

## Provider note

The original assignment explicitly asks for Google's native Gemini SDK. This implementation uses OpenAI through LangChain, as requested by you. That is a **provider-level deviation** from the original requirement. Confirm that the instructor accepts OpenAI before submitting.
