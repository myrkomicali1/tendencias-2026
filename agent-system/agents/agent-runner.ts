import { query } from '@anthropic-ai/claude-agent-sdk';
import type { AppContext } from '../server/websocket.js';

const MODEL_MAP: Record<string, string> = {
  sonnet: 'claude-sonnet-4-20250514',
  opus: 'claude-opus-4-20250514',
  haiku: 'claude-haiku-4-5-20251001',
};

export async function runSpecialistAgent(
  agentId: string,
  task: string,
  skillIds: string[] | undefined,
  context: AppContext
): Promise<string> {
  const config = context.agentLoader.getAgent(agentId);
  if (!config) {
    return `Agente "${agentId}" nao encontrado.`;
  }

  // Build MCP servers for this agent's plugins
  const mcpServers = context.pluginManager.getServersForAgent(config.plugins);

  // Build skill instructions
  const skills = skillIds || config.skills;
  const skillInstructions = context.skillRegistry.getInstructionsForSkills(skills);

  const systemPrompt = `${config.systemPrompt}

${skillInstructions ? `## Habilidades disponiveis para esta tarefa:\n${skillInstructions}\n` : ''}
## REGRAS:
- Sempre responda em portugues (pt-BR)
- Seja claro, organizado e acessivel
- Use formatacao (listas, negrito, codigo) quando apropriado`;

  const model = MODEL_MAP[config.model] || MODEL_MAP.sonnet;

  try {
    const stream = query({
      prompt: task,
      options: {
        model,
        systemPrompt,
        maxTurns: config.maxTurns || 5,
        mcpServers,
        allowedTools: config.allowedTools || [],
        permissionMode: 'bypassPermissions',
      },
    });

    let result = '';

    for await (const message of stream) {
      if (message.type === 'assistant') {
        const content = message.message?.content;
        if (content) {
          for (const block of content) {
            if (block.type === 'text' && block.text) {
              result += block.text;
            }
          }
        }
      }
    }

    return result || 'Nao foi possivel completar a tarefa. Tente reformular seu pedido.';
  } catch (err) {
    console.error(`[agent-runner] Erro no agente ${agentId}:`, err);
    return 'Desculpe, ocorreu um erro ao processar sua solicitacao.';
  }
}
