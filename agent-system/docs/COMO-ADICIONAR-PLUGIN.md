# Como Adicionar um Novo Plugin

Plugins adicionam **ferramentas** que os agentes podem usar. Criar um plugin requer conhecimento basico de TypeScript.

## Passo a Passo

### 1. Crie o arquivo do plugin

Crie um novo arquivo `.ts` em `plugins/servers/`. Use um plugin existente como referencia (ex: `calculator.ts`).

### 2. Defina as ferramentas

```typescript
import { tool, createSdkMcpServer } from '@anthropic-ai/claude-agent-sdk';
import { z } from 'zod';

// Defina cada ferramenta
const minhaFerramenta = tool(
  'nome_da_ferramenta',            // ID unico
  'Descricao do que a ferramenta faz',  // Descricao
  {
    // Parametros (usando zod para validacao)
    parametro1: z.string().describe('O que esse parametro faz'),
    parametro2: z.number().optional().describe('Parametro opcional'),
  },
  async ({ parametro1, parametro2 }) => {
    // Logica da ferramenta aqui
    const resultado = `Processado: ${parametro1}`;

    return {
      content: [{
        type: 'text' as const,
        text: resultado,
      }],
    };
  }
);

// Exporte o servidor MCP
export function createServer() {
  return createSdkMcpServer({
    name: 'meu-plugin',
    tools: [minhaFerramenta],
  });
}

export default createServer();
```

### 3. Registre o plugin

Adicione uma entrada em `plugins/plugin-registry.json`:

```json
{
  "id": "meu-plugin",
  "name": "Meu Plugin",
  "description": "Descricao do que o plugin faz",
  "type": "sdk",
  "module": "meu-plugin.ts",
  "enabled": true
}
```

### 4. Conecte ao agente

Adicione o ID do plugin no arquivo de configuracao do agente que vai usa-lo.
Por exemplo, em `agents/specialists/research.json`:

```json
{
  "plugins": ["web-search", "meu-plugin"]
}
```

### 5. Reinicie o servidor

```bash
npm run dev
```

## Tipos de Plugin

| Tipo | Descricao | Quando usar |
|------|-----------|-------------|
| `sdk` | Roda dentro do processo Node.js | Maioria dos casos |
| `stdio` | Processo externo via stdin/stdout | Ferramentas CLI externas |
| `http` | Servidor remoto via HTTP | APIs externas |

## Exemplo: Plugin stdio (ferramenta externa)

```json
{
  "id": "my-cli-tool",
  "name": "Ferramenta CLI",
  "description": "Usa uma ferramenta de linha de comando",
  "type": "stdio",
  "command": "npx",
  "args": ["-y", "@some/mcp-server"],
  "enabled": true
}
```

## Boas Praticas

1. Sempre retorne mensagens claras em portugues
2. Use `isError: true` no retorno quando algo der errado
3. Valide os parametros de entrada com `zod`
4. Nao exponha dados sensiveis nos retornos
5. Mantenha as ferramentas focadas (uma funcao por ferramenta)
