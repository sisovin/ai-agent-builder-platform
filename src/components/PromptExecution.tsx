'use client';

import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Skeleton } from '@/components/ui/skeleton';
import { useAgents } from '@/contexts/AgentContext';
import { useTokens } from '@/contexts/TokenContext';
import { useToast } from '@/components/ui/use-toast';
import { Send, Copy, Download, AlertTriangle, Sparkles } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';

export function PromptExecution() {
  const { agents } = useAgents();
  const { balance, estimateTokens, addUsage } = useTokens();
  const { toast } = useToast();
  
  const [selectedAgentId, setSelectedAgentId] = useState<string>('');
  const [prompt, setPrompt] = useState('');
  const [response, setResponse] = useState('');
  const [loading, setLoading] = useState(false);
  const [estimatedTokens, setEstimatedTokens] = useState(0);

  const selectedAgent = agents.find(a => a.id === selectedAgentId);

  const handlePromptChange = (value: string) => {
    setPrompt(value);
    const estimated = estimateTokens(value);
    setEstimatedTokens(estimated);
  };

  const handleExecute = async () => {
    if (!selectedAgent || !prompt.trim()) {
      toast({
        title: 'Missing information',
        description: 'Please select an agent and enter a prompt.',
        variant: 'destructive',
      });
      return;
    }

    if (estimatedTokens > balance) {
      toast({
        title: 'Insufficient tokens',
        description: 'You don\'t have enough tokens for this request.',
        variant: 'destructive',
      });
      return;
    }

    setLoading(true);
    setResponse('');

    // Simulate API call
    setTimeout(() => {
      const mockResponse = `This is a simulated response from ${selectedAgent.name}.\n\nYour prompt was: "${prompt}"\n\nIn a real implementation, this would connect to an AI API like OpenAI, Anthropic, or similar services.\n\nThe agent is configured with:\n- Model: ${selectedAgent.model}\n- Temperature: ${selectedAgent.temperature}\n- Max Tokens: ${selectedAgent.maxTokens}\n\nSystem Prompt: ${selectedAgent.systemPrompt}`;
      
      setResponse(mockResponse);
      const tokensUsed = estimateTokens(mockResponse) + estimatedTokens;
      addUsage({
        agentId: selectedAgent.id,
        promptType: 'chat',
        tokens: tokensUsed,
      });
      
      setLoading(false);
      toast({
        title: 'Response generated',
        description: `Used ${tokensUsed} tokens`,
      });
    }, 2000);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(response);
    toast({
      title: 'Copied to clipboard',
      description: 'Response has been copied.',
    });
  };

  const handleExport = (format: 'txt' | 'md' | 'pdf') => {
    const blob = new Blob([response], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `response.${format}`;
    a.click();
    URL.revokeObjectURL(url);
    
    toast({
      title: 'Exported',
      description: `Response exported as ${format.toUpperCase()}`,
    });
  };

  const showTokenWarning = estimatedTokens > balance * 0.8;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Prompt Execution</h2>
        <p className="text-muted-foreground">Execute prompts with your AI agents</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Input</CardTitle>
            <CardDescription>Configure and execute your prompt</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Select Agent</label>
              <Select value={selectedAgentId} onValueChange={setSelectedAgentId}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose an agent..." />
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

            {selectedAgent && (
              <div className="flex gap-2 flex-wrap">
                <Badge variant="secondary">{selectedAgent.model}</Badge>
                <Badge variant="outline">Temp: {selectedAgent.temperature}</Badge>
              </div>
            )}

            <div className="space-y-2">
              <label className="text-sm font-medium">Your Prompt</label>
              <Textarea
                value={prompt}
                onChange={(e) => handlePromptChange(e.target.value)}
                placeholder="Enter your prompt here..."
                rows={8}
                className="resize-none"
              />
            </div>

            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2">
                <span className="text-muted-foreground">Estimated tokens:</span>
                <Badge variant={showTokenWarning ? 'destructive' : 'secondary'}>
                  {estimatedTokens}
                </Badge>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-muted-foreground">Balance:</span>
                <Badge>{balance}</Badge>
              </div>
            </div>

            {showTokenWarning && (
              <Alert variant="destructive">
                <AlertTriangle className="h-4 w-4" />
                <AlertDescription>
                  This prompt will use a significant portion of your token balance.
                </AlertDescription>
              </Alert>
            )}

            <Button 
              onClick={handleExecute} 
              disabled={loading || !selectedAgent || !prompt.trim()}
              className="w-full"
              size="lg"
            >
              {loading ? (
                <>Processing...</>
              ) : (
                <>
                  <Send className="mr-2 h-4 w-4" />
                  Execute Prompt
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <div>
                <CardTitle>Response</CardTitle>
                <CardDescription>AI-generated output</CardDescription>
              </div>
              {response && (
                <div className="flex gap-2">
                  <Button variant="outline" size="icon" onClick={handleCopy}>
                    <Copy className="h-4 w-4" />
                  </Button>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline" size="icon">
                        <Download className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => handleExport('txt')}>
                        Export as TXT
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleExport('md')}>
                        Export as Markdown
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleExport('pdf')}>
                        Export as PDF
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              )}
            </div>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-3">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-5/6" />
                <Skeleton className="h-4 w-4/6" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-3/6" />
              </div>
            ) : response ? (
              <div className="prose prose-sm max-w-none dark:prose-invert">
                <pre className="whitespace-pre-wrap text-sm bg-muted p-4 rounded-lg">
                  {response}
                </pre>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-64 text-center text-muted-foreground">
                <Sparkles className="h-12 w-12 mb-4 opacity-50" />
                <p>Your AI response will appear here</p>
                <p className="text-sm">Execute a prompt to get started</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
