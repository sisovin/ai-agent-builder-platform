export interface Agent {
  id: string;
  name: string;
  description: string;
  model: string;
  temperature: number;
  maxTokens: number;
  systemPrompt: string;
  createdAt: Date;
  updatedAt: Date;
  version: number;
}

export interface Conversation {
  id: string;
  agentId: string;
  title: string;
  messages: Message[];
  createdAt: Date;
  updatedAt: Date;
  branches?: ConversationBranch[];
}

export interface ConversationBranch {
  id: string;
  parentMessageId: string;
  messages: Message[];
  createdAt: Date;
}

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  tokenCount?: number;
}

export interface PromptTemplate {
  id: string;
  name: string;
  description: string;
  template: string;
  variables: string[];
  category: string;
}

export interface TokenUsage {
  agentId: string;
  promptType: string;
  tokens: number;
  timestamp: Date;
}

export interface UserTokenBalance {
  balance: number;
  usageHistory: TokenUsage[];
}
