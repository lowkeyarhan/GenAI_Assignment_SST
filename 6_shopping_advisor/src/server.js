import { createApp } from './app.js';
import { createShoppingService } from './services/shoppingService.js';
import { createShoppingController } from './controllers/shoppingController.js';
import { createShoppingRoutes } from './routes/shoppingRoutes.js';
import { createLLM, loadLLMConfig, loadRootEnv, requireEnv } from '../../shared/llm.js';

loadRootEnv();
requireEnv('TAVILY_API_KEY', 'Add it to the root .env (see the root .env.example).');

const DEFAULT_PORT = 3006;
const port = Number(process.env.PORT ?? DEFAULT_PORT);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('PORT must be an integer between 1 and 65535.');
}

const model = createLLM(loadLLMConfig());
const service = createShoppingService({ model });
const controller = createShoppingController({ service });
const routes = createShoppingRoutes({ controller });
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
