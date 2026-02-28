# Como Adicionar uma Nova Habilidade (Skill)

Adicionar uma nova habilidade ao sistema e simples e **nao requer programacao**.

## Passo a Passo

### 1. Copie o template

Abra a pasta `skills/definitions/` e copie o arquivo `_template.json`.
Renomeie a copia com o nome da sua habilidade (ex: `resumir-documento.json`).

### 2. Preencha os campos

Abra o arquivo e edite os campos:

```json
{
  "id": "resumir-documento",
  "name": "Resumir Documento",
  "description": "Ler e resumir documentos longos em pontos principais",
  "examples": [
    "Resuma esse documento para mim",
    "Faca um resumo executivo desse texto",
    "Quais sao os pontos principais desse artigo?"
  ],
  "agent": "research",
  "plugins": ["file-reader"],
  "instructions": "Leia o documento fornecido e crie um resumo executivo com os pontos principais. Organize em topicos e subtopicos.",
  "category": "Pesquisa",
  "icon": "document"
}
```

### Campos explicados

| Campo | O que e | Exemplo |
|-------|---------|---------|
| `id` | Identificador unico (sem espacos) | `"resumir-documento"` |
| `name` | Nome que aparece na interface | `"Resumir Documento"` |
| `description` | Descricao curta | `"Ler e resumir documentos longos"` |
| `examples` | Frases que o usuario diria (3+) | `["Resuma isso", "Pontos principais"]` |
| `agent` | Qual agente executa (research, content, data, code) | `"research"` |
| `plugins` | Plugins necessarios | `["file-reader"]` ou `[]` |
| `instructions` | Instrucoes detalhadas para o agente | `"Leia e resuma..."` |
| `category` | Categoria na interface | `"Pesquisa"` |
| `icon` | Icone (magnifying-glass, pencil, chart, code, globe, document) | `"document"` |

### 3. Reinicie o servidor

```bash
npm run dev
```

### 4. Pronto!

A nova habilidade aparece automaticamente:
- Na sidebar do dashboard
- O orquestrador sabe como usa-la
- O agente especialista recebe as instrucoes

## Agentes disponiveis

| ID | Nome | Quando usar |
|----|------|-------------|
| `research` | Agente de Pesquisa | Busca, analise, relatorios |
| `content` | Agente de Conteudo | Escrita, traducao, formatacao |
| `data` | Agente de Dados | Calculos, estatisticas, analises |
| `code` | Agente de Codigo | Programacao, scripts, debugging |

## Plugins disponiveis

| ID | Nome | Quando usar |
|----|------|-------------|
| `web-search` | Pesquisa Web | Buscar informacoes online |
| `calculator` | Calculadora | Calculos e estatisticas |
| `translator` | Tradutor | Traducao de textos |
| `file-reader` | Leitor de Arquivos | Ler arquivos de texto |
