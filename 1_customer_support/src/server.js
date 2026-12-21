import { createApp } from './app.js';
import { createSupportService } from './services/supportService.js';
import { createSupportController } from './controllers/supportController.js';
import { createSupportRoutes } from './routes/supportRoutes.js';
import { createLLM, loadLLMConfig, loadRootEnv } from '../../shared/llm.js';

// One .env at the repo root configures the LLM for every project.
loadRootEnv();

const DEFAULT_PORT = 3001;
const port = Number(process.env.PORT ?? DEFAULT_PORT);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('PORT must be an integer between 1 and 65535.');
}

// Build reusable dependencies once, instead of recreating them for each request.
const model = createLLM(loadLLMConfig());
const service = createSupportService({ model });
const controller = createSupportController({ service });
const routes = createSupportRoutes({ controller });
const app = createApp({ routes });

const server = app.listen(port, () => {
  console.info(`Server listening on http://localhost:${port}`);
});

function shutdown(signal) {
  console.info(`${signal} received. Closing HTTP server...`);
  server.close((error) => {
    if (error) {
      console.error('Failed to close server cleanly:', error.message);
      process.exitCode = 1;
    }
  });
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
