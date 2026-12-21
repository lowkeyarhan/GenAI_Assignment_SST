# 06 — AI Shopping Advisor and Market Comparison Agent

An agent that recommends products from a fictional store catalogue and can compare them with external market information when the user asks for it.

## What you will build

`POST /shopping/chat` accepts a natural-language shopping question. The agent has three internal tools and one external search tool:

1. `search_product` — look up one store product.
2. `filter_products` — filter by category, maximum price and minimum RAM.
3. `check_stock` — check whether a product is available.
4. `calculate_bundle_total` — bonus tool that calculates a multi-product total and checks budget/stock.
5. `tavily_market_search` — research external prices/specifications when comparison is requested.

## Requirements

- Node.js 20 or newer
- npm
- One-time root setup (see the repo-root README): `npm install` at the root and a root `.env` — copy the root `.env.example` to `.env` and set `LLM_API_KEY` / `LLM_BASE_URL` / `LLM_MODEL` plus `TAVILY_API_KEY` there. Any OpenAI-compatible LLM endpoint works; this project also needs Tavily for external market research.

## Setup

From this folder:

```bash
npm install
npm test
npm run dev
```

The server starts on `http://localhost:3006` by default. Override per run with `PORT=3006 npm run dev` if needed. It refuses to start without `TAVILY_API_KEY` in the root `.env`.

## API

`GET /health` is a health check.

`POST /shopping/chat`

Request:

```json
{
  "prompt": "I need a laptop under 60000 with at least 16GB RAM. What should I buy?"
}
```

The response is `{ "response": "..." }`. Empty prompts return HTTP 400. Agent/model/search failure or an empty answer returns HTTP 502.

## Store catalogue

| Product             | Category    |   Price |  RAM | Stock |
| ------------------- | ----------- | ------: | ---: | ----: |
| Lenovo IdeaPad      | Laptop      | ₹45,000 |  8GB |     8 |
| ASUS Vivobook       | Laptop      | ₹55,000 | 16GB |     5 |
| MacBook Air         | Laptop      | ₹90,000 | 16GB |     3 |
| Dell Inspiron       | Laptop      | ₹60,000 | 16GB |     0 |
| Logitech Mouse      | Accessories |  ₹1,500 |    — |    20 |
| Mechanical Keyboard | Accessories |  ₹3,500 |    — |    12 |

These store prices and stock values are fictional. Maximum price is inclusive. If a minimum RAM is requested, products without enough RAM information are excluded. Out-of-stock products must not be presented as immediately purchasable.

## When external search should run

Use Tavily only for an explicit online/market comparison or current external research. Ordinary catalogue and stock questions must use the internal tools only. Store prices and external prices must be clearly labelled separately. Source URLs are included only when retrieved from Tavily results.

## Folder structure (beginner MVC)

```text
src/
  server.js                          entry point: builds everything once, then listen()
  app.js                             createApp({ routes }) + global error handler
  routes/shoppingRoutes.js           which URL goes to which controller
  controllers/shoppingController.js  reads the request, calls the service, sends the response
  views/responses.js                 the JSON shapes every endpoint sends back
  middleware/errorHandler.js         all thrown errors become JSON responses
  services/shoppingService.js        invokes the agent and appends verified search URLs
  services/agent.js                  registers the catalogue tools and the Tavily tool
  services/tools.js                  exposes lookup, filtering, stock checks and bundle totals
  services/search-tool.js            wraps Tavily for external research
  services/prompt.js                 system prompt: when to use each tool, how to report evidence
  services/aiText.js                 helpers that read text and source URLs out of agent results
  services/agent-utils.js            agent message/limit helpers
  models/data.js                     the fictional product catalogue (pure data)
  models/domain.js                   the catalogue rules in plain JavaScript
```

The LLM client itself is not in this folder: `server.js` builds it with
`createLLM(loadLLMConfig())` from `../../shared/llm.js`, configured by the
root `.env`. A request flows one way: **routes -> controller -> service ->
model -> view**.
Read `models/data.js` and `models/domain.js` first, then inspect
`services/tools.js` and `services/search-tool.js` to see how the agent gets
access to internal and external information.

## Tests and manual requests

```bash
npm test
```

Tests cover RAM parsing, inclusive price filters, product search, stock, bundle totals, source URL extraction and API/service behaviour. Use `requests/acceptance-cases.http` for internal lookup, price limits, stock, online comparison and general questions.

For submission, run at least five API requests. Capture screenshots and terminal logs showing which internal tools ran. For an external comparison, capture the real Tavily tool execution and returned source URLs. Also verify that an internal-only question does not call Tavily.

## Code quality

The catalogue and filter rules are deterministic JavaScript functions. LangChain tools are thin adapters around those functions. Tavily is kept separate from the internal catalogue so external information cannot be mistaken for store inventory. Dependencies are injected where practical so tests can use fakes.

Run `npm run format` to apply this project's Prettier style. Use `npm run format:check` to check formatting without changing files.

## Provider note

The course guide demonstrates Gemini. This version uses OpenAI through LangChain, as requested. Confirm that provider substitution is accepted if the provider is graded.
