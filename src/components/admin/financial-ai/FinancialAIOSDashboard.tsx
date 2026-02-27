import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Activity, Shield, Brain, AlertTriangle, TrendingUp, 
  Zap, Network, Eye, Lock, BarChart3, Bot, Target,
  ShieldAlert, Cpu, GitBranch, AlertOctagon
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useQuery } from '@tanstack/react-query';
import { ScrollArea } from '@/components/ui/scroll-area';

// Hook to call the financial-ai-gateway edge function
const useFinancialAIGateway = (endpoint: string) => {
  return useQuery({
    queryKey: ['financial-ai-gateway', endpoint],
    queryFn: async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error('Not authenticated');

      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/financial-ai-gateway/${endpoint}`,
        {
          headers: {
            'Authorization': `Bearer ${session.access_token}`,
            'apikey': import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
            'Content-Type': 'application/json',
          },
        }
      );
      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || 'API error');
      }
      return response.json();
    },
    refetchInterval: 30000, // Auto-refresh every 30s
    retry: 1,
  });
};

// Status badge helper
const StatusBadge = ({ status }: { status: string }) => {
  const variants: Record<string, string> = {
    operational: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
    emergency_halt: 'bg-red-500/10 text-red-500 border-red-500/20',
    degraded: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
    deployed: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
    training: 'bg-blue-500/10 text-blue-500 border-blue-500/20',
    pending: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
    completed: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
    failed: 'bg-red-500/10 text-red-500 border-red-500/20',
    running: 'bg-blue-500/10 text-blue-500 border-blue-500/20',
    active: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
  };
  return (
    <Badge variant="outline" className={variants[status] || 'bg-muted text-muted-foreground'}>
      {status}
    </Badge>
  );
};

// System Health Panel
const SystemHealthPanel = () => {
  const { data, isLoading, error } = useFinancialAIGateway('system-health');

  if (isLoading) return <div className="animate-pulse space-y-4">{[...Array(4)].map((_, i) => <div key={i} className="h-24 bg-muted rounded-lg" />)}</div>;
  if (error) return <Card><CardContent className="pt-6 text-destructive">Hiba: {(error as Error).message}</CardContent></Card>;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Rendszer állapot</p>
                <StatusBadge status={data?.system_status || 'unknown'} />
              </div>
              <Activity className="h-8 w-8 text-emerald-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Aktív AI ágensek</p>
                <p className="text-2xl font-bold">{data?.active_agents ?? 0}</p>
              </div>
              <Bot className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Jóváhagyásra vár</p>
                <p className="text-2xl font-bold">{data?.pending_approvals ?? 0}</p>
              </div>
              <Lock className="h-8 w-8 text-amber-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Drift események</p>
                <p className="text-2xl font-bold">{data?.unresolved_drift_events ?? 0}</p>
              </div>
              <AlertTriangle className="h-8 w-8 text-red-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {(data?.active_emergency_controls ?? 0) > 0 && (
        <Card className="border-red-500 bg-red-500/5">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <AlertOctagon className="h-6 w-6 text-red-500" />
              <div>
                <p className="font-bold text-red-500">⚠️ Vészleállítás aktív</p>
                <p className="text-sm text-muted-foreground">{data.active_emergency_controls} aktív vészleállítási kontroll</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Cpu className="h-4 w-4" /> Utolsó szimulációk
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {(data?.recent_simulations || []).map((sim: any) => (
                <div key={sim.id} className="flex items-center justify-between text-sm border-b pb-2 last:border-0">
                  <span className="truncate max-w-48">{sim.scenario_name}</span>
                  <div className="flex items-center gap-2">
                    <StatusBadge status={sim.status} />
                    {sim.confidence && <span className="text-xs text-muted-foreground">{(sim.confidence * 100).toFixed(0)}%</span>}
                  </div>
                </div>
              ))}
              {(!data?.recent_simulations || data.recent_simulations.length === 0) && (
                <p className="text-sm text-muted-foreground">Nincs szimulációs adat</p>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Target className="h-4 w-4" /> Utolsó predikciók
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {(data?.recent_predictions || []).map((pred: any) => (
                <div key={pred.id} className="flex items-center justify-between text-sm border-b pb-2 last:border-0">
                  <span className="truncate max-w-48">{pred.prediction_type}</span>
                  <div className="flex items-center gap-2">
                    <span className={`text-xs font-mono ${pred.failure_probability > 0.7 ? 'text-red-500' : pred.failure_probability > 0.3 ? 'text-amber-500' : 'text-emerald-500'}`}>
                      {(pred.failure_probability * 100).toFixed(1)}%
                    </span>
                  </div>
                </div>
              ))}
              {(!data?.recent_predictions || data.recent_predictions.length === 0) && (
                <p className="text-sm text-muted-foreground">Nincs predikciós adat</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

// Threat Intelligence Panel
const ThreatIntelligencePanel = () => {
  const { data, isLoading, error } = useFinancialAIGateway('threat-intelligence');

  if (isLoading) return <div className="animate-pulse space-y-4">{[...Array(3)].map((_, i) => <div key={i} className="h-32 bg-muted rounded-lg" />)}</div>;
  if (error) return <Card><CardContent className="pt-6 text-destructive">Hiba: {(error as Error).message}</CardContent></Card>;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <ShieldAlert className="h-4 w-4 text-red-500" /> Aktív támadási modellek
            </CardTitle>
            <CardDescription>{data?.active_attack_models?.length ?? 0} aktív fenyegetés</CardDescription>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-48">
              <div className="space-y-2">
                {(data?.active_attack_models || []).map((model: any) => (
                  <div key={model.id} className="p-2 border rounded text-sm">
                    <div className="flex items-center justify-between">
                      <span className="font-medium">{model.attack_name}</span>
                      <Badge variant="outline" className="text-xs">{model.sophistication_level}</Badge>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">Típus: {model.attack_type} | Cél: {model.target_component}</p>
                    <div className="mt-1">
                      <span className="text-xs">Detektálási nehézség: </span>
                      <span className={`text-xs font-mono ${model.detection_difficulty > 0.7 ? 'text-red-500' : 'text-amber-500'}`}>
                        {(model.detection_difficulty * 100).toFixed(0)}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <GitBranch className="h-4 w-4 text-amber-500" /> Fraud evolúció
            </CardTitle>
            <CardDescription>{data?.active_fraud_patterns?.length ?? 0} aktív minta</CardDescription>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-48">
              <div className="space-y-2">
                {(data?.active_fraud_patterns || []).map((pattern: any) => (
                  <div key={pattern.id} className="p-2 border rounded text-sm">
                    <div className="flex items-center justify-between">
                      <span className="font-medium">{pattern.pattern_type}</span>
                      <Badge variant="outline" className="text-xs">Gen {pattern.generation}</Badge>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      Előfordulás: {pattern.occurrence_count}x | Trend: {pattern.severity_trend}
                    </p>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Shield className="h-4 w-4 text-emerald-500" /> Ellenintézkedések
            </CardTitle>
            <CardDescription>{data?.deployed_countermeasures?.length ?? 0} deployed</CardDescription>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-48">
              <div className="space-y-2">
                {(data?.deployed_countermeasures || []).map((cm: any) => (
                  <div key={cm.id} className="p-2 border rounded text-sm">
                    <div className="flex items-center justify-between">
                      <span className="font-medium">{cm.countermeasure_name}</span>
                      <span className="text-xs font-mono text-emerald-500">{(cm.effectiveness_score * 100).toFixed(0)}%</span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">{cm.countermeasure_type} | Trigger: {cm.trigger_count}x</p>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

// Governance Panel
const GovernancePanel = () => {
  const { data, isLoading, error } = useFinancialAIGateway('governance-status');

  if (isLoading) return <div className="animate-pulse space-y-4">{[...Array(2)].map((_, i) => <div key={i} className="h-32 bg-muted rounded-lg" />)}</div>;
  if (error) return <Card><CardContent className="pt-6 text-destructive">Hiba: {(error as Error).message}</CardContent></Card>;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Eye className="h-4 w-4" /> Model Governance Reviews
            </CardTitle>
            <CardDescription>{data?.pending_model_reviews?.length ?? 0} pending</CardDescription>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-64">
              <div className="space-y-2">
                {(data?.pending_model_reviews || []).map((review: any) => (
                  <div key={review.id} className="p-3 border rounded text-sm">
                    <div className="flex items-center justify-between">
                      <span className="font-medium">{review.review_type}</span>
                      <StatusBadge status={review.review_status} />
                    </div>
                    {review.explainability_score != null && (
                      <p className="text-xs mt-1">Explainability: {(review.explainability_score * 100).toFixed(0)}%</p>
                    )}
                    {review.regulatory_framework?.length > 0 && (
                      <div className="flex gap-1 mt-1 flex-wrap">
                        {review.regulatory_framework.map((fw: string) => (
                          <Badge key={fw} variant="outline" className="text-xs">{fw}</Badge>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
                {(!data?.pending_model_reviews || data.pending_model_reviews.length === 0) && (
                  <p className="text-sm text-muted-foreground">Nincs függőben lévő review</p>
                )}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Lock className="h-4 w-4" /> Execution Safety Contracts
            </CardTitle>
            <CardDescription>{data?.pending_safety_contracts?.length ?? 0} pending</CardDescription>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-64">
              <div className="space-y-2">
                {(data?.pending_safety_contracts || []).map((contract: any) => (
                  <div key={contract.id} className="p-3 border rounded text-sm">
                    <div className="flex items-center justify-between">
                      <span className="font-medium">{contract.action_source}</span>
                      <StatusBadge status={contract.status} />
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant="outline" className="text-xs">{contract.safety_level}</Badge>
                      {contract.requires_human_approval && <Badge variant="outline" className="text-xs text-amber-500">Human approval</Badge>}
                      {contract.requires_governance_vote && <Badge variant="outline" className="text-xs text-purple-500">Governance vote</Badge>}
                    </div>
                  </div>
                ))}
                {(!data?.pending_safety_contracts || data.pending_safety_contracts.length === 0) && (
                  <p className="text-sm text-muted-foreground">Nincs függőben lévő safety contract</p>
                )}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <BarChart3 className="h-4 w-4" /> Compliance Policy Rules
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {(data?.active_compliance_rules || []).slice(0, 5).map((rule: any) => (
              <div key={rule.id} className="flex items-center justify-between p-2 border rounded text-sm">
                <div>
                  <span className="font-medium">{rule.rule_name}</span>
                  {rule.regulatory_reference && <span className="text-xs text-muted-foreground ml-2">({rule.regulatory_reference})</span>}
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="text-xs">{rule.rule_type}</Badge>
                  <span className="text-xs text-muted-foreground">P{rule.priority}</span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

// Agent Intelligence Panel
const AgentIntelligencePanel = () => {
  const { data, isLoading, error } = useFinancialAIGateway('agent-intelligence');

  if (isLoading) return <div className="animate-pulse space-y-4">{[...Array(2)].map((_, i) => <div key={i} className="h-32 bg-muted rounded-lg" />)}</div>;
  if (error) return <Card><CardContent className="pt-6 text-destructive">Hiba: {(error as Error).message}</CardContent></Card>;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {(data?.agents || []).map((agent: any) => (
          <Card key={agent.id}>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <Bot className="h-5 w-5 text-blue-500" />
                  <span className="font-medium text-sm">{agent.agent_name}</span>
                </div>
                <StatusBadge status={agent.status} />
              </div>
              <div className="space-y-1 text-xs text-muted-foreground">
                <p>Típus: {agent.agent_type}</p>
                <p>Verzió: {agent.agent_version}</p>
                <p>Akciók: {agent.total_actions_taken}</p>
                <p>Optimalizált érték: {agent.total_value_optimized?.toLocaleString() ?? 0}</p>
                <p>Max autoritás: <Badge variant="outline" className="text-xs">{agent.max_authority_level}</Badge></p>
              </div>
            </CardContent>
          </Card>
        ))}
        {(!data?.agents || data.agents.length === 0) && (
          <Card className="col-span-full">
            <CardContent className="pt-6 text-center text-muted-foreground">
              Nincs regisztrált AI ágens
            </CardContent>
          </Card>
        )}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Network className="h-4 w-4" /> Top likviditási útvonalak
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {(data?.top_routes || []).map((route: any) => (
              <div key={route.id} className="flex items-center justify-between p-2 border rounded text-sm">
                <span>{route.source_corridor} → {route.destination_corridor}</span>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-muted-foreground">Költség: {route.total_cost}</span>
                  <span className={`text-xs font-mono ${route.failure_probability > 0.3 ? 'text-red-500' : 'text-emerald-500'}`}>
                    Kockázat: {(route.failure_probability * 100).toFixed(1)}%
                  </span>
                  <span className="text-xs font-bold">Score: {route.route_score?.toFixed(2)}</span>
                </div>
              </div>
            ))}
            {(!data?.top_routes || data.top_routes.length === 0) && (
              <p className="text-sm text-muted-foreground">Nincs útvonal adat</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

// Main Financial AI OS Dashboard
export const FinancialAIOSDashboard = () => {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <Brain className="h-6 w-6 text-purple-500" />
          Financial AI Operating System
        </h2>
        <p className="text-muted-foreground">Autonomous Financial Intelligence • Digital Twin • Adversarial Defense • Settlement Agents</p>
      </div>

      <Tabs defaultValue="health" className="space-y-4">
        <TabsList>
          <TabsTrigger value="health" className="gap-1"><Activity className="h-3 w-3" /> System Health</TabsTrigger>
          <TabsTrigger value="threats" className="gap-1"><ShieldAlert className="h-3 w-3" /> Threat Intelligence</TabsTrigger>
          <TabsTrigger value="governance" className="gap-1"><Lock className="h-3 w-3" /> Governance</TabsTrigger>
          <TabsTrigger value="agents" className="gap-1"><Bot className="h-3 w-3" /> AI Agents</TabsTrigger>
        </TabsList>

        <TabsContent value="health"><SystemHealthPanel /></TabsContent>
        <TabsContent value="threats"><ThreatIntelligencePanel /></TabsContent>
        <TabsContent value="governance"><GovernancePanel /></TabsContent>
        <TabsContent value="agents"><AgentIntelligencePanel /></TabsContent>
      </Tabs>
    </div>
  );
};
