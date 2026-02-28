import { tool, createSdkMcpServer } from '@anthropic-ai/claude-agent-sdk';
import { z } from 'zod';
import { readFile, stat } from 'fs/promises';
import { resolve, extname } from 'path';

const ALLOWED_EXTENSIONS = new Set([
  '.txt', '.md', '.json', '.csv', '.xml', '.html',
  '.js', '.ts', '.py', '.css', '.yml', '.yaml',
  '.env.example', '.gitignore', '.log',
]);

const MAX_FILE_SIZE = 1024 * 1024; // 1MB

const readTextFile = tool(
  'read_file',
  'Ler o conteudo de um arquivo de texto',
  {
    path: z.string().describe('Caminho do arquivo para ler'),
  },
  async ({ path: filePath }) => {
    try {
      const resolved = resolve(filePath);
      const ext = extname(resolved).toLowerCase();

      if (!ALLOWED_EXTENSIONS.has(ext) && ext !== '') {
        return {
          content: [{
            type: 'text' as const,
            text: `Tipo de arquivo nao suportado: ${ext}. Tipos permitidos: ${Array.from(ALLOWED_EXTENSIONS).join(', ')}`,
          }],
          isError: true,
        };
      }

      const fileStats = await stat(resolved);
      if (fileStats.size > MAX_FILE_SIZE) {
        return {
          content: [{
            type: 'text' as const,
            text: `Arquivo muito grande (${(fileStats.size / 1024).toFixed(0)}KB). Limite: ${MAX_FILE_SIZE / 1024}KB.`,
          }],
          isError: true,
        };
      }

      const content = await readFile(resolved, 'utf-8');
      return {
        content: [{
          type: 'text' as const,
          text: `Conteudo de ${filePath} (${fileStats.size} bytes):\n\n${content}`,
        }],
      };
    } catch (err: any) {
      return {
        content: [{
          type: 'text' as const,
          text: `Erro ao ler arquivo "${filePath}": ${err.message}`,
        }],
        isError: true,
      };
    }
  }
);

export function createServer() {
  return createSdkMcpServer({
    name: 'file-reader',
    tools: [readTextFile],
  });
}

export default createServer();
