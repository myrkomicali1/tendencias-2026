export interface ChatMessage {
  role: 'user' | 'assistant';
  text: string;
  timestamp: number;
  agent?: string;
}

export interface Session {
  id: string;
  history: ChatMessage[];
  createdAt: number;
  lastActiveAt: number;
}

class SessionStoreImpl {
  private sessions: Map<string, Session> = new Map();

  create(id: string): Session {
    const session: Session = {
      id,
      history: [],
      createdAt: Date.now(),
      lastActiveAt: Date.now(),
    };
    this.sessions.set(id, session);
    return session;
  }

  get(id: string): Session | undefined {
    return this.sessions.get(id);
  }

  remove(id: string): void {
    this.sessions.delete(id);
  }

  addUserMessage(sessionId: string, text: string): void {
    const session = this.sessions.get(sessionId);
    if (session) {
      session.history.push({ role: 'user', text, timestamp: Date.now() });
      session.lastActiveAt = Date.now();
    }
  }

  addAssistantMessage(sessionId: string, text: string, agent?: string): void {
    const session = this.sessions.get(sessionId);
    if (session) {
      session.history.push({ role: 'assistant', text, timestamp: Date.now(), agent });
      session.lastActiveAt = Date.now();
    }
  }

  getRecentHistory(sessionId: string, limit: number = 10): string {
    const session = this.sessions.get(sessionId);
    if (!session) return '';
    return session.history
      .slice(-limit)
      .map(m => `${m.role === 'user' ? 'Usuario' : 'Assistente'}: ${m.text}`)
      .join('\n');
  }

  // Cleanup old sessions (call periodically)
  cleanup(maxAgeMs: number = 30 * 60 * 1000): void {
    const now = Date.now();
    for (const [id, session] of this.sessions) {
      if (now - session.lastActiveAt > maxAgeMs) {
        this.sessions.delete(id);
      }
    }
  }
}

export const SessionStore = new SessionStoreImpl();

// Auto-cleanup every 10 minutes
setInterval(() => SessionStore.cleanup(), 10 * 60 * 1000);
