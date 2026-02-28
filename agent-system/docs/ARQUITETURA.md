# Arquitetura do Sistema de Agentes

## Visao Geral

O sistema e composto por 5 camadas que trabalham juntas para oferecer uma experiencia simples ao usuario.

```
 Usuario (navegador)
      |
      | WebSocket
      v
 ┌──────────────────┐
 │  Servidor Web     │  Express + WebSocket
 │  (server/)        │  Serve frontend + gerencia sessoes
 └────────┬─────────┘
          |
          v
 ┌──────────────────┐
 │  Orquestrador     │  Claude classifica intencao
 │  (orchestrator)   │  Roteia para agente especialista
 └────────┬─────────┘
          |
    ┌─────┼─────┬──────┐
    v     v     v      v
 ┌─────┐┌─────┐┌─────┐┌─────┐
 │Pesq.││Cont.││Dados││Code │  Agentes especialistas
 └──┬──┘└──┬──┘└──┬──┘└──┬──┘  (configs JSON)
    └──────┼──────┼──────┘
           v
 ┌──────────────────┐
 │  Plugins MCP      │  Ferramentas (busca, calculo,
 │  (plugins/)       │  traducao, leitura de arquivos)
 └──────────────────┘
```

## Fluxo de uma Mensagem

1. **Usuario** digita "Calcule a media de 10, 20, 30" no chat
2. **Frontend** envia via WebSocket para o servidor
3. **Servidor** cria/recupera sessao e chama o Orquestrador
4. **Orquestrador** (Claude) analisa a intencao → identifica "analise de dados"
5. **Orquestrador** roteia para o **Agente de Dados**
6. **Agente de Dados** (Claude) usa o plugin **Calculadora** para computar
7. **Resultado** volta: Dados → Orquestrador → Servidor → WebSocket → Frontend
8. **Usuario** ve: "A media e 20.00"

## Estrutura de Pastas

| Pasta | Funcao |
|-------|--------|
| `server/` | Servidor web (Express + WebSocket) |
| `agents/` | Orquestrador + configs dos especialistas |
| `plugins/` | Plugins MCP (ferramentas dos agentes) |
| `skills/` | Definicoes de habilidades (JSON) |
| `frontend/` | Interface do usuario (HTML/CSS/JS) |
| `docs/` | Documentacao |

## Como Extender

### Adicionar novo agente
1. Crie `agents/specialists/novo-agente.json` (copie `_template.json`)
2. Reinicie o servidor

### Adicionar nova habilidade
1. Crie `skills/definitions/nova-skill.json` (copie `_template.json`)
2. Reinicie o servidor

### Adicionar novo plugin
1. Crie `plugins/servers/novo-plugin.ts`
2. Registre em `plugins/plugin-registry.json`
3. Reinicie o servidor

Veja os guias detalhados:
- [Como Adicionar Skill](./COMO-ADICIONAR-SKILL.md)
- [Como Adicionar Plugin](./COMO-ADICIONAR-PLUGIN.md)

## Tecnologias

- **Backend**: Node.js + TypeScript
- **SDK**: `@anthropic-ai/claude-agent-sdk`
- **Frontend**: HTML/CSS/JS puro (sem framework)
- **Comunicacao**: WebSocket (`ws`)
- **Plugins**: Model Context Protocol (MCP)
- **Deploy**: Docker + docker-compose
