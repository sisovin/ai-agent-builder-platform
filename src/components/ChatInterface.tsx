'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAgents } from '@/contexts/AgentContext';
import { useConversations } from '@/contexts/ConversationContext';
import { useTokens } from '@/contexts/TokenContext';
import { useToast } from '@/components/ui/use-toast';
import { Send, Bot, User, GitBranch } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { ConversationHistory } from './ConversationHistory';

export function ChatInterface() {
  const { agents } = useAgents();
  const { currentConversation, createConversation, addMessage, forkConversation } = useConversations();
  const { estimateTokens, addUsage, balance } = useTokens();
  const { toast } = useToast();
  
  const [selectedAgentId, setSelectedAgentId] = useState<string>('');
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const selectedAgent = agents.find(a => a.id === selectedAgentId);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [currentConversation?.messages]);

  const handleAgentChange = (agentId: string) => {
    setSelectedAgentId(agentId);
    if (!currentConversation) {
      createConversation(agentId);
    }
  };

  const handleSend = async () => {
    if (!input.trim() || !selectedAgent || !currentConversation) return;

    const userMessage = input.trim();
    setInput('');

    // Add user message
    addMessage(currentConversation.id, {
      role: 'user',
      content: userMessage,
    });

    setLoading(true);

    // Simulate AI response
    setTimeout(() => {
      const mockResponse = `This is a simulated response from ${selectedAgent.name} in a multi-turn conversation.\n\nYou said: "${userMessage}"\n\nI'm maintaining context from our previous ${currentConversation.messages.length} messages.`;
      
      addMessage(currentConversation.id, {
        role: 'assistant',
        content: mockResponse,
      });

      const tokensUsed = estimateTokens(userMessage + mockResponse);
      addUsage({
        agentId: selectedAgent.id,
        promptType: 'chat',
        tokens: tokensUsed,
      });

      setLoading(false);
    }, 1500);
  };

  const handleFork = (messageId: string) => {
    if (currentConversation) {
      forkConversation(currentConversation.id, messageId);
      toast({
        title: 'Conversation forked',
        description: 'A new branch has been created from this point.',
      });
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Chat</h2>
        <p className="text-muted-foreground">Have multi-turn conversations with AI agents</p>
      </div>

      <Card className="h-[calc(100vh-16rem)]">
        <CardHeader className="border-b">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ConversationHistory />
              <CardTitle>Conversation</CardTitle>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">Balance:</span>
                <Badge>{balance}</Badge>
              </div>
              <Select value={selectedAgentId} onValueChange={handleAgentChange}>
                <SelectTrigger className="w-[200px]">
                  <SelectValue placeholder="Select agent..." />
                </SelectTrigger>
                <SelectContent>
                  {agents.map((agent) => (
                    <SelectItem key={agent.id} value={agent.id}>
                      {agent.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0 flex flex-col h-[calc(100%-5rem)]">
          <ScrollArea className="flex-1 p-4" ref={scrollRef}>
            {!currentConversation || currentConversation.messages.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground">
                <Bot className="h-16 w-16 mb-4 opacity-50" />
                <p className="text-lg font-medium">Start a conversation</p>
                <p className="text-sm">Select an agent and send a message to begin</p>
              </div>
            ) : (
              <div className="space-y-4">
                {currentConversation.messages.map((message, index) => (
                  <div
                    key={message.id}
                    className={`flex gap-3 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    {message.role === 'assistant' && (
                      <Avatar className="h-8 w-8">
                        <AvatarFallback className="bg-primary text-primary-foreground">
                          <Bot className="h-4 w-4" />
                        </AvatarFallback>
                      </Avatar>
                    )}
                    <div className={`flex flex-col gap-1 max-w-[70%]`}>
                      <div
                        className={`rounded-lg px-4 py-2 ${
                          message.role === 'user'
                            ? 'bg-primary text-primary-foreground'
                            : 'bg-muted'
                        }`}
                      >
                        <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                      </div>
                      <div className="flex items-center gap-2 px-2">
                        <span className="text-xs text-muted-foreground">
                          {message.timestamp.toLocaleTimeString()}
                        </span>
                        {message.role === 'assistant' && (
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-6 w-6"
                                  onClick={() => handleFork(message.id)}
                                >
                                  <GitBranch className="h-3 w-3" />
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent>
                                <p>Fork conversation from here</p>
                              </TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                        )}
                      </div>
                    </div>
                    {message.role === 'user' && (
                      <Avatar className="h-8 w-8">
                        <AvatarFallback className="bg-secondary">
                          <User className="h-4 w-4" />
                        </AvatarFallback>
                      </Avatar>
                    )}
                  </div>
                ))}
                {loading && (
                  <div className="flex gap-3">
                    <Avatar className="h-8 w-8">
                      <AvatarFallback className="bg-primary text-primary-foreground">
                        <Bot className="h-4 w-4" />
                      </AvatarFallback>
                    </Avatar>
                    <div className="bg-muted rounded-lg px-4 py-2">
                      <div className="flex gap-1">
                        <div className="w-2 h-2 bg-foreground/40 rounded-full animate-bounce" />
                        <div className="w-2 h-2 bg-foreground/40 rounded-full animate-bounce [animation-delay:0.2s]" />
                        <div className="w-2 h-2 bg-foreground/40 rounded-full animate-bounce [animation-delay:0.4s]" />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </ScrollArea>
          <div className="border-t p-4">
            <div className="flex gap-2">
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleSend()}
                placeholder="Type your message..."
                disabled={!selectedAgent || loading}
              />
              <Button onClick={handleSend} disabled={!input.trim() || !selectedAgent || loading}>
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}