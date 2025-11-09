'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { UserTokenBalance, TokenUsage } from '@/types';

interface TokenContextType {
  balance: number;
  usageHistory: TokenUsage[];
  addUsage: (usage: Omit<TokenUsage, 'timestamp'>) => void;
  addTokens: (amount: number) => void;
  estimateTokens: (text: string) => number;
}

const TokenContext = createContext<TokenContextType | undefined>(undefined);

export function TokenProvider({ children }: { children: React.ReactNode }) {
  const [balance, setBalance] = useState(10000);
  const [usageHistory, setUsageHistory] = useState<TokenUsage[]>([]);

  useEffect(() => {
    const stored = localStorage.getItem('tokenBalance');
    if (stored) {
      const data: UserTokenBalance = JSON.parse(stored);
      setBalance(data.balance);
      setUsageHistory(data.usageHistory.map(u => ({
        ...u,
        timestamp: new Date(u.timestamp),
      })));
    }
  }, []);

  const addUsage = (usage: Omit<TokenUsage, 'timestamp'>) => {
    const newUsage: TokenUsage = {
      ...usage,
      timestamp: new Date(),
    };
    const updatedHistory = [...usageHistory, newUsage];
    const newBalance = balance - usage.tokens;
    
    setBalance(newBalance);
    setUsageHistory(updatedHistory);
    
    localStorage.setItem('tokenBalance', JSON.stringify({
      balance: newBalance,
      usageHistory: updatedHistory,
    }));
  };

  const addTokens = (amount: number) => {
    const newBalance = balance + amount;
    setBalance(newBalance);
    localStorage.setItem('tokenBalance', JSON.stringify({
      balance: newBalance,
      usageHistory,
    }));
  };

  const estimateTokens = (text: string) => {
    // Rough estimation: ~4 characters per token
    return Math.ceil(text.length / 4);
  };

  return (
    <TokenContext.Provider value={{ balance, usageHistory, addUsage, addTokens, estimateTokens }}>
      {children}
    </TokenContext.Provider>
  );
}

export function useTokens() {
  const context = useContext(TokenContext);
  if (!context) throw new Error('useTokens must be used within TokenProvider');
  return context;
}
