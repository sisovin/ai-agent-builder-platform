'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { Conversation, Message } from '@/types';

interface ConversationContextType {
  conversations: Conversation[];
  currentConversation: Conversation | null;
  createConversation: (agentId: string, title?: string) => Conversation;
  addMessage: (conversationId: string, message: Omit<Message, 'id' | 'timestamp'>) => void;
  switchConversation: (conversationId: string) => void;
  deleteConversation: (conversationId: string) => void;
  forkConversation: (conversationId: string, fromMessageId: string) => void;
}

const ConversationContext = createContext<ConversationContextType | undefined>(undefined);

export function ConversationProvider({ children }: { children: React.ReactNode }) {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [currentConversation, setCurrentConversation] = useState<Conversation | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem('conversations');
    if (stored) {
      const parsed = JSON.parse(stored);
      setConversations(parsed.map((c: any) => ({
        ...c,
        createdAt: new Date(c.createdAt),
        updatedAt: new Date(c.updatedAt),
        messages: c.messages.map((m: any) => ({
          ...m,
          timestamp: new Date(m.timestamp),
        })),
      })));
    }
  }, []);

  const createConversation = (agentId: string, title?: string): Conversation => {
    const newConversation: Conversation = {
      id: Date.now().toString(),
      agentId,
      title: title || `New Conversation ${conversations.length + 1}`,
      messages: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    const updated = [...conversations, newConversation];
    setConversations(updated);
    setCurrentConversation(newConversation);
    localStorage.setItem('conversations', JSON.stringify(updated));
    return newConversation;
  };

  const addMessage = (conversationId: string, messageData: Omit<Message, 'id' | 'timestamp'>) => {
    const newMessage: Message = {
      ...messageData,
      id: Date.now().toString(),
      timestamp: new Date(),
    };
    
    const updated = conversations.map(conv =>
      conv.id === conversationId
        ? {
            ...conv,
            messages: [...conv.messages, newMessage],
            updatedAt: new Date(),
          }
        : conv
    );
    
    setConversations(updated);
    if (currentConversation?.id === conversationId) {
      setCurrentConversation(updated.find(c => c.id === conversationId) || null);
    }
    localStorage.setItem('conversations', JSON.stringify(updated));
  };

  const switchConversation = (conversationId: string) => {
    const conv = conversations.find(c => c.id === conversationId);
    setCurrentConversation(conv || null);
  };

  const deleteConversation = (conversationId: string) => {
    const updated = conversations.filter(c => c.id !== conversationId);
    setConversations(updated);
    if (currentConversation?.id === conversationId) {
      setCurrentConversation(null);
    }
    localStorage.setItem('conversations', JSON.stringify(updated));
  };

  const forkConversation = (conversationId: string, fromMessageId: string) => {
    const conv = conversations.find(c => c.id === conversationId);
    if (!conv) return;

    const messageIndex = conv.messages.findIndex(m => m.id === fromMessageId);
    const forkedMessages = conv.messages.slice(0, messageIndex + 1);

    const newConversation: Conversation = {
      id: Date.now().toString(),
      agentId: conv.agentId,
      title: `${conv.title} (Fork)`,
      messages: forkedMessages,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const updated = [...conversations, newConversation];
    setConversations(updated);
    setCurrentConversation(newConversation);
    localStorage.setItem('conversations', JSON.stringify(updated));
  };

  return (
    <ConversationContext.Provider
      value={{
        conversations,
        currentConversation,
        createConversation,
        addMessage,
        switchConversation,
        deleteConversation,
        forkConversation,
      }}
    >
      {children}
    </ConversationContext.Provider>
  );
}

export function useConversations() {
  const context = useContext(ConversationContext);
  if (!context) throw new Error('useConversations must be used within ConversationProvider');
  return context;
}
