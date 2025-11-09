'use client';

import React from 'react';
import { AgentProvider } from '@/contexts/AgentContext';
import { TokenProvider } from '@/contexts/TokenContext';
import { ConversationProvider } from '@/contexts/ConversationContext';
import { ThemeProvider } from 'next-themes';

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <TokenProvider>
        <AgentProvider>
          <ConversationProvider>
            {children}
          </ConversationProvider>
        </AgentProvider>
      </TokenProvider>
    </ThemeProvider>
  );
}
