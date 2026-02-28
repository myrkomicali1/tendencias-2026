import { readdir, readFile } from 'fs/promises';
import { join } from 'path';

export interface SkillDefinition {
  id: string;
  name: string;
  description: string;
  examples: string[];
  agent: string;
  plugins: string[];
  instructions: string;
  category: string;
  icon: string;
}

export class SkillRegistry {
  private skills: Map<string, SkillDefinition> = new Map();
  private definitionsDir: string;

  constructor(rootDir: string) {
    this.definitionsDir = join(rootDir, 'skills', 'definitions');
  }

  async initialize(): Promise<void> {
    let files: string[];
    try {
      files = await readdir(this.definitionsDir);
    } catch {
      console.warn(`[skill-registry] Diretorio nao encontrado: ${this.definitionsDir}`);
      return;
    }

    for (const file of files) {
      if (file.endsWith('.json') && !file.startsWith('_')) {
        try {
          const raw = await readFile(join(this.definitionsDir, file), 'utf-8');
          const skill: SkillDefinition = JSON.parse(raw);
          if (skill.id) {
            this.skills.set(skill.id, skill);
          }
        } catch (err) {
          console.warn(`[skill-registry] Erro ao carregar ${file}:`, err);
        }
      }
    }
  }

  getSummary(): string {
    if (this.skills.size === 0) return '(nenhuma habilidade configurada)';
    return Array.from(this.skills.values())
      .map(s => `- ${s.name} (${s.id}): ${s.description}`)
      .join('\n');
  }

  getInstructionsForSkills(skillIds: string[]): string {
    return skillIds
      .map(id => this.skills.get(id))
      .filter((s): s is SkillDefinition => s !== undefined)
      .map(s => `### ${s.name}\n${s.instructions}\nExemplos: ${s.examples.join(', ')}`)
      .join('\n\n');
  }

  getAll(): SkillDefinition[] {
    return Array.from(this.skills.values());
  }

  getSkill(id: string): SkillDefinition | undefined {
    return this.skills.get(id);
  }
}
