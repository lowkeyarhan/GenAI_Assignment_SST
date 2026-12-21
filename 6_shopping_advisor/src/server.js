import { createApp } from '../../shared/app.js';
import { createController } from '../../shared/controller.js';
import { createRoutes } from '../../shared/routes.js';
import { resolvePort, startServer } from '../../shared/httpServer.js';
import { createLLM, loadLLMConfig, loadRootEnv, requireEnv } from '../../shared/llm.js';
import { createShoppingService } from './services/shoppingService.js';

loadRootEnv();
requireEnv('TAVILY_API_KEY', 'Add it to the root .env (see the root .env.example).');

const model = createLLM(loadLLMConfig());
const service = createShoppingService({ model });
const controller = createController({ service });
const routes = createRoutes({ controller, path: '/shopping/chat' });
const app = createApp({ routes });

startServer(app, resolvePort(3006));
