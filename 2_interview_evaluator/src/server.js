import { createApp } from './app.js';
import { createInterviewService } from './services/interviewService.js';
import { createInterviewController } from './controllers/interviewController.js';
import { createInterviewRoutes } from './routes/interviewRoutes.js';
import { createLLM, loadLLMConfig, loadRootEnv } from '../../shared/llm.js';

loadRootEnv();

const DEFAULT_PORT = 3002;
const port = Number(process.env.PORT ?? DEFAULT_PORT);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('PORT must be an integer between 1 and 65535.');
}

const model = createLLM(loadLLMConfig());
const service = createInterviewService({ model });
const controller = createInterviewController({ service });
const routes = createInterviewRoutes({ controller });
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
