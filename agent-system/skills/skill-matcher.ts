/**
 * Matcher de intencao por keywords.
 * Usado como hint opcional para o orchestrator.
 * A classificacao final e feita pelo Claude.
 */
export class SkillMatcher {
  private keywordMap: Record<string, string[]> = {
    'pesquisa-web': ['pesquisar', 'buscar', 'procurar', 'encontrar', 'pesquisa', 'investigar', 'descobrir'],
    'criar-conteudo': ['escrever', 'criar', 'redigir', 'texto', 'artigo', 'email', 'post', 'conteudo'],
    'analisar-dados': ['analisar', 'dados', 'numeros', 'estatistica', 'calcular', 'grafico', 'media', 'soma'],
    'gerar-codigo': ['codigo', 'programar', 'python', 'javascript', 'bug', 'script', 'funcao', 'programa'],
    'traduzir': ['traduzir', 'traducao', 'ingles', 'espanhol', 'translate', 'idioma', 'lingua'],
  };

  suggestSkills(userMessage: string): string[] {
    const lower = userMessage.toLowerCase();
    const suggestions: string[] = [];

    for (const [skillId, keywords] of Object.entries(this.keywordMap)) {
      if (keywords.some(kw => lower.includes(kw))) {
        suggestions.push(skillId);
      }
    }

    return suggestions;
  }
}
