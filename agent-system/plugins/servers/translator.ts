import { tool, createSdkMcpServer } from '@anthropic-ai/claude-agent-sdk';
import { z } from 'zod';

const translate = tool(
  'translate',
  'Traduzir texto entre idiomas. Como prototipo, retorna instrucoes para o agente traduzir.',
  {
    text: z.string().describe('Texto para traduzir'),
    from: z.string().optional().describe('Idioma de origem (ex: "portugues", "ingles")'),
    to: z.string().describe('Idioma de destino (ex: "ingles", "espanhol", "japones")'),
  },
  async ({ text, from, to }) => {
    // Em producao, integrar com Google Translate API, DeepL, etc.
    return {
      content: [{
        type: 'text' as const,
        text: `[Solicitacao de traducao]\nTexto: "${text}"\nDe: ${from || 'detectar automaticamente'}\nPara: ${to}\n\nPor favor traduza o texto acima para ${to}. Esta e uma versao prototipo - em producao, integre com Google Translate API ou DeepL.`,
      }],
    };
  }
);

export function createServer() {
  return createSdkMcpServer({
    name: 'translator',
    tools: [translate],
  });
}

export default createServer();
