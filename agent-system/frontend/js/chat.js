class Chat {
  constructor() {
    this.messagesEl = document.getElementById('messages');
    this.statusBar = document.getElementById('status-bar');
    this.inputEl = document.getElementById('user-input');
    this.sendBtn = document.getElementById('send-btn');
    this.currentAssistantEl = null;
    this.currentTextEl = null;
  }

  addUserMessage(text) {
    const div = document.createElement('div');
    div.className = 'message user';
    div.innerHTML = `<div class="message-content"><p>${this.escapeHtml(text)}</p></div>`;
    this.messagesEl.appendChild(div);
    this.scrollToBottom();
  }

  appendAssistantText(text, agent) {
    if (!this.currentAssistantEl) {
      this.currentAssistantEl = document.createElement('div');
      this.currentAssistantEl.className = 'message assistant';

      const content = document.createElement('div');
      content.className = 'message-content';

      if (agent) {
        const label = document.createElement('div');
        label.className = 'agent-label';
        label.textContent = this.getAgentDisplayName(agent);
        content.appendChild(label);
      }

      this.currentTextEl = document.createElement('p');
      content.appendChild(this.currentTextEl);
      this.currentAssistantEl.appendChild(content);
      this.messagesEl.appendChild(this.currentAssistantEl);
    }

    this.currentTextEl.textContent += text;
    this.scrollToBottom();
  }

  finishAssistantMessage() {
    if (this.currentTextEl) {
      // Convert markdown-like formatting
      this.currentTextEl.innerHTML = this.formatText(this.currentTextEl.textContent);
    }
    this.currentAssistantEl = null;
    this.currentTextEl = null;
  }

  showAgentStatus(text, agent) {
    const div = document.createElement('div');
    div.className = 'message-status';
    div.textContent = text;
    this.messagesEl.appendChild(div);
    this.scrollToBottom();
  }

  showError(text) {
    const div = document.createElement('div');
    div.className = 'message assistant';
    div.innerHTML = `<div class="message-content" style="border-color: #fca5a5; background: #fef2f2;"><p>${this.escapeHtml(text)}</p></div>`;
    this.messagesEl.appendChild(div);
    this.scrollToBottom();
  }

  setStatus(text) {
    this.statusBar.textContent = text;
  }

  setInputEnabled(enabled) {
    this.inputEl.disabled = !enabled;
    this.sendBtn.disabled = !enabled;
    if (enabled) this.inputEl.focus();
  }

  scrollToBottom() {
    const container = document.getElementById('chat-container');
    container.scrollTop = container.scrollHeight;
  }

  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  formatText(text) {
    let html = this.escapeHtml(text);
    // Code blocks
    html = html.replace(/```(\w*)\n?([\s\S]*?)```/g, '<pre><code>$2</code></pre>');
    // Inline code
    html = html.replace(/`([^`]+)`/g, '<code>$1</code>');
    // Bold
    html = html.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    // Line breaks
    html = html.replace(/\n/g, '<br>');
    return html;
  }

  getAgentDisplayName(agent) {
    const names = {
      research: 'Agente de Pesquisa',
      content: 'Agente de Conteudo',
      data: 'Agente de Dados',
      code: 'Agente de Codigo',
    };
    return names[agent] || agent;
  }
}
