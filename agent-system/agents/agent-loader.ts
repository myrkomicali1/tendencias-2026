import { readdir, readFile } from 'fs/promises';
import { join } from 'path';

export interface AgentConfig {
  id: string;
  name: string;
  description: string;
  systemPrompt: string;
  model: 'sonnet' | 'opus' | 'haiku';
  maxTurns: number;
  skills: string[];
  plugins: string[];
  allowedTools: string[];
}

export class AgentLoader {
  private agents: Map<string, AgentConfig> = new Map();
  private specialistsDir: string;

  constructor(rootDir: string) {
    this.specialistsDir = join(rootDir, 'agents', 'specialists');
  }

  async initialize(): Promise<void> {
    let files: string[];
    try {
      files = await readdir(this.specialistsDir);
    } catch {
      console.warn(`[agent-loader] Diretorio nao encontrado: ${this.specialistsDir}`);
      return;
    }

    for (const file of files) {
      if (file.endsWith('.json') && !file.startsWith('_')) {
        try {
          const raw = await readFile(join(this.specialistsDir, file), 'utf-8');
          const config: AgentConfig = JSON.parse(raw);
          if (config.id) {
            this.agents.set(config.id, config);
          }
        } catch (err) {
          console.warn(`[agent-loader] Erro ao carregar ${file}:`, err);
        }
      }
    }
  }

  getAgent(id: string): AgentConfig | undefined {
    return this.agents.get(id);
  }

  getAgentList(): Array<{ id: string; name: string; description: string }> {
    return Array.from(this.agents.values()).map(a => ({
      id: a.id,
      name: a.name,
      description: a.description,
    }));
  }
}
