'use client';

import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { useTokens } from '@/contexts/TokenContext';
import { useAgents } from '@/contexts/AgentContext';
import { useToast } from '@/components/ui/use-toast';
import { Coins, TrendingUp, AlertTriangle, CreditCard } from 'lucide-react';

const TOKEN_PACKAGES = [
  { id: '1', amount: 10000, price: 10, popular: false },
  { id: '2', amount: 50000, price: 45, popular: true },
  { id: '3', amount: 100000, price: 80, popular: false },
  { id: '4', amount: 500000, price: 350, popular: false },
];

export function TokenManagement() {
  const { balance, usageHistory, addTokens } = useTokens();
  const { agents } = useAgents();
  const { toast } = useToast();
  const [topUpOpen, setTopUpOpen] = useState(false);
  const [selectedPackage, setSelectedPackage] = useState(TOKEN_PACKAGES[1].id);

  const usageByAgent = useMemo(() => {
    const byAgent: Record<string, number> = {};
    usageHistory.forEach(usage => {
      byAgent[usage.agentId] = (byAgent[usage.agentId] || 0) + usage.tokens;
    });
    return byAgent;
  }, [usageHistory]);

  const totalUsed = useMemo(() => {
    return usageHistory.reduce((sum, usage) => sum + usage.tokens, 0);
  }, [usageHistory]);

  const recentUsage = useMemo(() => {
    const last7Days = new Date();
    last7Days.setDate(last7Days.getDate() - 7);
    return usageHistory.filter(u => u.timestamp >= last7Days);
  }, [usageHistory]);

  const handleTopUp = () => {
    const pkg = TOKEN_PACKAGES.find(p => p.id === selectedPackage);
    if (pkg) {
      addTokens(pkg.amount);
      toast({
        title: 'Tokens added',
        description: `${pkg.amount.toLocaleString()} tokens have been added to your account.`,
      });
      setTopUpOpen(false);
    }
  };

  const balancePercentage = Math.min((balance / 100000) * 100, 100);
  const isLowBalance = balance < 5000;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Token Management</h2>
        <p className="text-muted-foreground">Monitor and manage your token usage</p>
      </div>

      {isLowBalance && (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Low Token Balance</AlertTitle>
          <AlertDescription className="flex items-center justify-between">
            <span>Your token balance is running low. Consider topping up to continue using the platform.</span>
            <Button variant="outline" size="sm" onClick={() => setTopUpOpen(true)}>
              Top Up
            </Button>
          </AlertDescription>
        </Alert>
      )}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Current Balance</CardTitle>
            <Coins className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{balance.toLocaleString()}</div>
            <Progress value={balancePercentage} className="mt-2" />
            <p className="text-xs text-muted-foreground mt-2">
              {balancePercentage.toFixed(0)}% of typical usage
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Used</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalUsed.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground mt-2">
              All-time token consumption
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Last 7 Days</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {recentUsage.reduce((sum, u) => sum + u.tokens, 0).toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              {recentUsage.length} requests
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Quick Top-Up</CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <Button onClick={() => setTopUpOpen(true)} className="w-full">
              Add Tokens
            </Button>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Usage by Agent</CardTitle>
            <CardDescription>Token consumption per AI agent</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {Object.entries(usageByAgent).length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-8">
                  No usage data yet
                </p>
              ) : (
                Object.entries(usageByAgent).map(([agentId, tokens]) => {
                  const agent = agents.find(a => a.id === agentId);
                  const percentage = (tokens / totalUsed) * 100;
                  return (
                    <div key={agentId} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">
                          {agent?.name || 'Unknown Agent'}
                        </span>
                        <Badge variant="secondary">{tokens.toLocaleString()}</Badge>
                      </div>
                      <Progress value={percentage} />
                    </div>
                  );
                })
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>Latest token usage</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {usageHistory.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-8">
                  No activity yet
                </p>
              ) : (
                usageHistory.slice(-10).reverse().map((usage, index) => {
                  const agent = agents.find(a => a.id === usage.agentId);
                  return (
                    <div key={index} className="flex items-center justify-between py-2 border-b last:border-0">
                      <div className="flex-1">
                        <p className="text-sm font-medium">{agent?.name || 'Unknown'}</p>
                        <p className="text-xs text-muted-foreground">
                          {usage.timestamp.toLocaleString()}
                        </p>
                      </div>
                      <Badge variant="outline">{usage.tokens} tokens</Badge>
                    </div>
                  );
                })
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <Dialog open={topUpOpen} onOpenChange={setTopUpOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Top Up Tokens</DialogTitle>
            <DialogDescription>
              Select a token package to add to your account
            </DialogDescription>
          </DialogHeader>
          <RadioGroup value={selectedPackage} onValueChange={setSelectedPackage}>
            <div className="space-y-3">
              {TOKEN_PACKAGES.map((pkg) => (
                <div key={pkg.id} className="relative">
                  <div className="flex items-center space-x-2 border rounded-lg p-4 cursor-pointer hover:bg-accent">
                    <RadioGroupItem value={pkg.id} id={pkg.id} />
                    <Label htmlFor={pkg.id} className="flex-1 cursor-pointer">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium">{pkg.amount.toLocaleString()} tokens</p>
                          <p className="text-sm text-muted-foreground">${pkg.price}</p>
                        </div>
                        {pkg.popular && (
                          <Badge>Most Popular</Badge>
                        )}
                      </div>
                    </Label>
                  </div>
                </div>
              ))}
            </div>
          </RadioGroup>
          <DialogFooter>
            <Button variant="outline" onClick={() => setTopUpOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleTopUp}>
              Purchase Tokens
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
