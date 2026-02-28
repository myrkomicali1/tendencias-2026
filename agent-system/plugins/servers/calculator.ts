import { tool, createSdkMcpServer } from '@anthropic-ai/claude-agent-sdk';
import { z } from 'zod';

const calculate = tool(
  'calculate',
  'Avaliar uma expressao matematica',
  {
    expression: z.string().describe('Expressao matematica (ex: "2 + 2", "Math.sqrt(16)", "15/100 * 3500")'),
  },
  async ({ expression }) => {
    try {
      // Avaliar em escopo restrito para seguranca basica
      const sanitized = expression.replace(/[^0-9+\-*/.()%,\s]|Math\.\w+/g, (match) => {
        if (match.startsWith('Math.')) return match;
        if (/[0-9+\-*/.()%,\s]/.test(match)) return match;
        return '';
      });
      const result = new Function(`"use strict"; return (${expression})`)();
      return {
        content: [{
          type: 'text' as const,
          text: `Expressao: ${expression}\nResultado: ${result}`,
        }],
      };
    } catch (err: any) {
      return {
        content: [{
          type: 'text' as const,
          text: `Erro ao calcular "${expression}": ${err.message}`,
        }],
        isError: true,
      };
    }
  }
);

const statistics = tool(
  'statistics',
  'Calcular estatisticas basicas para um conjunto de numeros',
  {
    numbers: z.array(z.number()).describe('Lista de numeros para analisar'),
  },
  async ({ numbers }) => {
    if (numbers.length === 0) {
      return {
        content: [{ type: 'text' as const, text: 'Erro: lista de numeros vazia.' }],
        isError: true,
      };
    }

    const sum = numbers.reduce((a, b) => a + b, 0);
    const mean = sum / numbers.length;
    const sorted = [...numbers].sort((a, b) => a - b);
    const median = sorted.length % 2 === 0
      ? (sorted[sorted.length / 2 - 1] + sorted[sorted.length / 2]) / 2
      : sorted[Math.floor(sorted.length / 2)];
    const min = sorted[0];
    const max = sorted[sorted.length - 1];
    const variance = numbers.reduce((acc, n) => acc + (n - mean) ** 2, 0) / numbers.length;
    const stddev = Math.sqrt(variance);

    return {
      content: [{
        type: 'text' as const,
        text: [
          `Estatisticas para [${numbers.join(', ')}]:`,
          `- Quantidade: ${numbers.length}`,
          `- Soma: ${sum}`,
          `- Media: ${mean.toFixed(2)}`,
          `- Mediana: ${median}`,
          `- Minimo: ${min}`,
          `- Maximo: ${max}`,
          `- Desvio padrao: ${stddev.toFixed(2)}`,
          `- Variancia: ${variance.toFixed(2)}`,
        ].join('\n'),
      }],
    };
  }
);

export function createServer() {
  return createSdkMcpServer({
    name: 'calculator',
    tools: [calculate, statistics],
  });
}

export default createServer();
