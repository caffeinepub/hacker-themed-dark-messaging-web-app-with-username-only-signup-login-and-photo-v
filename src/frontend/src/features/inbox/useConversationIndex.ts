import { useState, useEffect } from 'react';
import { useInternetIdentity } from '../../hooks/useInternetIdentity';

interface ConversationInfo {
  principal: string;
  username: string;
}

const CONVERSATIONS_KEY = 'hacker-chat-conversations';

export function useConversationIndex() {
  const { identity } = useInternetIdentity();
  const userKey = identity ? `${CONVERSATIONS_KEY}-${identity.getPrincipal().toString()}` : null;

  const [conversations, setConversations] = useState<ConversationInfo[]>(() => {
    if (!userKey) return [];
    try {
      const stored = localStorage.getItem(userKey);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    if (userKey) {
      localStorage.setItem(userKey, JSON.stringify(conversations));
    }
  }, [conversations, userKey]);

  const addConversation = (conv: ConversationInfo) => {
    setConversations((prev) => {
      const exists = prev.find((c) => c.principal === conv.principal);
      if (exists) return prev;
      return [conv, ...prev];
    });
  };

  const removeConversation = (principal: string) => {
    setConversations((prev) => prev.filter((c) => c.principal !== principal));
  };

  return {
    conversations,
    addConversation,
    removeConversation,
  };
}
