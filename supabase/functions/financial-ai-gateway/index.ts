import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-api-key, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    // Verify JWT
    const authHeader = req.headers.get("authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { data: { user }, error: authError } = await supabase.auth.getUser(
      authHeader.replace("Bearer ", "")
    );
    if (authError || !user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Verify admin role
    const { data: roles } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", user.id)
      .eq("role", "admin");

    if (!roles || roles.length === 0) {
      return new Response(JSON.stringify({ error: "Forbidden" }), {
        status: 403,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const url = new URL(req.url);
    const path = url.pathname.split("/").pop();
    const body = req.method === "POST" ? await req.json() : {};

    let result;

    switch (path) {
      case "system-health": {
        // System health overview
        const [
          { count: activeAgents },
          { count: pendingSafetyContracts },
          { count: activeEmergencyControls },
          { count: driftEvents },
          { data: recentSimulations },
          { data: recentPredictions },
        ] = await Promise.all([
          supabase.from("settlement_ai_agents").select("*", { count: "exact", head: true }).eq("status", "deployed"),
          supabase.from("execution_safety_contracts").select("*", { count: "exact", head: true }).eq("status", "pending_human"),
          supabase.from("compliance_emergency_controls").select("*", { count: "exact", head: true }).eq("is_active", true),
          supabase.from("ml_drift_events").select("*", { count: "exact", head: true }).eq("resolved", false),
          supabase.from("ai_simulation_runs").select("id, scenario_name, status, confidence, created_at").order("created_at", { ascending: false }).limit(5),
          supabase.from("settlement_failure_predictions").select("id, prediction_type, failure_probability, confidence, created_at").order("created_at", { ascending: false }).limit(5),
        ]);

        result = {
          system_status: (activeEmergencyControls ?? 0) > 0 ? "emergency_halt" : "operational",
          active_agents: activeAgents ?? 0,
          pending_approvals: pendingSafetyContracts ?? 0,
          active_emergency_controls: activeEmergencyControls ?? 0,
          unresolved_drift_events: driftEvents ?? 0,
          recent_simulations: recentSimulations ?? [],
          recent_predictions: recentPredictions ?? [],
          timestamp: new Date().toISOString(),
        };
        break;
      }

      case "risk-assessment": {
        // Get latest risk snapshots and predictions
        const [
          { data: snapshots },
          { data: predictions },
          { data: driftAlerts },
        ] = await Promise.all([
          supabase.from("systemic_risk_snapshots").select("*").order("created_at", { ascending: false }).limit(10),
          supabase.from("settlement_failure_predictions").select("*").order("created_at", { ascending: false }).limit(20),
          supabase.from("ml_drift_events").select("*").eq("resolved", false).order("created_at", { ascending: false }).limit(10),
        ]);

        result = {
          risk_snapshots: snapshots ?? [],
          failure_predictions: predictions ?? [],
          active_drift_alerts: driftAlerts ?? [],
          timestamp: new Date().toISOString(),
        };
        break;
      }

      case "simulation-status": {
        // Get simulation overview
        const [
          { data: twins },
          { data: scenarios },
          { data: adversarialSims },
        ] = await Promise.all([
          supabase.from("financial_digital_twins").select("id, twin_name, twin_type, status, divergence_score, created_at").order("created_at", { ascending: false }).limit(10),
          supabase.from("twin_simulation_scenarios").select("id, scenario_name, scenario_type, status, monte_carlo_paths, execution_time_ms, created_at").order("created_at", { ascending: false }).limit(10),
          supabase.from("adversarial_simulations").select("id, simulation_name, outcome, status, detection_latency_ms, created_at").order("created_at", { ascending: false }).limit(10),
        ]);

        result = {
          digital_twins: twins ?? [],
          simulation_scenarios: scenarios ?? [],
          adversarial_simulations: adversarialSims ?? [],
          timestamp: new Date().toISOString(),
        };
        break;
      }

      case "governance-status": {
        // Governance and compliance overview
        const [
          { data: pendingReviews },
          { data: safetyContracts },
          { data: recentReports },
          { data: complianceRules },
        ] = await Promise.all([
          supabase.from("model_governance_reviews").select("*").in("review_status", ["pending", "in_review"]).order("created_at", { ascending: false }).limit(10),
          supabase.from("execution_safety_contracts").select("*").in("status", ["pending_validation", "pending_simulation", "pending_human", "pending_governance"]).order("created_at", { ascending: false }).limit(10),
          supabase.from("regulatory_reports").select("id, report_type, report_framework, compliance_status, created_at").order("created_at", { ascending: false }).limit(5),
          supabase.from("compliance_policy_rules").select("*").eq("is_active", true).order("priority", { ascending: true }).limit(20),
        ]);

        result = {
          pending_model_reviews: pendingReviews ?? [],
          pending_safety_contracts: safetyContracts ?? [],
          recent_regulatory_reports: recentReports ?? [],
          active_compliance_rules: complianceRules ?? [],
          timestamp: new Date().toISOString(),
        };
        break;
      }

      case "agent-intelligence": {
        // AI agent overview
        const [
          { data: agents },
          { data: recentActions },
          { data: coordSessions },
          { data: routes },
        ] = await Promise.all([
          supabase.from("settlement_ai_agents").select("*").order("last_action_at", { ascending: false }).limit(10),
          supabase.from("agent_action_log").select("id, agent_id, action_type, execution_status, confidence, value_impact, created_at").order("created_at", { ascending: false }).limit(20),
          supabase.from("agent_coordination_sessions").select("*").eq("status", "active").limit(5),
          supabase.from("intelligent_liquidity_routes").select("id, source_corridor, destination_corridor, total_cost, failure_probability, route_score, created_at").order("route_score", { ascending: false }).limit(10),
        ]);

        result = {
          agents: agents ?? [],
          recent_actions: recentActions ?? [],
          active_coordination_sessions: coordSessions ?? [],
          top_routes: routes ?? [],
          timestamp: new Date().toISOString(),
        };
        break;
      }

      case "threat-intelligence": {
        // Adversarial threat overview
        const [
          { data: attackModels },
          { data: fraudPatterns },
          { data: countermeasures },
          { data: fairnessMetrics },
        ] = await Promise.all([
          supabase.from("adversarial_attack_models").select("*").eq("is_active", true).order("detection_difficulty", { ascending: false }).limit(10),
          supabase.from("fraud_evolution_log").select("*").eq("is_active_threat", true).order("last_seen_at", { ascending: false }).limit(10),
          supabase.from("adversarial_countermeasures").select("*").eq("deployment_status", "deployed").order("effectiveness_score", { ascending: false }).limit(10),
          supabase.from("ai_fairness_metrics").select("*").order("created_at", { ascending: false }).limit(5),
        ]);

        result = {
          active_attack_models: attackModels ?? [],
          active_fraud_patterns: fraudPatterns ?? [],
          deployed_countermeasures: countermeasures ?? [],
          latest_fairness_metrics: fairnessMetrics ?? [],
          timestamp: new Date().toISOString(),
        };
        break;
      }

      case "emergency-control": {
        // Activate/deactivate emergency control
        if (req.method !== "POST") {
          return new Response(JSON.stringify({ error: "Method not allowed" }), {
            status: 405,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        }

        const { action, control_type, scope, scope_identifier, reason, regulatory_authority } = body;

        if (action === "activate") {
          const { data, error } = await supabase.from("compliance_emergency_controls").insert({
            control_type,
            scope: scope || "global",
            scope_identifier,
            is_active: true,
            activated_at: new Date().toISOString(),
            activated_by: user.id,
            activation_reason: reason,
            regulatory_override: !!regulatory_authority,
            regulatory_authority,
            affected_systems: ["settlement", "agents", "simulation"],
          }).select().single();

          if (error) throw error;
          result = { status: "emergency_control_activated", control: data };
        } else if (action === "deactivate") {
          const { control_id, deactivation_reason } = body;
          const { data, error } = await supabase.from("compliance_emergency_controls")
            .update({
              is_active: false,
              deactivated_at: new Date().toISOString(),
              deactivated_by: user.id,
              deactivation_reason,
            })
            .eq("id", control_id)
            .select()
            .single();

          if (error) throw error;
          result = { status: "emergency_control_deactivated", control: data };
        }
        break;
      }

      default:
        return new Response(
          JSON.stringify({
            error: "Unknown endpoint",
            available_endpoints: [
              "system-health",
              "risk-assessment",
              "simulation-status",
              "governance-status",
              "agent-intelligence",
              "threat-intelligence",
              "emergency-control",
            ],
          }),
          { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
    }

    return new Response(JSON.stringify(result), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Financial AI Gateway error:", error);
    return new Response(
      JSON.stringify({ error: error.message || "Internal server error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
