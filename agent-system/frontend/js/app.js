class App {
  constructor() {
    this.chat = new Chat();
    this.sidebar = new Sidebar();
    this.ws = null;
    this.sessionId = null;
    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = 10;
    this.init();
  }

  init() {
    this.connectWebSocket();
    this.setupForm();
    this.sidebar.loadAll();
  }

  connectWebSocket() {
    const protocol = location.protocol === 'https:' ? 'wss:' : 'ws:';
    this.ws = new WebSocket(`${protocol}//${location.host}`);

    this.ws.onopen = () => {
      this.reconnectAttempts = 0;
      this.updateConnectionStatus(true);
      this.chat.setStatus('');
    };

    this.ws.onmessage = (event) => {
      const msg = JSON.parse(event.data);
      this.handleServerMessage(msg);
    };

    this.ws.onclose = () => {
      this.updateConnectionStatus(false);
      this.chat.setStatus('Desconectado. Reconectando...');
      this.scheduleReconnect();
    };

    this.ws.onerror = () => {
      this.updateConnectionStatus(false);
    };
  }

  scheduleReconnect() {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      const delay = Math.min(1000 * Math.pow(2, this.reconnectAttempts), 30000);
      this.reconnectAttempts++;
      setTimeout(() => this.connectWebSocket(), delay);
    } else {
      this.chat.setStatus('Nao foi possivel reconectar. Recarregue a pagina.');
    }
  }

  updateConnectionStatus(connected) {
    const dot = document.getElementById('connection-status');
    dot.className = `status-dot ${connected ? 'connected' : 'disconnected'}`;
    dot.title = connected ? 'Conectado' : 'Desconectado';
  }

  handleServerMessage(msg) {
    switch (msg.type) {
      case 'session_start':
        this.sessionId = msg.sessionId;
        break;

      case 'assistant_text':
        this.chat.appendAssistantText(msg.text, msg.agent);
        break;

      case 'agent_status':
        this.chat.showAgentStatus(msg.text, msg.agent);
        this.chat.setStatus(msg.text);
        break;

      case 'skill_used':
        this.chat.setStatus(`Usando: ${msg.skill}`);
        break;

      case 'done':
        this.chat.finishAssistantMessage();
        this.chat.setStatus('');
        this.chat.setInputEnabled(true);
        break;

      case 'error':
        this.chat.finishAssistantMessage();
        this.chat.showError(msg.text);
        this.chat.setStatus('');
        this.chat.setInputEnabled(true);
        break;
    }
  }

  setupForm() {
    const form = document.getElementById('chat-form');
    const input = document.getElementById('user-input');

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const text = input.value.trim();
      if (!text) return;

      if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
        this.chat.showError('Sem conexao com o servidor. Aguarde a reconexao.');
        return;
      }

      this.chat.addUserMessage(text);
      this.chat.setInputEnabled(false);
      this.chat.setStatus('Processando...');

      this.ws.send(JSON.stringify({
        type: 'message',
        text,
        sessionId: this.sessionId,
      }));

      input.value = '';
    });
  }
}

document.addEventListener('DOMContentLoaded', () => new App());
