# Evidence checklist

Capture real evidence after configuring `.env` and running this project:

1. Save a successful API response in `evidence/screenshots/`.
2. Save an invalid-input response in `evidence/screenshots/`.
3. For agent assignments, save terminal output showing actual tool executions.
4. Run `npm test` and keep the real output in `evidence/test-run.txt`.
5. Never include API keys, authorization headers, or personal information.

The existing `test-run.txt` records offline tests only. It does not claim that live OpenAI or Tavily requests were made.
