import 'dotenv/config';
import express from 'express';
import { createServer } from 'http';
import { WebSocketServer } from 'ws';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { createRoutes } from './routes.js';
import { handleWebSocketConnection } from './websocket.js';
import { PluginManager } from '../plugins/plugin-manager.js';
import { SkillRegistry } from '../skills/skill-registry.js';
import { AgentLoader } from '../agents/agent-loader.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const rootDir = join(__dirname, '..');

const app = express();
const server = createServer(app);
const wss = new WebSocketServer({ server });

// Initialize subsystems
const pluginManager = new PluginManager(rootDir);
const skillRegistry = new SkillRegistry(rootDir);
const agentLoader = new AgentLoader(rootDir);

await pluginManager.initialize();
await skillRegistry.initialize();
await agentLoader.initialize();

console.log(`[init] ${agentLoader.getAgentList().length} agentes carregados`);
console.log(`[init] ${skillRegistry.getAll().length} skills carregadas`);
console.log(`[init] ${pluginManager.getPluginList().filter(p => p.enabled).length} plugins ativos`);

// Serve frontend static files
app.use(express.static(join(rootDir, 'frontend')));
app.use(express.json());

// REST API
app.use('/api', createRoutes(skillRegistry, pluginManager, agentLoader));

// WebSocket connections
wss.on('connection', (ws, req) => {
  handleWebSocketConnection(ws, req, { pluginManager, skillRegistry, agentLoader });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`[server] Assistente IA rodando em http://localhost:${PORT}`);
});
