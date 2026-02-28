import { Router } from 'express';
import type { SkillRegistry } from '../skills/skill-registry.js';
import type { PluginManager } from '../plugins/plugin-manager.js';
import type { AgentLoader } from '../agents/agent-loader.js';

export function createRoutes(
  skillRegistry: SkillRegistry,
  pluginManager: PluginManager,
  agentLoader: AgentLoader
): Router {
  const router = Router();

  router.get('/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  router.get('/skills', (_req, res) => {
    res.json(skillRegistry.getAll());
  });

  router.get('/plugins', (_req, res) => {
    res.json(pluginManager.getPluginList());
  });

  router.get('/agents', (_req, res) => {
    res.json(agentLoader.getAgentList());
  });

  return router;
}
