import { createApp } from './app.js';
import { createHelpdeskService } from './services/helpdeskService.js';
import { createHelpdeskController } from './controllers/helpdeskController.js';
import { createHelpdeskRoutes } from './routes/helpdeskRoutes.js';
import { createLLM, loadLLMConfig, loadRootEnv } from '../../shared/llm.js';

loadRootEnv();

const DEFAULT_PORT = 3004;
const port = Number(process.env.PORT ?? DEFAULT_PORT);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('PORT must be an integer between 1 and 65535.');
}

const model = createLLM(loadLLMConfig());
const service = createHelpdeskService({ model });
const controller = createHelpdeskController({ service });
const routes = createHelpdeskRoutes({ controller });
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
