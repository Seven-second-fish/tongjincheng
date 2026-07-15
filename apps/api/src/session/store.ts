import type { ChatMessage } from '../llm/client.js';

const sessions = new Map<string, ChatMessage[]>();

export function getSession(sessionId: string): ChatMessage[] {
  if (!sessions.has(sessionId)) {
    sessions.set(sessionId, []);
  }
  return sessions.get(sessionId)!;
}

export function appendMessage(sessionId: string, message: ChatMessage) {
  getSession(sessionId).push(message);
}

export function clearSessions() {
  sessions.clear();
}
