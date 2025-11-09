'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { Agent } from '@/types';

interface AgentContextType {
  agents: Agent[];
  addAgent: (agent: Omit<Agent, 'id' | 'createdAt' | 'updatedAt' | 'version'>) => void;
  updateAgent: (id: string, agent: Partial<Agent>) => void;
  deleteAgent: (id: string) => void;
  duplicateAgent: (id: string) => void;
  getAgent: (id: string) => Agent | undefined;
}

const AgentContext = createContext<AgentContextType | undefined>(undefined);

export function AgentProvider({ children }: { children: React.ReactNode }) {
  const [agents, setAgents] = useState<Agent[]>([]);

  useEffect(() => {
    const stored = localStorage.getItem('agents');
    if (stored) {
      const parsed = JSON.parse(stored);
      setAgents(parsed.map((a: any) => ({
        ...a,
        createdAt: new Date(a.createdAt),
        updatedAt: new Date(a.updatedAt),
      })));
    } else {
      // Add default agents
      const defaultAgents: Agent[] = [
        {
          id: '1',
          name: 'General Assistant',
          description: 'A versatile AI assistant for general tasks',
          model: 'gpt-4',
          temperature: 0.7,
          maxTokens: 2000,
          systemPrompt: 'You are a helpful AI assistant.',
          createdAt: new Date(),
          updatedAt: new Date(),
          version: 1,
        },
        {
          id: '2',
          name: 'Code Expert',
          description: 'Specialized in programming and technical questions',
          model: 'gpt-4',
          temperature: 0.3,
          maxTokens: 3000,
          systemPrompt: 'You are an expert programmer. Provide clear, concise code examples.',
          createdAt: new Date(),
          updatedAt: new Date(),
          version: 1,
        },
      ];
      setAgents(defaultAgents);
      localStorage.setItem('agents', JSON.stringify(defaultAgents));
    }
  }, []);

  const addAgent = (agentData: Omit<Agent, 'id' | 'createdAt' | 'updatedAt' | 'version'>) => {
    const newAgent: Agent = {
      ...agentData,
      id: Date.now().toString(),
      createdAt: new Date(),
      updatedAt: new Date(),
      version: 1,
    };
    const updated = [...agents, newAgent];
    setAgents(updated);
    localStorage.setItem('agents', JSON.stringify(updated));
  };

  const updateAgent = (id: string, agentData: Partial<Agent>) => {
    const updated = agents.map(agent =>
      agent.id === id
        ? { ...agent, ...agentData, updatedAt: new Date(), version: agent.version + 1 }
        : agent
    );
    setAgents(updated);
    localStorage.setItem('agents', JSON.stringify(updated));
  };

  const deleteAgent = (id: string) => {
    const updated = agents.filter(agent => agent.id !== id);
    setAgents(updated);
    localStorage.setItem('agents', JSON.stringify(updated));
  };

  const duplicateAgent = (id: string) => {
    const agent = agents.find(a => a.id === id);
    if (agent) {
      const duplicated: Agent = {
        ...agent,
        id: Date.now().toString(),
        name: `${agent.name} (Copy)`,
        createdAt: new Date(),
        updatedAt: new Date(),
        version: 1,
      };
      const updated = [...agents, duplicated];
      setAgents(updated);
      localStorage.setItem('agents', JSON.stringify(updated));
    }
  };

  const getAgent = (id: string) => agents.find(a => a.id === id);

  return (
    <AgentContext.Provider value={{ agents, addAgent, updateAgent, deleteAgent, duplicateAgent, getAgent }}>
      {children}
    </AgentContext.Provider>
  );
}

export function useAgents() {
  const context = useContext(AgentContext);
  if (!context) throw new Error('useAgents must be used within AgentProvider');
  return context;
}
