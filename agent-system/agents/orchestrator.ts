import { query } from '@anthropic-ai/claude-agent-sdk';
import { SessionStore } from '../server/session-store.js';
import { runSpecialistAgent } from './agent-runner.js';
import type { ServerMessage, AppContext } from '../server/websocket.js';

export async function* runOrchestrator(
  userMessage: string,
  sessionId: string,
  context: AppContext
): AsyncGenerator<ServerMessage> {
  const agentList = context.agentLoader.getAgentList();
  const skillsSummary = context.skillRegistry.getSummary();
  const recentHistory = SessionStore.getRecentHistory(sessionId, 8);

  const agentDescriptions = agentList
    .map(a => `- "${a.id}": ${a.description}`)
    .join('\n');

  const systemPrompt = `Voce e um orquestrador inteligente de agentes de IA. Voce recebe mensagens de usuarios brasileiros em portugues (pt-BR).

Seu trabalho:
1. Entender a intencao do usuario
2. Decidir se deve responder diretamente ou delegar para um agente especialista
3. Se delegar, formular uma tarefa clara para o agente

## Agentes disponiveis:
${agentDescriptions}

## Habilidades disponiveis:
${skillsSummary}

## Historico recente:
${recentHistory || '(nenhum)'}

## REGRAS IMPORTANTES:
- Sempre responda em portugues (pt-BR)
- Para saudacoes, perguntas simples, esclarecimentos e conversas gerais, responda diretamente voce mesmo
- Para tarefas que requerem um especialista, indique qual agente deve ser usado escrevendo na PRIMEIRA LINHA da sua resposta: [AGENT:id_do_agente]
- Depois da indicacao do agente, escreva a tarefa clara para o agente na segunda linha: [TASK:descricao da tarefa]
- Se nao entender o pedido, peca esclarecimento de forma amigavel
- Seja acessivel, amigavel e use linguagem simples
- Nunca mencione que voce e um "orquestrador" ou que esta "roteando" - para o usuario voce e apenas "seu assistente"`;

  try {
    const stream = query({
      prompt: userMessage,
      options: {
        model: process.env.DEFAULT_MODEL || 'claude-sonnet-4-20250514',
        systemPrompt,
        maxTurns: 3,
        allowedTools: [],
        permissionMode: 'bypassPermissions',
      },
    });

    let fullResponse = '';

    for await (const message of stream) {
      if (message.type === 'assistant') {
        const content = message.message?.content;
        if (content) {
          for (const block of content) {
            if (block.type === 'text' && block.text) {
              fullResponse += block.text;
            }
          }
        }
      }
    }

    // Check if orchestrator wants to delegate to a specialist
    const agentMatch = fullResponse.match(/^\[AGENT:(\w+)\]/);
    const taskMatch = fullResponse.match(/\[TASK:([^\]]+)\]/);

    if (agentMatch && taskMatch) {
      const agentId = agentMatch[1];
      const task = taskMatch[1];
      const agentConfig = context.agentLoader.getAgent(agentId);

      if (agentConfig) {
        yield {
          type: 'agent_status',
          agent: agentId,
          text: `Encaminhando para ${agentConfig.name}...`,
        };

        try {
          const specialistResponse = await runSpecialistAgent(agentId, task, undefined, context);
          yield {
            type: 'assistant_text',
            text: specialistResponse,
            agent: agentId,
          };
          SessionStore.addAssistantMessage(sessionId, specialistResponse, agentId);
        } catch (err) {
          console.error(`[orchestrator] Erro no agente ${agentId}:`, err);
          yield {
            type: 'assistant_text',
            text: 'Desculpe, tive um problema ao processar sua solicitacao. Pode tentar novamente?',
          };
        }
      } else {
        // Agent not found, return the raw response minus the tags
        const cleanResponse = fullResponse
          .replace(/^\[AGENT:\w+\]\n?/, '')
          .replace(/\[TASK:[^\]]+\]\n?/, '')
          .trim();
        yield { type: 'assistant_text', text: cleanResponse || fullResponse };
        SessionStore.addAssistantMessage(sessionId, cleanResponse || fullResponse);
      }
    } else {
      // Direct response from orchestrator
      const cleanResponse = fullResponse
        .replace(/^\[AGENT:\w+\]\n?/, '')
        .replace(/\[TASK:[^\]]+\]\n?/, '')
        .trim();
      yield { type: 'assistant_text', text: cleanResponse || fullResponse };
      SessionStore.addAssistantMessage(sessionId, cleanResponse || fullResponse);
    }
  } catch (err) {
    console.error('[orchestrator] Erro:', err);
    yield {
      type: 'error',
      text: 'Desculpe, ocorreu um erro interno. Tente novamente em alguns segundos.',
    };
  }
}
