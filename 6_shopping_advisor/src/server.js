import { loadConfig } from './config.js';
import { createModel } from './services/aiModel.js';
import { createApp } from './app.js';
import { createShoppingService } from './services/shoppingService.js';
import { createShoppingController } from './controllers/shoppingController.js';
import { createShoppingRoutes } from './routes/shoppingRoutes.js';

// Build reusable dependencies once, instead of recreating them for each request.
const config = loadConfig();
const model = createModel(config);
const service = createShoppingService({ model });
const controller = createShoppingController({ service });
const routes = createShoppingRoutes({ controller });
const app = createApp({ routes });

const server = app.listen(config.port, () => {
  console.info(`Server listening on http://localhost:${config.port}`);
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
