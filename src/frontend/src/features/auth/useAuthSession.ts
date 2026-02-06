import { useState } from 'react';

interface ConversationInfo {
  principal: string;
  username: string;
}

const CURRENT_CHAT_KEY = 'hacker-chat-current';

export function useAuthSession() {
  const [currentChat, setCurrentChatState] = useState<ConversationInfo | null>(() => {
    try {
      const stored = localStorage.getItem(CURRENT_CHAT_KEY);
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });

  const setCurrentChat = (chat: ConversationInfo | null) => {
    setCurrentChatState(chat);
    if (chat) {
      localStorage.setItem(CURRENT_CHAT_KEY, JSON.stringify(chat));
    } else {
      localStorage.removeItem(CURRENT_CHAT_KEY);
    }
  };

  const clearSession = () => {
    localStorage.removeItem(CURRENT_CHAT_KEY);
    setCurrentChatState(null);
  };

  return {
    currentChat,
    setCurrentChat,
    clearSession,
  };
}
