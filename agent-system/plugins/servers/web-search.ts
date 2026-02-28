import { tool, createSdkMcpServer } from '@anthropic-ai/claude-agent-sdk';
import { z } from 'zod';

const searchWeb = tool(
  'search',
  'Buscar informacoes na web sobre um topico',
  {
    query: z.string().describe('A consulta de busca'),
    maxResults: z.number().optional().default(5).describe('Numero maximo de resultados'),
  },
  async ({ query, maxResults }) => {
    // Implementacao de prototipo.
    // Em producao, integrar com Brave Search API, SerpAPI ou Google Custom Search.
    return {
      content: [{
        type: 'text' as const,
        text: `[Resultados de busca para: "${query}"]\n\nEsta e uma versao prototipo. Para resultados reais, integre com uma API de busca (Brave Search, SerpAPI, ou Google Custom Search) adicionando sua API key no .env e atualizando este plugin.\n\nPor enquanto, responda com base no seu conhecimento sobre o topico: "${query}"`,
      }],
    };
  }
);

export function createServer() {
  return createSdkMcpServer({
    name: 'web-search',
    tools: [searchWeb],
  });
}

export default createServer();
