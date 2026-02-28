import { readFile } from 'fs/promises';
import { join } from 'path';

export interface PluginDefinition {
  id: string;
  name: string;
  description: string;
  type: 'sdk' | 'stdio' | 'http';
  module?: string;
  command?: string;
  args?: string[];
  url?: string;
  enabled: boolean;
}

export class PluginManager {
  private plugins: Map<string, PluginDefinition> = new Map();
  private servers: Map<string, any> = new Map();
  private rootDir: string;

  constructor(rootDir: string) {
    this.rootDir = rootDir;
  }

  async initialize(): Promise<void> {
    const registryPath = join(this.rootDir, 'plugins', 'plugin-registry.json');
    let registry: PluginDefinition[];

    try {
      const raw = await readFile(registryPath, 'utf-8');
      registry = JSON.parse(raw);
    } catch {
      console.warn('[plugin-manager] Registro de plugins nao encontrado');
      return;
    }

    for (const plugin of registry) {
      this.plugins.set(plugin.id, plugin);
      if (plugin.enabled) {
        await this.loadPlugin(plugin);
      }
    }
  }

  private async loadPlugin(plugin: PluginDefinition): Promise<void> {
    try {
      if (plugin.type === 'sdk' && plugin.module) {
        const modulePath = join(this.rootDir, 'plugins', 'servers', plugin.module);
        const mod = await import(modulePath);
        const server = mod.default || mod.createServer?.();
        if (server) {
          this.servers.set(plugin.id, server);
          console.log(`[plugin-manager] Plugin carregado: ${plugin.name}`);
        }
      } else if (plugin.type === 'stdio' && plugin.command) {
        this.servers.set(plugin.id, {
          type: 'stdio' as const,
          command: plugin.command,
          args: plugin.args || [],
        });
        console.log(`[plugin-manager] Plugin stdio registrado: ${plugin.name}`);
      } else if (plugin.type === 'http' && plugin.url) {
        this.servers.set(plugin.id, {
          type: 'http' as const,
          url: plugin.url,
        });
        console.log(`[plugin-manager] Plugin http registrado: ${plugin.name}`);
      }
    } catch (err) {
      console.warn(`[plugin-manager] Erro ao carregar plugin ${plugin.id}:`, err);
    }
  }

  getServersForAgent(pluginIds: string[]): Record<string, any> {
    const result: Record<string, any> = {};
    for (const id of pluginIds) {
      const server = this.servers.get(id);
      if (server) {
        result[id] = server;
      }
    }
    return result;
  }

  getPluginList(): PluginDefinition[] {
    return Array.from(this.plugins.values());
  }

  isPluginLoaded(id: string): boolean {
    return this.servers.has(id);
  }
}
