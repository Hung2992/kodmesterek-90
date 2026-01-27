export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "12.2.12 (cd3cf9e)"
  }
  public: {
    Tables: {
      affiliate_programs: {
        Row: {
          commission_rate: number
          commission_type: string | null
          cookie_days: number | null
          created_at: string | null
          id: string
          is_active: boolean | null
          min_payout: number | null
          name: string
          recurring_commission: boolean | null
          recurring_months: number | null
          updated_at: string | null
        }
        Insert: {
          commission_rate?: number
          commission_type?: string | null
          cookie_days?: number | null
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          min_payout?: number | null
          name: string
          recurring_commission?: boolean | null
          recurring_months?: number | null
          updated_at?: string | null
        }
        Update: {
          commission_rate?: number
          commission_type?: string | null
          cookie_days?: number | null
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          min_payout?: number | null
          name?: string
          recurring_commission?: boolean | null
          recurring_months?: number | null
          updated_at?: string | null
        }
        Relationships: []
      }
      affiliates: {
        Row: {
          created_at: string | null
          id: string
          paid_earnings: number | null
          payment_details: Json | null
          pending_earnings: number | null
          program_id: string | null
          referral_code: string
          status: string | null
          total_earnings: number | null
          total_referrals: number | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          paid_earnings?: number | null
          payment_details?: Json | null
          pending_earnings?: number | null
          program_id?: string | null
          referral_code: string
          status?: string | null
          total_earnings?: number | null
          total_referrals?: number | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          paid_earnings?: number | null
          payment_details?: Json | null
          pending_earnings?: number | null
          program_id?: string | null
          referral_code?: string
          status?: string | null
          total_earnings?: number | null
          total_referrals?: number | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "affiliates_program_id_fkey"
            columns: ["program_id"]
            isOneToOne: false
            referencedRelation: "affiliate_programs"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_analysis_audit: {
        Row: {
          alerts_count: number
          analysis_report: Json | null
          analysis_type: string
          combined_risk_score: number
          created_at: string
          execution_time_ms: number | null
          fraud_score: number
          health_score: number
          id: number
          transaction_count: number | null
          triggered_by: string | null
          user_id: string
          warnings_count: number
        }
        Insert: {
          alerts_count?: number
          analysis_report?: Json | null
          analysis_type: string
          combined_risk_score?: number
          created_at?: string
          execution_time_ms?: number | null
          fraud_score?: number
          health_score?: number
          id?: number
          transaction_count?: number | null
          triggered_by?: string | null
          user_id: string
          warnings_count?: number
        }
        Update: {
          alerts_count?: number
          analysis_report?: Json | null
          analysis_type?: string
          combined_risk_score?: number
          created_at?: string
          execution_time_ms?: number | null
          fraud_score?: number
          health_score?: number
          id?: number
          transaction_count?: number | null
          triggered_by?: string | null
          user_id?: string
          warnings_count?: number
        }
        Relationships: []
      }
      ai_documents: {
        Row: {
          created_at: string
          generated_content: Json
          id: string
          pdf_metadata: Json | null
          prompt: string
          title: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          generated_content: Json
          id?: string
          pdf_metadata?: Json | null
          prompt: string
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          generated_content?: Json
          id?: string
          pdf_metadata?: Json | null
          prompt?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      ai_suggestions: {
        Row: {
          component_id: string | null
          created_at: string
          description: string | null
          expires_at: string | null
          id: string
          is_read: boolean | null
          metadata: Json | null
          severity: string
          title: string
          type: string
          updated_at: string
          user_id: string
        }
        Insert: {
          component_id?: string | null
          created_at?: string
          description?: string | null
          expires_at?: string | null
          id?: string
          is_read?: boolean | null
          metadata?: Json | null
          severity?: string
          title: string
          type?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          component_id?: string | null
          created_at?: string
          description?: string | null
          expires_at?: string | null
          id?: string
          is_read?: boolean | null
          metadata?: Json | null
          severity?: string
          title?: string
          type?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      audit_logs: {
        Row: {
          action: string
          actor_display_name: string | null
          created_at: string
          error_message: string | null
          id: string
          ip_address: unknown
          metadata: Json | null
          new_values: Json | null
          old_values: Json | null
          resource_id: string | null
          resource_type: string
          success: boolean
          target_display_name: string | null
          target_user_id: string | null
          user_agent: string | null
          user_id: string | null
        }
        Insert: {
          action: string
          actor_display_name?: string | null
          created_at?: string
          error_message?: string | null
          id?: string
          ip_address?: unknown
          metadata?: Json | null
          new_values?: Json | null
          old_values?: Json | null
          resource_id?: string | null
          resource_type: string
          success?: boolean
          target_display_name?: string | null
          target_user_id?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          action?: string
          actor_display_name?: string | null
          created_at?: string
          error_message?: string | null
          id?: string
          ip_address?: unknown
          metadata?: Json | null
          new_values?: Json | null
          old_values?: Json | null
          resource_id?: string | null
          resource_type?: string
          success?: boolean
          target_display_name?: string | null
          target_user_id?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      auth_config: {
        Row: {
          created_at: string
          description: string | null
          key: string
          updated_at: string
          updated_by: string | null
          value: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          key: string
          updated_at?: string
          updated_by?: string | null
          value: string
        }
        Update: {
          created_at?: string
          description?: string | null
          key?: string
          updated_at?: string
          updated_by?: string | null
          value?: string
        }
        Relationships: []
      }
      blueprints: {
        Row: {
          created_at: string | null
          description: string | null
          id: string
          name: string
          updated_at: string | null
          user_id: string
        }
        Insert: {
          created_at?: string | null
          description?: string | null
          id?: string
          name: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          description?: string | null
          id?: string
          name?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      commissions: {
        Row: {
          affiliate_id: string
          amount: number
          approved_at: string | null
          created_at: string | null
          currency: string | null
          id: string
          invoice_id: string | null
          paid_at: string | null
          payment_month: number | null
          payout_id: string | null
          referral_id: string | null
          status: string | null
        }
        Insert: {
          affiliate_id: string
          amount: number
          approved_at?: string | null
          created_at?: string | null
          currency?: string | null
          id?: string
          invoice_id?: string | null
          paid_at?: string | null
          payment_month?: number | null
          payout_id?: string | null
          referral_id?: string | null
          status?: string | null
        }
        Update: {
          affiliate_id?: string
          amount?: number
          approved_at?: string | null
          created_at?: string | null
          currency?: string | null
          id?: string
          invoice_id?: string | null
          paid_at?: string | null
          payment_month?: number | null
          payout_id?: string | null
          referral_id?: string | null
          status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "commissions_affiliate_id_fkey"
            columns: ["affiliate_id"]
            isOneToOne: false
            referencedRelation: "affiliates"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "commissions_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "invoices"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "commissions_referral_id_fkey"
            columns: ["referral_id"]
            isOneToOne: false
            referencedRelation: "referrals"
            referencedColumns: ["id"]
          },
        ]
      }
      contract_alerts: {
        Row: {
          contract_id: string
          created_at: string | null
          due_date: string | null
          id: string
          is_dismissed: boolean | null
          is_read: boolean | null
          message: string | null
          title: string
          type: string
          user_id: string
        }
        Insert: {
          contract_id: string
          created_at?: string | null
          due_date?: string | null
          id?: string
          is_dismissed?: boolean | null
          is_read?: boolean | null
          message?: string | null
          title: string
          type: string
          user_id: string
        }
        Update: {
          contract_id?: string
          created_at?: string | null
          due_date?: string | null
          id?: string
          is_dismissed?: boolean | null
          is_read?: boolean | null
          message?: string | null
          title?: string
          type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "contract_alerts_contract_id_fkey"
            columns: ["contract_id"]
            isOneToOne: false
            referencedRelation: "contracts"
            referencedColumns: ["id"]
          },
        ]
      }
      contract_signatures: {
        Row: {
          contract_id: string
          expires_at: string | null
          id: string
          ip_address: unknown
          requested_at: string | null
          signature_data: string | null
          signature_hash: string | null
          signed_at: string | null
          signer_email: string
          signer_name: string
          signer_role: string
          signer_user_id: string | null
          status: string | null
          user_agent: string | null
        }
        Insert: {
          contract_id: string
          expires_at?: string | null
          id?: string
          ip_address?: unknown
          requested_at?: string | null
          signature_data?: string | null
          signature_hash?: string | null
          signed_at?: string | null
          signer_email: string
          signer_name: string
          signer_role: string
          signer_user_id?: string | null
          status?: string | null
          user_agent?: string | null
        }
        Update: {
          contract_id?: string
          expires_at?: string | null
          id?: string
          ip_address?: unknown
          requested_at?: string | null
          signature_data?: string | null
          signature_hash?: string | null
          signed_at?: string | null
          signer_email?: string
          signer_name?: string
          signer_role?: string
          signer_user_id?: string | null
          status?: string | null
          user_agent?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "contract_signatures_contract_id_fkey"
            columns: ["contract_id"]
            isOneToOne: false
            referencedRelation: "contracts"
            referencedColumns: ["id"]
          },
        ]
      }
      contract_templates: {
        Row: {
          content: string
          created_at: string | null
          created_by: string
          description: string | null
          id: string
          is_active: boolean | null
          name: string
          type: Database["public"]["Enums"]["contract_type"]
          updated_at: string | null
          variables: Json | null
        }
        Insert: {
          content: string
          created_at?: string | null
          created_by: string
          description?: string | null
          id?: string
          is_active?: boolean | null
          name: string
          type: Database["public"]["Enums"]["contract_type"]
          updated_at?: string | null
          variables?: Json | null
        }
        Update: {
          content?: string
          created_at?: string | null
          created_by?: string
          description?: string | null
          id?: string
          is_active?: boolean | null
          name?: string
          type?: Database["public"]["Enums"]["contract_type"]
          updated_at?: string | null
          variables?: Json | null
        }
        Relationships: []
      }
      contract_versions: {
        Row: {
          change_summary: string | null
          content: string
          contract_id: string
          created_at: string | null
          created_by: string
          id: string
          variables: Json | null
          version_number: number
        }
        Insert: {
          change_summary?: string | null
          content: string
          contract_id: string
          created_at?: string | null
          created_by: string
          id?: string
          variables?: Json | null
          version_number: number
        }
        Update: {
          change_summary?: string | null
          content?: string
          contract_id?: string
          created_at?: string | null
          created_by?: string
          id?: string
          variables?: Json | null
          version_number?: number
        }
        Relationships: [
          {
            foreignKeyName: "contract_versions_contract_id_fkey"
            columns: ["contract_id"]
            isOneToOne: false
            referencedRelation: "contracts"
            referencedColumns: ["id"]
          },
        ]
      }
      contracts: {
        Row: {
          attachments: Json | null
          content: string
          contract_number: string
          created_at: string | null
          created_by: string
          currency: string | null
          effective_date: string | null
          expiry_date: string | null
          id: string
          notes: string | null
          party_a_company: string | null
          party_a_email: string | null
          party_a_name: string
          party_a_role: string | null
          party_a_user_id: string | null
          party_b_company: string | null
          party_b_email: string | null
          party_b_name: string | null
          party_b_role: string | null
          party_b_user_id: string | null
          payment_terms: string | null
          status: Database["public"]["Enums"]["contract_status"] | null
          tags: string[] | null
          template_id: string | null
          terminated_at: string | null
          title: string
          type: Database["public"]["Enums"]["contract_type"]
          updated_at: string | null
          value: number | null
          variables: Json | null
        }
        Insert: {
          attachments?: Json | null
          content: string
          contract_number: string
          created_at?: string | null
          created_by: string
          currency?: string | null
          effective_date?: string | null
          expiry_date?: string | null
          id?: string
          notes?: string | null
          party_a_company?: string | null
          party_a_email?: string | null
          party_a_name: string
          party_a_role?: string | null
          party_a_user_id?: string | null
          party_b_company?: string | null
          party_b_email?: string | null
          party_b_name?: string | null
          party_b_role?: string | null
          party_b_user_id?: string | null
          payment_terms?: string | null
          status?: Database["public"]["Enums"]["contract_status"] | null
          tags?: string[] | null
          template_id?: string | null
          terminated_at?: string | null
          title: string
          type: Database["public"]["Enums"]["contract_type"]
          updated_at?: string | null
          value?: number | null
          variables?: Json | null
        }
        Update: {
          attachments?: Json | null
          content?: string
          contract_number?: string
          created_at?: string | null
          created_by?: string
          currency?: string | null
          effective_date?: string | null
          expiry_date?: string | null
          id?: string
          notes?: string | null
          party_a_company?: string | null
          party_a_email?: string | null
          party_a_name?: string
          party_a_role?: string | null
          party_a_user_id?: string | null
          party_b_company?: string | null
          party_b_email?: string | null
          party_b_name?: string | null
          party_b_role?: string | null
          party_b_user_id?: string | null
          payment_terms?: string | null
          status?: Database["public"]["Enums"]["contract_status"] | null
          tags?: string[] | null
          template_id?: string | null
          terminated_at?: string | null
          title?: string
          type?: Database["public"]["Enums"]["contract_type"]
          updated_at?: string | null
          value?: number | null
          variables?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "contracts_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "contract_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      crypto_transactions: {
        Row: {
          amount: number
          block_number: number | null
          chain_id: number
          confirmed_at: string | null
          created_at: string
          from_address: string
          gas_price: number | null
          gas_used: number | null
          id: string
          metadata: Json | null
          status: string
          to_address: string
          token_address: string | null
          token_decimals: number | null
          token_symbol: string | null
          tx_hash: string
          tx_type: string
          updated_at: string
          user_id: string
        }
        Insert: {
          amount: number
          block_number?: number | null
          chain_id: number
          confirmed_at?: string | null
          created_at?: string
          from_address: string
          gas_price?: number | null
          gas_used?: number | null
          id?: string
          metadata?: Json | null
          status?: string
          to_address: string
          token_address?: string | null
          token_decimals?: number | null
          token_symbol?: string | null
          tx_hash: string
          tx_type?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          amount?: number
          block_number?: number | null
          chain_id?: number
          confirmed_at?: string | null
          created_at?: string
          from_address?: string
          gas_price?: number | null
          gas_used?: number | null
          id?: string
          metadata?: Json | null
          status?: string
          to_address?: string
          token_address?: string | null
          token_decimals?: number | null
          token_symbol?: string | null
          tx_hash?: string
          tx_type?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      documentation_exports: {
        Row: {
          content: string | null
          created_at: string | null
          export_format: string
          export_type: string
          file_url: string | null
          id: string
          project_id: string
        }
        Insert: {
          content?: string | null
          created_at?: string | null
          export_format?: string
          export_type: string
          file_url?: string | null
          id?: string
          project_id: string
        }
        Update: {
          content?: string | null
          created_at?: string | null
          export_format?: string
          export_type?: string
          file_url?: string | null
          id?: string
          project_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "documentation_exports_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "documentation_projects"
            referencedColumns: ["id"]
          },
        ]
      }
      documentation_projects: {
        Row: {
          analysis_metadata: Json | null
          created_at: string | null
          error_message: string | null
          file_structure: Json | null
          generated_architecture: string | null
          generated_readme: string | null
          generated_tech_description: string | null
          id: string
          repo_name: string | null
          repo_owner: string | null
          repo_url: string
          status: string | null
          tech_stack: Json | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          analysis_metadata?: Json | null
          created_at?: string | null
          error_message?: string | null
          file_structure?: Json | null
          generated_architecture?: string | null
          generated_readme?: string | null
          generated_tech_description?: string | null
          id?: string
          repo_name?: string | null
          repo_owner?: string | null
          repo_url: string
          status?: string | null
          tech_stack?: Json | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          analysis_metadata?: Json | null
          created_at?: string | null
          error_message?: string | null
          file_structure?: Json | null
          generated_architecture?: string | null
          generated_readme?: string | null
          generated_tech_description?: string | null
          id?: string
          repo_name?: string | null
          repo_owner?: string | null
          repo_url?: string
          status?: string | null
          tech_stack?: Json | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      events: {
        Row: {
          color: string | null
          created_at: string
          description: string | null
          end_time: string | null
          id: string
          is_all_day: boolean | null
          is_recurring: boolean | null
          location: string | null
          recurrence_rule: string | null
          related_todo_id: number | null
          start_time: string
          title: string
          updated_at: string
          user_id: string
        }
        Insert: {
          color?: string | null
          created_at?: string
          description?: string | null
          end_time?: string | null
          id?: string
          is_all_day?: boolean | null
          is_recurring?: boolean | null
          location?: string | null
          recurrence_rule?: string | null
          related_todo_id?: number | null
          start_time: string
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          color?: string | null
          created_at?: string
          description?: string | null
          end_time?: string | null
          id?: string
          is_all_day?: boolean | null
          is_recurring?: boolean | null
          location?: string | null
          recurrence_rule?: string | null
          related_todo_id?: number | null
          start_time?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "events_related_todo_id_fkey"
            columns: ["related_todo_id"]
            isOneToOne: false
            referencedRelation: "todos"
            referencedColumns: ["id"]
          },
        ]
      }
      export_history: {
        Row: {
          created_at: string
          download_url: string
          export_id: string
          export_type: string | null
          file_name: string
          file_path: string
          file_size_bytes: number
          file_size_mb: number | null
          generated_at: string
          id: string
          status: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          download_url: string
          export_id: string
          export_type?: string | null
          file_name: string
          file_path: string
          file_size_bytes: number
          file_size_mb?: number | null
          generated_at?: string
          id?: string
          status?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          download_url?: string
          export_id?: string
          export_type?: string | null
          file_name?: string
          file_path?: string
          file_size_bytes?: number
          file_size_mb?: number | null
          generated_at?: string
          id?: string
          status?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      factory_machines: {
        Row: {
          blueprint_id: string | null
          config: Json
          created_at: string | null
          id: string
          status: string | null
          type_id: string
          updated_at: string | null
        }
        Insert: {
          blueprint_id?: string | null
          config: Json
          created_at?: string | null
          id?: string
          status?: string | null
          type_id: string
          updated_at?: string | null
        }
        Update: {
          blueprint_id?: string | null
          config?: Json
          created_at?: string | null
          id?: string
          status?: string | null
          type_id?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "factory_machines_blueprint_id_fkey"
            columns: ["blueprint_id"]
            isOneToOne: false
            referencedRelation: "blueprints"
            referencedColumns: ["id"]
          },
        ]
      }
      fiat_balances: {
        Row: {
          balance: number
          currency: string
          reserved: number
          updated_at: string
          user_id: string
        }
        Insert: {
          balance?: number
          currency: string
          reserved?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          balance?: number
          currency?: string
          reserved?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      fiat_ledger: {
        Row: {
          amount: number
          created_at: string
          currency: string
          description: string | null
          id: string
          reference_id: string
          source: string
          type: string
          user_id: string
        }
        Insert: {
          amount: number
          created_at?: string
          currency: string
          description?: string | null
          id?: string
          reference_id: string
          source: string
          type: string
          user_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          currency?: string
          description?: string | null
          id?: string
          reference_id?: string
          source?: string
          type?: string
          user_id?: string
        }
        Relationships: []
      }
      fiat_transactions: {
        Row: {
          amount: number
          amount_completed: number | null
          amount_requested: number | null
          created_at: string | null
          currency: string
          failure_reason: string | null
          id: string
          idempotency_key: string | null
          kyc_status_at_time: string | null
          ledger_entry_id: string | null
          provider_ref: string | null
          status: string
          stripe_intent_id: string | null
          stripe_status: string | null
          type: string
          updated_at: string | null
          user_id: string
        }
        Insert: {
          amount: number
          amount_completed?: number | null
          amount_requested?: number | null
          created_at?: string | null
          currency: string
          failure_reason?: string | null
          id?: string
          idempotency_key?: string | null
          kyc_status_at_time?: string | null
          ledger_entry_id?: string | null
          provider_ref?: string | null
          status?: string
          stripe_intent_id?: string | null
          stripe_status?: string | null
          type: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          amount?: number
          amount_completed?: number | null
          amount_requested?: number | null
          created_at?: string | null
          currency?: string
          failure_reason?: string | null
          id?: string
          idempotency_key?: string | null
          kyc_status_at_time?: string | null
          ledger_entry_id?: string | null
          provider_ref?: string | null
          status?: string
          stripe_intent_id?: string | null
          stripe_status?: string | null
          type?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "fiat_transactions_ledger_entry_id_fkey"
            columns: ["ledger_entry_id"]
            isOneToOne: false
            referencedRelation: "fiat_ledger"
            referencedColumns: ["id"]
          },
        ]
      }
      financial_institution_audit: {
        Row: {
          changed_by: string | null
          changes: Json | null
          created_at: string
          id: string
          institution_id: string
          institution_name: string
          new_data: Json | null
          old_data: Json | null
          operation: string
        }
        Insert: {
          changed_by?: string | null
          changes?: Json | null
          created_at?: string
          id?: string
          institution_id: string
          institution_name: string
          new_data?: Json | null
          old_data?: Json | null
          operation: string
        }
        Update: {
          changed_by?: string | null
          changes?: Json | null
          created_at?: string
          id?: string
          institution_id?: string
          institution_name?: string
          new_data?: Json | null
          old_data?: Json | null
          operation?: string
        }
        Relationships: []
      }
      financial_institutions: {
        Row: {
          assets_usd: number | null
          country: string
          created_at: string
          founded_year: number | null
          id: string
          name: string
          quantum_ready: boolean
          size: string
          specialization: string[]
          type: string
          updated_at: string
        }
        Insert: {
          assets_usd?: number | null
          country: string
          created_at?: string
          founded_year?: number | null
          id: string
          name: string
          quantum_ready?: boolean
          size: string
          specialization?: string[]
          type: string
          updated_at?: string
        }
        Update: {
          assets_usd?: number | null
          country?: string
          created_at?: string
          founded_year?: number | null
          id?: string
          name?: string
          quantum_ready?: boolean
          size?: string
          specialization?: string[]
          type?: string
          updated_at?: string
        }
        Relationships: []
      }
      invoices: {
        Row: {
          billing_details: Json | null
          created_at: string | null
          currency: string
          discount_amount: number | null
          due_date: string | null
          id: string
          invoice_number: string
          line_items: Json | null
          notes: string | null
          organization_id: string | null
          paid_at: string | null
          payment_method:
            | Database["public"]["Enums"]["payment_method_type"]
            | null
          status: Database["public"]["Enums"]["invoice_status"]
          stripe_invoice_id: string | null
          subscription_id: string | null
          subtotal: number
          tax_amount: number | null
          total: number
          updated_at: string | null
          user_id: string
        }
        Insert: {
          billing_details?: Json | null
          created_at?: string | null
          currency?: string
          discount_amount?: number | null
          due_date?: string | null
          id?: string
          invoice_number: string
          line_items?: Json | null
          notes?: string | null
          organization_id?: string | null
          paid_at?: string | null
          payment_method?:
            | Database["public"]["Enums"]["payment_method_type"]
            | null
          status?: Database["public"]["Enums"]["invoice_status"]
          stripe_invoice_id?: string | null
          subscription_id?: string | null
          subtotal?: number
          tax_amount?: number | null
          total?: number
          updated_at?: string | null
          user_id: string
        }
        Update: {
          billing_details?: Json | null
          created_at?: string | null
          currency?: string
          discount_amount?: number | null
          due_date?: string | null
          id?: string
          invoice_number?: string
          line_items?: Json | null
          notes?: string | null
          organization_id?: string | null
          paid_at?: string | null
          payment_method?:
            | Database["public"]["Enums"]["payment_method_type"]
            | null
          status?: Database["public"]["Enums"]["invoice_status"]
          stripe_invoice_id?: string | null
          subscription_id?: string | null
          subtotal?: number
          tax_amount?: number | null
          total?: number
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "invoices_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoices_subscription_id_fkey"
            columns: ["subscription_id"]
            isOneToOne: false
            referencedRelation: "user_subscriptions"
            referencedColumns: ["id"]
          },
        ]
      }
      kyc_documents: {
        Row: {
          created_at: string | null
          file_path: string
          id: string
          mime_type: string | null
          size: number | null
          type: string
          user_id: string
        }
        Insert: {
          created_at?: string | null
          file_path: string
          id?: string
          mime_type?: string | null
          size?: number | null
          type: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          file_path?: string
          id?: string
          mime_type?: string | null
          size?: number | null
          type?: string
          user_id?: string
        }
        Relationships: []
      }
      kyc_profiles: {
        Row: {
          created_at: string | null
          id: string
          rejection_reason: string | null
          risk_score: number | null
          status: string
          updated_at: string | null
          user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          rejection_reason?: string | null
          risk_score?: number | null
          status?: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          rejection_reason?: string | null
          risk_score?: number | null
          status?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      kyc_tier_limits: {
        Row: {
          created_at: string
          daily_withdraw_limit: number
          id: string
          monthly_withdraw_limit: number
          single_tx_limit: number
          tier: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          daily_withdraw_limit?: number
          id?: string
          monthly_withdraw_limit?: number
          single_tx_limit?: number
          tier: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          daily_withdraw_limit?: number
          id?: string
          monthly_withdraw_limit?: number
          single_tx_limit?: number
          tier?: string
          updated_at?: string
        }
        Relationships: []
      }
      missions: {
        Row: {
          created_at: string | null
          description: string | null
          id: string
          is_active: boolean
          last_xp_change: string | null
          title: string
          type: string
          updated_at: string | null
          xp_change_reason: string | null
          xp_reward: number
        }
        Insert: {
          created_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean
          last_xp_change?: string | null
          title: string
          type?: string
          updated_at?: string | null
          xp_change_reason?: string | null
          xp_reward?: number
        }
        Update: {
          created_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean
          last_xp_change?: string | null
          title?: string
          type?: string
          updated_at?: string | null
          xp_change_reason?: string | null
          xp_reward?: number
        }
        Relationships: []
      }
      nft_memberships: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          metadata_uri: string | null
          mint_tx_hash: string | null
          minted_at: string
          tier: number
          tier_name: string
          token_id: string
          updated_at: string
          upgraded_at: string | null
          user_id: string
          wallet_address: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          metadata_uri?: string | null
          mint_tx_hash?: string | null
          minted_at?: string
          tier: number
          tier_name: string
          token_id: string
          updated_at?: string
          upgraded_at?: string | null
          user_id: string
          wallet_address: string
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          metadata_uri?: string | null
          mint_tx_hash?: string | null
          minted_at?: string
          tier?: number
          tier_name?: string
          token_id?: string
          updated_at?: string
          upgraded_at?: string | null
          user_id?: string
          wallet_address?: string
        }
        Relationships: []
      }
      organization_members: {
        Row: {
          accepted_at: string | null
          created_at: string | null
          id: string
          invited_at: string | null
          invited_by: string | null
          organization_id: string
          role: string
          user_id: string
        }
        Insert: {
          accepted_at?: string | null
          created_at?: string | null
          id?: string
          invited_at?: string | null
          invited_by?: string | null
          organization_id: string
          role?: string
          user_id: string
        }
        Update: {
          accepted_at?: string | null
          created_at?: string | null
          id?: string
          invited_at?: string | null
          invited_by?: string | null
          organization_id?: string
          role?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "organization_members_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      organizations: {
        Row: {
          created_at: string | null
          custom_domain: string | null
          id: string
          is_active: boolean | null
          logo_url: string | null
          name: string
          primary_color: string | null
          secondary_color: string | null
          settings: Json | null
          slug: string
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          custom_domain?: string | null
          id?: string
          is_active?: boolean | null
          logo_url?: string | null
          name: string
          primary_color?: string | null
          secondary_color?: string | null
          settings?: Json | null
          slug: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          custom_domain?: string | null
          id?: string
          is_active?: boolean | null
          logo_url?: string | null
          name?: string
          primary_color?: string | null
          secondary_color?: string | null
          settings?: Json | null
          slug?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      payment_alerts: {
        Row: {
          created_at: string | null
          description: string | null
          id: string
          is_read: boolean | null
          is_resolved: boolean | null
          metadata: Json | null
          organization_id: string | null
          related_id: string | null
          related_type: string | null
          resolved_at: string | null
          resolved_by: string | null
          severity: string | null
          title: string
          type: string
          user_id: string | null
        }
        Insert: {
          created_at?: string | null
          description?: string | null
          id?: string
          is_read?: boolean | null
          is_resolved?: boolean | null
          metadata?: Json | null
          organization_id?: string | null
          related_id?: string | null
          related_type?: string | null
          resolved_at?: string | null
          resolved_by?: string | null
          severity?: string | null
          title: string
          type: string
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          description?: string | null
          id?: string
          is_read?: boolean | null
          is_resolved?: boolean | null
          metadata?: Json | null
          organization_id?: string | null
          related_id?: string | null
          related_type?: string | null
          resolved_at?: string | null
          resolved_by?: string | null
          severity?: string | null
          title?: string
          type?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "payment_alerts_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      payments: {
        Row: {
          amount: number
          created_at: string
          currency: string
          id: string
          status: string
          stripe_invoice_id: string | null
          stripe_payment_intent_id: string | null
          stripe_session_id: string | null
          tier: string | null
          updated_at: string
          user_id: string | null
        }
        Insert: {
          amount: number
          created_at?: string
          currency?: string
          id?: string
          status: string
          stripe_invoice_id?: string | null
          stripe_payment_intent_id?: string | null
          stripe_session_id?: string | null
          tier?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          amount?: number
          created_at?: string
          currency?: string
          id?: string
          status?: string
          stripe_invoice_id?: string | null
          stripe_payment_intent_id?: string | null
          stripe_session_id?: string | null
          tier?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      payouts: {
        Row: {
          affiliate_id: string | null
          amount: number
          created_at: string | null
          currency: string | null
          external_reference: string | null
          failed_reason: string | null
          fee: number | null
          id: string
          net_amount: number
          payment_details: Json | null
          payment_method:
            | Database["public"]["Enums"]["payment_method_type"]
            | null
          processed_at: string | null
          scheduled_for: string | null
          status: Database["public"]["Enums"]["payout_status"] | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          affiliate_id?: string | null
          amount: number
          created_at?: string | null
          currency?: string | null
          external_reference?: string | null
          failed_reason?: string | null
          fee?: number | null
          id?: string
          net_amount: number
          payment_details?: Json | null
          payment_method?:
            | Database["public"]["Enums"]["payment_method_type"]
            | null
          processed_at?: string | null
          scheduled_for?: string | null
          status?: Database["public"]["Enums"]["payout_status"] | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          affiliate_id?: string | null
          amount?: number
          created_at?: string | null
          currency?: string | null
          external_reference?: string | null
          failed_reason?: string | null
          fee?: number | null
          id?: string
          net_amount?: number
          payment_details?: Json | null
          payment_method?:
            | Database["public"]["Enums"]["payment_method_type"]
            | null
          processed_at?: string | null
          scheduled_for?: string | null
          status?: Database["public"]["Enums"]["payout_status"] | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "payouts_affiliate_id_fkey"
            columns: ["affiliate_id"]
            isOneToOne: false
            referencedRelation: "affiliates"
            referencedColumns: ["id"]
          },
        ]
      }
      processed_stripe_events: {
        Row: {
          event_type: string
          id: string
          payload_hash: string | null
          processed_at: string
        }
        Insert: {
          event_type: string
          id: string
          payload_hash?: string | null
          processed_at?: string
        }
        Update: {
          event_type?: string
          id?: string
          payload_hash?: string | null
          processed_at?: string
        }
        Relationships: []
      }
      products: {
        Row: {
          category: string
          clients_count: number | null
          created_at: string
          currency: string
          description: string | null
          growth_percent: number | null
          highlights: string[] | null
          id: string
          image_url: string | null
          launch_date: string | null
          name: string
          revenue: number
          status: string
          updated_at: string
          website_url: string | null
        }
        Insert: {
          category?: string
          clients_count?: number | null
          created_at?: string
          currency?: string
          description?: string | null
          growth_percent?: number | null
          highlights?: string[] | null
          id?: string
          image_url?: string | null
          launch_date?: string | null
          name: string
          revenue?: number
          status?: string
          updated_at?: string
          website_url?: string | null
        }
        Update: {
          category?: string
          clients_count?: number | null
          created_at?: string
          currency?: string
          description?: string | null
          growth_percent?: number | null
          highlights?: string[] | null
          id?: string
          image_url?: string | null
          launch_date?: string | null
          name?: string
          revenue?: number
          status?: string
          updated_at?: string
          website_url?: string | null
        }
        Relationships: []
      }
      promo_content_history: {
        Row: {
          audience: string
          brand_voice: string | null
          content: Json
          content_type: string
          created_at: string
          generation_id: string
          id: string
          model: string | null
          platform: string | null
          user_id: string
        }
        Insert: {
          audience: string
          brand_voice?: string | null
          content: Json
          content_type: string
          created_at?: string
          generation_id?: string
          id?: string
          model?: string | null
          platform?: string | null
          user_id: string
        }
        Update: {
          audience?: string
          brand_voice?: string | null
          content?: Json
          content_type?: string
          created_at?: string
          generation_id?: string
          id?: string
          model?: string | null
          platform?: string | null
          user_id?: string
        }
        Relationships: []
      }
      qsanctum_signature_emails: {
        Row: {
          created_at: string | null
          email: string
          id: string
          signature_id: string
        }
        Insert: {
          created_at?: string | null
          email: string
          id?: string
          signature_id: string
        }
        Update: {
          created_at?: string | null
          email?: string
          id?: string
          signature_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "qsanctum_signature_emails_signature_id_fkey"
            columns: ["signature_id"]
            isOneToOne: false
            referencedRelation: "qsanctum_signatures"
            referencedColumns: ["id"]
          },
        ]
      }
      qsanctum_signatures: {
        Row: {
          country: string
          created_at: string
          id: string
          institution: string
          ip_address: unknown
          name: string
          signed_at: string
          user_agent: string | null
        }
        Insert: {
          country: string
          created_at?: string
          id?: string
          institution: string
          ip_address?: unknown
          name: string
          signed_at?: string
          user_agent?: string | null
        }
        Update: {
          country?: string
          created_at?: string
          id?: string
          institution?: string
          ip_address?: unknown
          name?: string
          signed_at?: string
          user_agent?: string | null
        }
        Relationships: []
      }
      rate_limit_log: {
        Row: {
          blocked: boolean
          created_at: string
          endpoint: string
          id: string
          ip_address: unknown
          metadata: Json | null
          request_count: number
          user_id: string | null
          window_start: string
        }
        Insert: {
          blocked?: boolean
          created_at?: string
          endpoint: string
          id?: string
          ip_address: unknown
          metadata?: Json | null
          request_count?: number
          user_id?: string | null
          window_start?: string
        }
        Update: {
          blocked?: boolean
          created_at?: string
          endpoint?: string
          id?: string
          ip_address?: unknown
          metadata?: Json | null
          request_count?: number
          user_id?: string | null
          window_start?: string
        }
        Relationships: []
      }
      rate_limit_tracker: {
        Row: {
          action: string
          created_at: string
          id: string
          identifier: string
          request_count: number
          updated_at: string
          window_start: string
        }
        Insert: {
          action: string
          created_at?: string
          id?: string
          identifier: string
          request_count?: number
          updated_at?: string
          window_start?: string
        }
        Update: {
          action?: string
          created_at?: string
          id?: string
          identifier?: string
          request_count?: number
          updated_at?: string
          window_start?: string
        }
        Relationships: []
      }
      referrals: {
        Row: {
          affiliate_id: string
          commission_earned: number | null
          converted_at: string | null
          created_at: string | null
          first_payment_at: string | null
          id: string
          lifetime_value: number | null
          referred_user_id: string
          status: string | null
        }
        Insert: {
          affiliate_id: string
          commission_earned?: number | null
          converted_at?: string | null
          created_at?: string | null
          first_payment_at?: string | null
          id?: string
          lifetime_value?: number | null
          referred_user_id: string
          status?: string | null
        }
        Update: {
          affiliate_id?: string
          commission_earned?: number | null
          converted_at?: string | null
          created_at?: string | null
          first_payment_at?: string | null
          id?: string
          lifetime_value?: number | null
          referred_user_id?: string
          status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "referrals_affiliate_id_fkey"
            columns: ["affiliate_id"]
            isOneToOne: false
            referencedRelation: "affiliates"
            referencedColumns: ["id"]
          },
        ]
      }
      saved_filters: {
        Row: {
          created_at: string | null
          filter_options: Json
          id: string
          is_shared: boolean | null
          name: string
          shared_with_users: string[] | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          created_at?: string | null
          filter_options: Json
          id?: string
          is_shared?: boolean | null
          name: string
          shared_with_users?: string[] | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          filter_options?: Json
          id?: string
          is_shared?: boolean | null
          name?: string
          shared_with_users?: string[] | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      signature_rate_limit: {
        Row: {
          attempt_count: number
          blocked_until: string | null
          created_at: string
          first_attempt_at: string
          ip_address: unknown
          ip_hash: string | null
          last_attempt_at: string
          updated_at: string
        }
        Insert: {
          attempt_count?: number
          blocked_until?: string | null
          created_at?: string
          first_attempt_at?: string
          ip_address: unknown
          ip_hash?: string | null
          last_attempt_at?: string
          updated_at?: string
        }
        Update: {
          attempt_count?: number
          blocked_until?: string | null
          created_at?: string
          first_attempt_at?: string
          ip_address?: unknown
          ip_hash?: string | null
          last_attempt_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      staking_records: {
        Row: {
          amount: number
          created_at: string
          effective_apy: number
          end_date: string
          id: string
          lock_multiplier: number
          lock_period: number
          pool_id: number
          rewards_claimed: number
          start_date: string
          status: string
          token_symbol: string
          tx_hash: string | null
          updated_at: string
          user_id: string
          wallet_address: string
        }
        Insert: {
          amount: number
          created_at?: string
          effective_apy: number
          end_date: string
          id?: string
          lock_multiplier?: number
          lock_period: number
          pool_id: number
          rewards_claimed?: number
          start_date?: string
          status?: string
          token_symbol: string
          tx_hash?: string | null
          updated_at?: string
          user_id: string
          wallet_address: string
        }
        Update: {
          amount?: number
          created_at?: string
          effective_apy?: number
          end_date?: string
          id?: string
          lock_multiplier?: number
          lock_period?: number
          pool_id?: number
          rewards_claimed?: number
          start_date?: string
          status?: string
          token_symbol?: string
          tx_hash?: string | null
          updated_at?: string
          user_id?: string
          wallet_address?: string
        }
        Relationships: []
      }
      subscribers: {
        Row: {
          company: string | null
          created_at: string
          email: string
          id: string
          interest: string | null
          message: string | null
          name: string | null
          organization_id: string | null
          role: string | null
          source: string | null
          stripe_customer_id: string | null
          subscribed: boolean
          subscription_end: string | null
          subscription_tier: string | null
          updated_at: string
          user_id: string | null
        }
        Insert: {
          company?: string | null
          created_at?: string
          email: string
          id?: string
          interest?: string | null
          message?: string | null
          name?: string | null
          organization_id?: string | null
          role?: string | null
          source?: string | null
          stripe_customer_id?: string | null
          subscribed?: boolean
          subscription_end?: string | null
          subscription_tier?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          company?: string | null
          created_at?: string
          email?: string
          id?: string
          interest?: string | null
          message?: string | null
          name?: string | null
          organization_id?: string | null
          role?: string | null
          source?: string | null
          stripe_customer_id?: string | null
          subscribed?: boolean
          subscription_end?: string | null
          subscription_tier?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "subscribers_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      subscription_plans: {
        Row: {
          created_at: string | null
          currency: string
          description: string | null
          features: Json | null
          id: string
          is_active: boolean | null
          limits: Json | null
          name: string
          price_monthly: number
          price_yearly: number
          sort_order: number | null
          stripe_price_id_monthly: string | null
          stripe_price_id_yearly: string | null
          tier: Database["public"]["Enums"]["subscription_tier"]
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          currency?: string
          description?: string | null
          features?: Json | null
          id?: string
          is_active?: boolean | null
          limits?: Json | null
          name: string
          price_monthly?: number
          price_yearly?: number
          sort_order?: number | null
          stripe_price_id_monthly?: string | null
          stripe_price_id_yearly?: string | null
          tier: Database["public"]["Enums"]["subscription_tier"]
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          currency?: string
          description?: string | null
          features?: Json | null
          id?: string
          is_active?: boolean | null
          limits?: Json | null
          name?: string
          price_monthly?: number
          price_yearly?: number
          sort_order?: number | null
          stripe_price_id_monthly?: string | null
          stripe_price_id_yearly?: string | null
          tier?: Database["public"]["Enums"]["subscription_tier"]
          updated_at?: string | null
        }
        Relationships: []
      }
      todo_categories: {
        Row: {
          color: string | null
          created_at: string
          icon: string | null
          id: number
          name: string
          updated_at: string
          user_id: string
        }
        Insert: {
          color?: string | null
          created_at?: string
          icon?: string | null
          id?: never
          name: string
          updated_at?: string
          user_id: string
        }
        Update: {
          color?: string | null
          created_at?: string
          icon?: string | null
          id?: never
          name?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      todos: {
        Row: {
          category_id: number | null
          description: string | null
          due_date: string | null
          id: number
          inserted_at: string
          is_complete: boolean | null
          priority: string | null
          task: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          category_id?: number | null
          description?: string | null
          due_date?: string | null
          id?: number
          inserted_at?: string
          is_complete?: boolean | null
          priority?: string | null
          task?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          category_id?: number | null
          description?: string | null
          due_date?: string | null
          id?: number
          inserted_at?: string
          is_complete?: boolean | null
          priority?: string | null
          task?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "todos_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "todo_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      user_activity_log: {
        Row: {
          action_type: string
          created_at: string
          id: string
          ip_address: string | null
          metadata: Json | null
          user_agent: string | null
          user_id: string | null
        }
        Insert: {
          action_type: string
          created_at?: string
          id?: string
          ip_address?: string | null
          metadata?: Json | null
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          action_type?: string
          created_at?: string
          id?: string
          ip_address?: string | null
          metadata?: Json | null
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      user_consent: {
        Row: {
          analytics_consent: boolean
          created_at: string
          id: string
          ip_address: unknown
          marketing_consent: boolean
          tracking_consent: boolean
          updated_at: string
          user_id: string | null
        }
        Insert: {
          analytics_consent?: boolean
          created_at?: string
          id?: string
          ip_address?: unknown
          marketing_consent?: boolean
          tracking_consent?: boolean
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          analytics_consent?: boolean
          created_at?: string
          id?: string
          ip_address?: unknown
          marketing_consent?: boolean
          tracking_consent?: boolean
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      user_consent_audit: {
        Row: {
          changed_at: string
          changed_by: string | null
          consent_type: string
          id: string
          ip_address: unknown
          metadata: Json | null
          new_value: boolean | null
          old_value: boolean | null
          user_agent: string | null
          user_id: string
        }
        Insert: {
          changed_at?: string
          changed_by?: string | null
          consent_type: string
          id?: string
          ip_address?: unknown
          metadata?: Json | null
          new_value?: boolean | null
          old_value?: boolean | null
          user_agent?: string | null
          user_id: string
        }
        Update: {
          changed_at?: string
          changed_by?: string | null
          consent_type?: string
          id?: string
          ip_address?: unknown
          metadata?: Json | null
          new_value?: boolean | null
          old_value?: boolean | null
          user_agent?: string | null
          user_id?: string
        }
        Relationships: []
      }
      user_profiles: {
        Row: {
          avatar_url: string | null
          completed_challenges: string[] | null
          created_at: string
          current_level: number | null
          current_rank: string | null
          daily_streak: number | null
          display_name: string | null
          earned_badges: Json | null
          last_activity: string | null
          monthly_xp: number | null
          notification_settings: Json | null
          theme: string | null
          timezone: string | null
          total_xp: number | null
          updated_at: string
          user_id: string
          weekly_xp: number | null
        }
        Insert: {
          avatar_url?: string | null
          completed_challenges?: string[] | null
          created_at?: string
          current_level?: number | null
          current_rank?: string | null
          daily_streak?: number | null
          display_name?: string | null
          earned_badges?: Json | null
          last_activity?: string | null
          monthly_xp?: number | null
          notification_settings?: Json | null
          theme?: string | null
          timezone?: string | null
          total_xp?: number | null
          updated_at?: string
          user_id: string
          weekly_xp?: number | null
        }
        Update: {
          avatar_url?: string | null
          completed_challenges?: string[] | null
          created_at?: string
          current_level?: number | null
          current_rank?: string | null
          daily_streak?: number | null
          display_name?: string | null
          earned_badges?: Json | null
          last_activity?: string | null
          monthly_xp?: number | null
          notification_settings?: Json | null
          theme?: string | null
          timezone?: string | null
          total_xp?: number | null
          updated_at?: string
          user_id?: string
          weekly_xp?: number | null
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      user_subscriptions: {
        Row: {
          billing_cycle: string | null
          cancel_at_period_end: boolean | null
          canceled_at: string | null
          created_at: string | null
          current_period_end: string
          current_period_start: string
          id: string
          metadata: Json | null
          organization_id: string | null
          payment_method:
            | Database["public"]["Enums"]["payment_method_type"]
            | null
          plan_id: string | null
          status: Database["public"]["Enums"]["subscription_status"]
          stripe_customer_id: string | null
          stripe_subscription_id: string | null
          trial_end: string | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          billing_cycle?: string | null
          cancel_at_period_end?: boolean | null
          canceled_at?: string | null
          created_at?: string | null
          current_period_end: string
          current_period_start?: string
          id?: string
          metadata?: Json | null
          organization_id?: string | null
          payment_method?:
            | Database["public"]["Enums"]["payment_method_type"]
            | null
          plan_id?: string | null
          status?: Database["public"]["Enums"]["subscription_status"]
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          trial_end?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          billing_cycle?: string | null
          cancel_at_period_end?: boolean | null
          canceled_at?: string | null
          created_at?: string | null
          current_period_end?: string
          current_period_start?: string
          id?: string
          metadata?: Json | null
          organization_id?: string | null
          payment_method?:
            | Database["public"]["Enums"]["payment_method_type"]
            | null
          plan_id?: string | null
          status?: Database["public"]["Enums"]["subscription_status"]
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          trial_end?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_subscriptions_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_subscriptions_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "subscription_plans"
            referencedColumns: ["id"]
          },
        ]
      }
      user_wallets: {
        Row: {
          chain_id: number
          created_at: string
          id: string
          is_primary: boolean
          nickname: string | null
          updated_at: string
          user_id: string
          verified_at: string | null
          wallet_address: string
        }
        Insert: {
          chain_id?: number
          created_at?: string
          id?: string
          is_primary?: boolean
          nickname?: string | null
          updated_at?: string
          user_id: string
          verified_at?: string | null
          wallet_address: string
        }
        Update: {
          chain_id?: number
          created_at?: string
          id?: string
          is_primary?: boolean
          nickname?: string | null
          updated_at?: string
          user_id?: string
          verified_at?: string | null
          wallet_address?: string
        }
        Relationships: []
      }
      user_xp_history: {
        Row: {
          action: string
          created_at: string | null
          id: string
          source: string
          user_id: string | null
          xp_gained: number
        }
        Insert: {
          action: string
          created_at?: string | null
          id?: string
          source: string
          user_id?: string | null
          xp_gained: number
        }
        Update: {
          action?: string
          created_at?: string | null
          id?: string
          source?: string
          user_id?: string | null
          xp_gained?: number
        }
        Relationships: [
          {
            foreignKeyName: "user_xp_history_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      wallet_transactions: {
        Row: {
          amount: number
          balance_after: number
          created_at: string | null
          currency: string
          description: string | null
          external_tx_id: string | null
          id: string
          metadata: Json | null
          payment_method:
            | Database["public"]["Enums"]["payment_method_type"]
            | null
          reference_id: string | null
          reference_type: string | null
          type: string
          user_id: string
          wallet_id: string
        }
        Insert: {
          amount: number
          balance_after: number
          created_at?: string | null
          currency?: string
          description?: string | null
          external_tx_id?: string | null
          id?: string
          metadata?: Json | null
          payment_method?:
            | Database["public"]["Enums"]["payment_method_type"]
            | null
          reference_id?: string | null
          reference_type?: string | null
          type: string
          user_id: string
          wallet_id: string
        }
        Update: {
          amount?: number
          balance_after?: number
          created_at?: string | null
          currency?: string
          description?: string | null
          external_tx_id?: string | null
          id?: string
          metadata?: Json | null
          payment_method?:
            | Database["public"]["Enums"]["payment_method_type"]
            | null
          reference_id?: string | null
          reference_type?: string | null
          type?: string
          user_id?: string
          wallet_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "wallet_transactions_wallet_id_fkey"
            columns: ["wallet_id"]
            isOneToOne: false
            referencedRelation: "wallets"
            referencedColumns: ["id"]
          },
        ]
      }
      wallets: {
        Row: {
          balance: number
          created_at: string | null
          currency: string
          frozen_reason: string | null
          id: string
          is_frozen: boolean | null
          reserved: number
          total_deposited: number | null
          total_withdrawn: number | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          balance?: number
          created_at?: string | null
          currency?: string
          frozen_reason?: string | null
          id?: string
          is_frozen?: boolean | null
          reserved?: number
          total_deposited?: number | null
          total_withdrawn?: number | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          balance?: number
          created_at?: string | null
          currency?: string
          frozen_reason?: string | null
          id?: string
          is_frozen?: boolean | null
          reserved?: number
          total_deposited?: number | null
          total_withdrawn?: number | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      qsanctum_stats: {
        Row: {
          countries_count: number | null
          recent_activity: Json | null
          top_countries: Json | null
          total_signatures: number | null
        }
        Relationships: []
      }
    }
    Functions: {
      add_user_xp: {
        Args: {
          p_action: string
          p_source: string
          p_user_id: string
          p_xp_amount: number
        }
        Returns: undefined
      }
      apply_fiat_ledger_entry: {
        Args: {
          p_amount: number
          p_currency: string
          p_description?: string
          p_reference_id: string
          p_source: string
          p_type: string
          p_user_id: string
        }
        Returns: string
      }
      apply_stripe_chargeback: {
        Args: {
          p_amount: number
          p_currency: string
          p_dispute_id: string
          p_reason?: string
          p_user_id: string
        }
        Returns: Json
      }
      apply_stripe_refund: {
        Args: {
          p_amount: number
          p_currency: string
          p_refund_id: string
          p_user_id: string
        }
        Returns: Json
      }
      audit_anonymous_policies: {
        Args: never
        Returns: {
          allows_anonymous: boolean
          policy_command: string
          policy_name: string
          risk_level: string
          schema_name: string
          table_name: string
        }[]
      }
      check_rate_limit: {
        Args: {
          p_action: string
          p_identifier: string
          p_max_requests?: number
          p_window_seconds?: number
        }
        Returns: boolean
      }
      check_signature_rate_limit:
        | { Args: { ip_addr: unknown }; Returns: boolean }
        | {
            Args: {
              p_block_duration_minutes?: number
              p_ip_address: unknown
              p_max_attempts?: number
              p_time_window_minutes?: number
            }
            Returns: Json
          }
      cleanup_rate_limit_logs: { Args: never; Returns: undefined }
      cleanup_signature_rate_limits: {
        Args: { p_retention_days?: number }
        Returns: number
      }
      complete_withdrawal: {
        Args: {
          p_amount_completed?: number
          p_provider_ref: string
          p_withdrawal_id: string
        }
        Returns: Json
      }
      fail_withdrawal: {
        Args: { p_reason?: string; p_withdrawal_id: string }
        Returns: Json
      }
      generate_invoice_number: { Args: never; Returns: string }
      get_audit_logs: {
        Args: {
          p_action_filter?: string
          p_limit?: number
          p_offset?: number
          p_resource_filter?: string
          p_user_filter?: string
        }
        Returns: {
          action: string
          actor_display_name: string
          created_at: string
          error_message: string
          id: string
          metadata: Json
          new_values: Json
          old_values: Json
          resource_id: string
          resource_type: string
          success: boolean
          target_display_name: string
          target_user_id: string
          user_id: string
        }[]
      }
      get_leaderboard: {
        Args: { limit_count?: number }
        Returns: {
          current_level: number
          current_rank: string
          display_name: string
          earned_badges: Json
          total_xp: number
          user_id: string
        }[]
      }
      get_qsanctum_public_stats: {
        Args: never
        Returns: {
          countries_count: number
          recent_activity: Json
          top_countries: Json
          total_signatures: number
        }[]
      }
      get_rate_limit_stats: {
        Args: never
        Returns: {
          active_blocks: number
          avg_attempts_per_ip: number
          top_blocked_ips: Json
          total_blocked: number
        }[]
      }
      get_user_organizations: { Args: { p_user_id: string }; Returns: string[] }
      get_user_roles: {
        Args: { _user_id: string }
        Returns: Database["public"]["Enums"]["app_role"][]
      }
      get_user_todos_with_categories: {
        Args: { p_user_id?: string }
        Returns: {
          category_color: string
          category_icon: string
          category_id: number
          category_name: string
          description: string
          due_date: string
          id: number
          inserted_at: string
          is_complete: boolean
          priority: string
          task: string
          updated_at: string
          user_id: string
        }[]
      }
      get_user_upcoming_items: {
        Args: { p_days_ahead?: number; p_user_id?: string }
        Returns: {
          color: string
          description: string
          end_time: string
          is_complete: boolean
          item_id: string
          item_type: string
          priority: string
          start_time: string
          title: string
        }[]
      }
      get_user_withdrawal_limits: {
        Args: { p_currency?: string; p_user_id: string }
        Returns: Json
      }
      grant_role: {
        Args: {
          target_role: Database["public"]["Enums"]["app_role"]
          target_user_id: string
        }
        Returns: undefined
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_org_admin: {
        Args: { p_org_id: string; p_user_id: string }
        Returns: boolean
      }
      is_stripe_event_processed: {
        Args: { p_event_id: string }
        Returns: boolean
      }
      log_audit_action: {
        Args: {
          p_action: string
          p_error_message?: string
          p_metadata?: Json
          p_new_values?: Json
          p_old_values?: Json
          p_resource_id?: string
          p_resource_type: string
          p_success?: boolean
          p_target_display_name?: string
          p_target_user_id?: string
        }
        Returns: undefined
      }
      log_blocked_signature_attempt: {
        Args: { p_ip_address: unknown; p_reason: string; p_user_agent: string }
        Returns: undefined
      }
      mark_stripe_event_processed: {
        Args: {
          p_event_id: string
          p_event_type: string
          p_payload_hash?: string
        }
        Returns: undefined
      }
      recalculate_fiat_balance: {
        Args: { p_currency: string; p_user_id: string }
        Returns: number
      }
      reserve_withdrawal: {
        Args: {
          p_amount: number
          p_currency: string
          p_idempotency_key: string
          p_user_id: string
        }
        Returns: Json
      }
      revoke_role: {
        Args: {
          target_role: Database["public"]["Enums"]["app_role"]
          target_user_id: string
        }
        Returns: undefined
      }
      validate_user_table_security: {
        Args: never
        Returns: {
          has_auth_uid_policy: boolean
          has_rls: boolean
          has_user_id_column: boolean
          security_status: string
          table_name: string
        }[]
      }
    }
    Enums: {
      app_role:
        | "admin"
        | "moderator"
        | "premium"
        | "user"
        | "super_admin"
        | "hr_manager"
        | "accountant"
        | "sales_manager"
        | "sales_rep"
        | "inventory_manager"
        | "warehouse_staff"
        | "logistics"
        | "marketing"
      contract_status:
        | "draft"
        | "pending_signature"
        | "active"
        | "expired"
        | "terminated"
        | "renewed"
      contract_type:
        | "software_development"
        | "investor"
        | "partner"
        | "user_agreement"
        | "admin_executive"
        | "international_partner"
        | "founder"
      invoice_status:
        | "draft"
        | "pending"
        | "paid"
        | "overdue"
        | "canceled"
        | "refunded"
      payment_method_type: "stripe" | "crypto" | "bank_transfer"
      payout_status:
        | "pending"
        | "processing"
        | "completed"
        | "failed"
        | "canceled"
      subscription_status:
        | "active"
        | "canceled"
        | "past_due"
        | "trialing"
        | "paused"
      subscription_tier: "free" | "starter" | "pro" | "enterprise"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: [
        "admin",
        "moderator",
        "premium",
        "user",
        "super_admin",
        "hr_manager",
        "accountant",
        "sales_manager",
        "sales_rep",
        "inventory_manager",
        "warehouse_staff",
        "logistics",
        "marketing",
      ],
      contract_status: [
        "draft",
        "pending_signature",
        "active",
        "expired",
        "terminated",
        "renewed",
      ],
      contract_type: [
        "software_development",
        "investor",
        "partner",
        "user_agreement",
        "admin_executive",
        "international_partner",
        "founder",
      ],
      invoice_status: [
        "draft",
        "pending",
        "paid",
        "overdue",
        "canceled",
        "refunded",
      ],
      payment_method_type: ["stripe", "crypto", "bank_transfer"],
      payout_status: [
        "pending",
        "processing",
        "completed",
        "failed",
        "canceled",
      ],
      subscription_status: [
        "active",
        "canceled",
        "past_due",
        "trialing",
        "paused",
      ],
      subscription_tier: ["free", "starter", "pro", "enterprise"],
    },
  },
} as const
