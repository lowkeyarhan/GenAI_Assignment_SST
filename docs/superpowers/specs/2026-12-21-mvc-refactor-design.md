# Design: beginner MVC-lite refactor of all six projects

## Intent

Make every project follow one predictable, beginner-traceable folder structure,
formatted consistently, with a global README and a README per project.
Committed in phases: one commit per project, verified by its tests.

## Why adapted MVC, not literal MVC

These are JSON APIs with no HTML pages, so a literal `views/` of templates
would be empty decoration. Ponytail check: the layers below keep the MVC
names where they mean something real, and refuse fake folders.

## Target structure (identical idea in every project)

```text
src/
  server.js                     entry point: wires everything, then listen()
  app.js                        createApp({ routes }) + global error handler
  config.js                     env loading/validation (unchanged)
  routes/<name>Routes.js        which URL goes to which controller
  controllers/<name>Controller.js  reads request, validates via service,
                                   calls service, sends view response
  views/responses.js            JSON response shapes + asyncRoute helper
  services/<name>Service.js     the use case (LLM / agent call)
  services/aiText.js            helpers that read text out of AI results
  services/aiModel.js           the one ChatOpenAI client (was model.js)
  services/prompt.js            system/user messages for the AI
  services/agent.js             agents only (03-06)
  services/tools.js             LangChain tool wrappers (04-06)
  services/search-tool.js       Tavily tool (03, 06)
  services/agent-utils.js       agent message/limit helpers (03-06)
  models/                       the facts + pure JavaScript logic
    data.js, domain.js          (04, 05, 06: starter data + calculations)
    companyPolicies.js          (01: policy data, moved out of prompt.js)
    rubric.js                   (02: evaluation rubric text)
```

Project 03 has no `models/`: it stores no data, its facts come live from
Tavily search. Its README says so instead of faking a folder.

Request flow, same everywhere:
`routes -> controller -> service -> model (where one exists) -> view`.

## Approaches considered

1. **Adapted MVC-lite (chosen).** As above. One new level of nesting,
   mechanical file moves, tests updated only for import paths.
2. Literal MVC only (models/views/controllers). Forces AI/agent logic into
   controllers or models; bigger, riskier rewrite of projects 03-06.
3. Keep flat `src/`, polish only. Least churn, but not the structure asked for.

## Rules

- No behaviour change: same endpoints, request/response JSON, status codes.
- No shared code between projects; each folder stays independently runnable.
- `npm install`, `prettier`, and `npm test` must pass in each project before
  its commit. Lockfiles get committed (none exist yet).
- Existing uncommitted Prettier formatting (project 06, root README) is kept
  and committed first, untouched.
- Global `README.md` becomes a short index (the 1103-line handoff spec stays
  in git history). Each project README gains the MVC tree + request flow.
