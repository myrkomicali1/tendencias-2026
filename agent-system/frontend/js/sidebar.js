class Sidebar {
  constructor() {
    this.sidebar = document.getElementById('sidebar');
    this.agentsList = document.getElementById('agents-list');
    this.skillsList = document.getElementById('skills-list');
    this.pluginsList = document.getElementById('plugins-list');

    this.toggleBtn = document.getElementById('toggle-sidebar');
    this.closeBtn = document.getElementById('close-sidebar');

    this.toggleBtn.addEventListener('click', () => this.toggle());
    this.closeBtn.addEventListener('click', () => this.hide());

    // Start hidden on mobile
    if (window.innerWidth < 768) {
      this.sidebar.classList.add('hidden');
    }
  }

  toggle() {
    this.sidebar.classList.toggle('hidden');
  }

  hide() {
    this.sidebar.classList.add('hidden');
  }

  async loadAll() {
    await Promise.all([
      this.loadAgents(),
      this.loadSkills(),
      this.loadPlugins(),
    ]);
  }

  async loadAgents() {
    try {
      const resp = await fetch('/api/agents');
      const agents = await resp.json();
      this.renderAgents(agents);
    } catch {
      this.agentsList.innerHTML = '<p class="card-desc">Erro ao carregar agentes.</p>';
    }
  }

  async loadSkills() {
    try {
      const resp = await fetch('/api/skills');
      const skills = await resp.json();
      this.renderSkills(skills);
    } catch {
      this.skillsList.innerHTML = '<p class="card-desc">Erro ao carregar habilidades.</p>';
    }
  }

  async loadPlugins() {
    try {
      const resp = await fetch('/api/plugins');
      const plugins = await resp.json();
      this.renderPlugins(plugins);
    } catch {
      this.pluginsList.innerHTML = '<p class="card-desc">Erro ao carregar plugins.</p>';
    }
  }

  renderAgents(agents) {
    this.agentsList.innerHTML = agents.map(a => `
      <div class="card">
        <div class="card-title">${this.escapeHtml(a.name || a.id)}</div>
        <div class="card-desc">${this.escapeHtml(a.description)}</div>
      </div>
    `).join('');
  }

  renderSkills(skills) {
    this.skillsList.innerHTML = skills.map(s => `
      <div class="card">
        <div class="card-title"><span class="card-icon">${this.getSkillIcon(s.icon)}</span>${this.escapeHtml(s.name)}</div>
        <div class="card-desc">${this.escapeHtml(s.description)}</div>
        ${s.examples ? `<div class="card-examples">${s.examples.slice(0, 2).map(e => this.escapeHtml(e)).join('; ')}</div>` : ''}
      </div>
    `).join('');
  }

  renderPlugins(plugins) {
    this.pluginsList.innerHTML = plugins.map(p => `
      <div class="card">
        <div class="card-title">${this.escapeHtml(p.name)}</div>
        <div class="card-desc">${this.escapeHtml(p.description)}</div>
        <span class="card-status ${p.enabled ? 'active' : 'inactive'}">${p.enabled ? 'Ativo' : 'Inativo'}</span>
      </div>
    `).join('');
  }

  getSkillIcon(icon) {
    const icons = {
      'magnifying-glass': '&#128270;',
      'pencil': '&#9998;',
      'chart': '&#128202;',
      'code': '&#128187;',
      'globe': '&#127760;',
      'document': '&#128196;',
    };
    return icons[icon] || '&#9889;';
  }

  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text || '';
    return div.innerHTML;
  }
}
