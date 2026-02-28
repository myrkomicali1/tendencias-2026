import { WebSocket } from 'ws';
import { IncomingMessage } from 'http';
import { v4 as uuid } from 'uuid';
import { SessionStore } from './session-store.js';
import { runOrchestrator } from '../agents/orchestrator.js';
import type { PluginManager } from '../plugins/plugin-manager.js';
import type { SkillRegistry } from '../skills/skill-registry.js';
import type { AgentLoader } from '../agents/agent-loader.js';

export interface AppContext {
  pluginManager: PluginManager;
  skillRegistry: SkillRegistry;
  agentLoader: AgentLoader;
}

interface ClientMessage {
  type: 'message';
  text: string;
  sessionId?: string;
}

export interface ServerMessage {
  type: 'session_start' | 'assistant_text' | 'agent_status' | 'skill_used' | 'error' | 'done';
  text?: string;
  agent?: string;
  skill?: string;
  sessionId?: string;
}

function send(ws: WebSocket, msg: ServerMessage): void {
  if (ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(msg));
  }
}

export function handleWebSocketConnection(
  ws: WebSocket,
  _req: IncomingMessage,
  context: AppContext
): void {
  const sessionId = uuid();
  SessionStore.create(sessionId);

  send(ws, { type: 'session_start', sessionId });
  console.log(`[ws] Nova sessao: ${sessionId}`);

  ws.on('message', async (raw) => {
    let msg: ClientMessage;
    try {
      msg = JSON.parse(raw.toString());
    } catch {
      send(ws, { type: 'error', text: 'Mensagem invalida.' });
      return;
    }

    if (msg.type !== 'message' || !msg.text?.trim()) {
      send(ws, { type: 'error', text: 'Envie uma mensagem de texto.' });
      return;
    }

    const text = msg.text.trim();
    SessionStore.addUserMessage(sessionId, text);

    try {
      const stream = runOrchestrator(text, sessionId, context);

      for await (const event of stream) {
        send(ws, event);
      }

      send(ws, { type: 'done' });
    } catch (err) {
      console.error(`[ws] Erro na sessao ${sessionId}:`, err);
      send(ws, {
        type: 'error',
        text: 'Desculpe, ocorreu um erro ao processar sua mensagem. Tente novamente.',
      });
    }
  });

  ws.on('close', () => {
    console.log(`[ws] Sessao encerrada: ${sessionId}`);
    SessionStore.remove(sessionId);
  });

  ws.on('error', (err) => {
    console.error(`[ws] Erro no WebSocket ${sessionId}:`, err);
  });
}
