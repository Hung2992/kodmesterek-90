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
      company_audit_events: {
        Row: {
          actor_display_name: string | null
          actor_id: string | null
          actor_role: string | null
          company_id: string
          created_at: string
          event_type: Database["public"]["Enums"]["company_audit_event_type"]
          id: string
          ip_address: unknown
          metadata: Json | null
          new_values: Json | null
          old_values: Json | null
          organization_id: string | null
          user_agent: string | null
        }
        Insert: {
          actor_display_name?: string | null
          actor_id?: string | null
          actor_role?: string | null
          company_id: string
          created_at?: string
          event_type: Database["public"]["Enums"]["company_audit_event_type"]
          id?: string
          ip_address?: unknown
          metadata?: Json | null
          new_values?: Json | null
          old_values?: Json | null
          organization_id?: string | null
          user_agent?: string | null
        }
        Update: {
          actor_display_name?: string | null
          actor_id?: string | null
          actor_role?: string | null
          company_id?: string
          created_at?: string
          event_type?: Database["public"]["Enums"]["company_audit_event_type"]
          id?: string
          ip_address?: unknown
          metadata?: Json | null
          new_values?: Json | null
          old_values?: Json | null
          organization_id?: string | null
          user_agent?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "company_audit_events_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "company_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "company_audit_events_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      company_bank_accounts: {
        Row: {
          account_holder_name: string
          bank_name: string
          company_id: string
          created_at: string | null
          currency: string | null
          iban: string
          id: string
          is_primary: boolean | null
          is_verified: boolean | null
          swift_bic: string | null
          updated_at: string | null
          verified_at: string | null
        }
        Insert: {
          account_holder_name: string
          bank_name: string
          company_id: string
          created_at?: string | null
          currency?: string | null
          iban: string
          id?: string
          is_primary?: boolean | null
          is_verified?: boolean | null
          swift_bic?: string | null
          updated_at?: string | null
          verified_at?: string | null
        }
        Update: {
          account_holder_name?: string
          bank_name?: string
          company_id?: string
          created_at?: string | null
          currency?: string | null
          iban?: string
          id?: string
          is_primary?: boolean | null
          is_verified?: boolean | null
          swift_bic?: string | null
          updated_at?: string | null
          verified_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "company_bank_accounts_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "company_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      company_documents: {
        Row: {
          company_id: string
          created_at: string | null
          document_type: string
          expires_at: string | null
          file_name: string
          file_path: string
          file_size: number | null
          id: string
          mime_type: string | null
          rejection_reason: string | null
          status: string | null
          updated_at: string | null
          verified_at: string | null
          verified_by: string | null
        }
        Insert: {
          company_id: string
          created_at?: string | null
          document_type: string
          expires_at?: string | null
          file_name: string
          file_path: string
          file_size?: number | null
          id?: string
          mime_type?: string | null
          rejection_reason?: string | null
          status?: string | null
          updated_at?: string | null
          verified_at?: string | null
          verified_by?: string | null
        }
        Update: {
          company_id?: string
          created_at?: string | null
          document_type?: string
          expires_at?: string | null
          file_name?: string
          file_path?: string
          file_size?: number | null
          id?: string
          mime_type?: string | null
          rejection_reason?: string | null
          status?: string | null
          updated_at?: string | null
          verified_at?: string | null
          verified_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "company_documents_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "company_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      company_profiles: {
        Row: {
          company_email: string | null
          company_phone: string | null
          company_type: string
          created_at: string | null
          eu_vat_number: string | null
          headquarters_address: string | null
          headquarters_city: string | null
          headquarters_country: string
          headquarters_postal_code: string | null
          id: string
          is_verified: boolean | null
          legal_name: string
          onboarding_completed: boolean | null
          onboarding_completed_at: string | null
          onboarding_step: number | null
          organization_id: string | null
          registration_number: string | null
          representative_email: string | null
          representative_name: string | null
          representative_title: string | null
          tax_number: string | null
          trade_name: string | null
          updated_at: string | null
          user_id: string
          verification_method: string | null
          verified_at: string | null
          verified_by: string | null
          website: string | null
        }
        Insert: {
          company_email?: string | null
          company_phone?: string | null
          company_type?: string
          created_at?: string | null
          eu_vat_number?: string | null
          headquarters_address?: string | null
          headquarters_city?: string | null
          headquarters_country?: string
          headquarters_postal_code?: string | null
          id?: string
          is_verified?: boolean | null
          legal_name: string
          onboarding_completed?: boolean | null
          onboarding_completed_at?: string | null
          onboarding_step?: number | null
          organization_id?: string | null
          registration_number?: string | null
          representative_email?: string | null
          representative_name?: string | null
          representative_title?: string | null
          tax_number?: string | null
          trade_name?: string | null
          updated_at?: string | null
          user_id: string
          verification_method?: string | null
          verified_at?: string | null
          verified_by?: string | null
          website?: string | null
        }
        Update: {
          company_email?: string | null
          company_phone?: string | null
          company_type?: string
          created_at?: string | null
          eu_vat_number?: string | null
          headquarters_address?: string | null
          headquarters_city?: string | null
          headquarters_country?: string
          headquarters_postal_code?: string | null
          id?: string
          is_verified?: boolean | null
          legal_name?: string
          onboarding_completed?: boolean | null
          onboarding_completed_at?: string | null
          onboarding_step?: number | null
          organization_id?: string | null
          registration_number?: string | null
          representative_email?: string | null
          representative_name?: string | null
          representative_title?: string | null
          tax_number?: string | null
          trade_name?: string | null
          updated_at?: string | null
          user_id?: string
          verification_method?: string | null
          verified_at?: string | null
          verified_by?: string | null
          website?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "company_profiles_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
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
      crm_activities: {
        Row: {
          activity_type: string
          assigned_to: string | null
          completed_at: string | null
          contact_id: string | null
          created_at: string | null
          created_by: string
          deal_id: string | null
          description: string | null
          duration_minutes: number | null
          id: string
          is_completed: boolean | null
          lead_id: string | null
          organization_id: string | null
          outcome: string | null
          scheduled_at: string | null
          subject: string
          updated_at: string | null
        }
        Insert: {
          activity_type: string
          assigned_to?: string | null
          completed_at?: string | null
          contact_id?: string | null
          created_at?: string | null
          created_by: string
          deal_id?: string | null
          description?: string | null
          duration_minutes?: number | null
          id?: string
          is_completed?: boolean | null
          lead_id?: string | null
          organization_id?: string | null
          outcome?: string | null
          scheduled_at?: string | null
          subject: string
          updated_at?: string | null
        }
        Update: {
          activity_type?: string
          assigned_to?: string | null
          completed_at?: string | null
          contact_id?: string | null
          created_at?: string | null
          created_by?: string
          deal_id?: string | null
          description?: string | null
          duration_minutes?: number | null
          id?: string
          is_completed?: boolean | null
          lead_id?: string | null
          organization_id?: string | null
          outcome?: string | null
          scheduled_at?: string | null
          subject?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "crm_activities_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "crm_contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crm_activities_deal_id_fkey"
            columns: ["deal_id"]
            isOneToOne: false
            referencedRelation: "crm_deals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crm_activities_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "crm_leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crm_activities_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      crm_contacts: {
        Row: {
          address: string | null
          assigned_to: string | null
          city: string | null
          company: string | null
          country: string | null
          created_at: string | null
          email: string | null
          first_name: string
          id: string
          job_title: string | null
          last_contacted_at: string | null
          last_name: string
          mobile: string | null
          notes: string | null
          organization_id: string | null
          phone: string | null
          source: string | null
          status: string | null
          tags: string[] | null
          updated_at: string | null
        }
        Insert: {
          address?: string | null
          assigned_to?: string | null
          city?: string | null
          company?: string | null
          country?: string | null
          created_at?: string | null
          email?: string | null
          first_name: string
          id?: string
          job_title?: string | null
          last_contacted_at?: string | null
          last_name: string
          mobile?: string | null
          notes?: string | null
          organization_id?: string | null
          phone?: string | null
          source?: string | null
          status?: string | null
          tags?: string[] | null
          updated_at?: string | null
        }
        Update: {
          address?: string | null
          assigned_to?: string | null
          city?: string | null
          company?: string | null
          country?: string | null
          created_at?: string | null
          email?: string | null
          first_name?: string
          id?: string
          job_title?: string | null
          last_contacted_at?: string | null
          last_name?: string
          mobile?: string | null
          notes?: string | null
          organization_id?: string | null
          phone?: string | null
          source?: string | null
          status?: string | null
          tags?: string[] | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "crm_contacts_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      crm_deals: {
        Row: {
          actual_close_date: string | null
          assigned_to: string | null
          competitors: string[] | null
          contact_id: string | null
          created_at: string | null
          currency: string | null
          description: string | null
          expected_close_date: string | null
          id: string
          lead_id: string | null
          lost_reason: string | null
          notes: string | null
          organization_id: string | null
          probability: number | null
          stage: string | null
          tags: string[] | null
          title: string
          updated_at: string | null
          value: number | null
          won_reason: string | null
        }
        Insert: {
          actual_close_date?: string | null
          assigned_to?: string | null
          competitors?: string[] | null
          contact_id?: string | null
          created_at?: string | null
          currency?: string | null
          description?: string | null
          expected_close_date?: string | null
          id?: string
          lead_id?: string | null
          lost_reason?: string | null
          notes?: string | null
          organization_id?: string | null
          probability?: number | null
          stage?: string | null
          tags?: string[] | null
          title: string
          updated_at?: string | null
          value?: number | null
          won_reason?: string | null
        }
        Update: {
          actual_close_date?: string | null
          assigned_to?: string | null
          competitors?: string[] | null
          contact_id?: string | null
          created_at?: string | null
          currency?: string | null
          description?: string | null
          expected_close_date?: string | null
          id?: string
          lead_id?: string | null
          lost_reason?: string | null
          notes?: string | null
          organization_id?: string | null
          probability?: number | null
          stage?: string | null
          tags?: string[] | null
          title?: string
          updated_at?: string | null
          value?: number | null
          won_reason?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "crm_deals_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "crm_contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crm_deals_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "crm_leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crm_deals_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      crm_leads: {
        Row: {
          assigned_to: string | null
          contact_id: string | null
          converted_at: string | null
          converted_to_deal_id: string | null
          created_at: string | null
          currency: string | null
          description: string | null
          estimated_value: number | null
          id: string
          lost_reason: string | null
          next_follow_up: string | null
          organization_id: string | null
          priority: string | null
          source: string | null
          status: string | null
          tags: string[] | null
          title: string
          updated_at: string | null
        }
        Insert: {
          assigned_to?: string | null
          contact_id?: string | null
          converted_at?: string | null
          converted_to_deal_id?: string | null
          created_at?: string | null
          currency?: string | null
          description?: string | null
          estimated_value?: number | null
          id?: string
          lost_reason?: string | null
          next_follow_up?: string | null
          organization_id?: string | null
          priority?: string | null
          source?: string | null
          status?: string | null
          tags?: string[] | null
          title: string
          updated_at?: string | null
        }
        Update: {
          assigned_to?: string | null
          contact_id?: string | null
          converted_at?: string | null
          converted_to_deal_id?: string | null
          created_at?: string | null
          currency?: string | null
          description?: string | null
          estimated_value?: number | null
          id?: string
          lost_reason?: string | null
          next_follow_up?: string | null
          organization_id?: string | null
          priority?: string | null
          source?: string | null
          status?: string | null
          tags?: string[] | null
          title?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "crm_leads_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "crm_contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crm_leads_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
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
      email_campaign_subscribers: {
        Row: {
          bounce_reason: string | null
          campaign_id: string
          clicked_at: string | null
          contact_id: string | null
          created_at: string | null
          delivered_at: string | null
          email: string
          id: string
          opened_at: string | null
          sent_at: string | null
          status: string | null
        }
        Insert: {
          bounce_reason?: string | null
          campaign_id: string
          clicked_at?: string | null
          contact_id?: string | null
          created_at?: string | null
          delivered_at?: string | null
          email: string
          id?: string
          opened_at?: string | null
          sent_at?: string | null
          status?: string | null
        }
        Update: {
          bounce_reason?: string | null
          campaign_id?: string
          clicked_at?: string | null
          contact_id?: string | null
          created_at?: string | null
          delivered_at?: string | null
          email?: string
          id?: string
          opened_at?: string | null
          sent_at?: string | null
          status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "email_campaign_subscribers_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "email_campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "email_campaign_subscribers_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "crm_contacts"
            referencedColumns: ["id"]
          },
        ]
      }
      email_campaigns: {
        Row: {
          bounced_count: number | null
          click_rate: number | null
          clicked_count: number | null
          content: string
          content_html: string | null
          created_at: string | null
          created_by: string
          delivered_count: number | null
          from_email: string | null
          from_name: string | null
          id: string
          name: string
          open_rate: number | null
          opened_count: number | null
          organization_id: string | null
          scheduled_at: string | null
          sent_at: string | null
          sent_count: number | null
          status: string | null
          subject: string
          tags: string[] | null
          total_recipients: number | null
          unsubscribed_count: number | null
          updated_at: string | null
        }
        Insert: {
          bounced_count?: number | null
          click_rate?: number | null
          clicked_count?: number | null
          content: string
          content_html?: string | null
          created_at?: string | null
          created_by: string
          delivered_count?: number | null
          from_email?: string | null
          from_name?: string | null
          id?: string
          name: string
          open_rate?: number | null
          opened_count?: number | null
          organization_id?: string | null
          scheduled_at?: string | null
          sent_at?: string | null
          sent_count?: number | null
          status?: string | null
          subject: string
          tags?: string[] | null
          total_recipients?: number | null
          unsubscribed_count?: number | null
          updated_at?: string | null
        }
        Update: {
          bounced_count?: number | null
          click_rate?: number | null
          clicked_count?: number | null
          content?: string
          content_html?: string | null
          created_at?: string | null
          created_by?: string
          delivered_count?: number | null
          from_email?: string | null
          from_name?: string | null
          id?: string
          name?: string
          open_rate?: number | null
          opened_count?: number | null
          organization_id?: string | null
          scheduled_at?: string | null
          sent_at?: string | null
          sent_count?: number | null
          status?: string | null
          subject?: string
          tags?: string[] | null
          total_recipients?: number | null
          unsubscribed_count?: number | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "email_campaigns_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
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
      inventory_movements: {
        Row: {
          batch_number: string | null
          created_at: string | null
          from_warehouse_id: string | null
          id: string
          movement_type: string
          notes: string | null
          performed_by: string
          product_id: string
          quantity: number
          reason: string | null
          reference_id: string | null
          reference_type: string | null
          to_warehouse_id: string | null
          warehouse_id: string
        }
        Insert: {
          batch_number?: string | null
          created_at?: string | null
          from_warehouse_id?: string | null
          id?: string
          movement_type: string
          notes?: string | null
          performed_by: string
          product_id: string
          quantity: number
          reason?: string | null
          reference_id?: string | null
          reference_type?: string | null
          to_warehouse_id?: string | null
          warehouse_id: string
        }
        Update: {
          batch_number?: string | null
          created_at?: string | null
          from_warehouse_id?: string | null
          id?: string
          movement_type?: string
          notes?: string | null
          performed_by?: string
          product_id?: string
          quantity?: number
          reason?: string | null
          reference_id?: string | null
          reference_type?: string | null
          to_warehouse_id?: string | null
          warehouse_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "inventory_movements_from_warehouse_id_fkey"
            columns: ["from_warehouse_id"]
            isOneToOne: false
            referencedRelation: "warehouses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_movements_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "inventory_products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_movements_to_warehouse_id_fkey"
            columns: ["to_warehouse_id"]
            isOneToOne: false
            referencedRelation: "warehouses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_movements_warehouse_id_fkey"
            columns: ["warehouse_id"]
            isOneToOne: false
            referencedRelation: "warehouses"
            referencedColumns: ["id"]
          },
        ]
      }
      inventory_products: {
        Row: {
          barcode: string | null
          category: string | null
          created_at: string | null
          currency: string | null
          description: string | null
          dimensions_cm: string | null
          id: string
          image_url: string | null
          is_active: boolean | null
          max_stock_level: number | null
          min_stock_level: number | null
          name: string
          organization_id: string | null
          reorder_point: number | null
          reorder_quantity: number | null
          sku: string
          unit: string | null
          unit_cost: number | null
          unit_price: number | null
          updated_at: string | null
          weight_kg: number | null
        }
        Insert: {
          barcode?: string | null
          category?: string | null
          created_at?: string | null
          currency?: string | null
          description?: string | null
          dimensions_cm?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean | null
          max_stock_level?: number | null
          min_stock_level?: number | null
          name: string
          organization_id?: string | null
          reorder_point?: number | null
          reorder_quantity?: number | null
          sku: string
          unit?: string | null
          unit_cost?: number | null
          unit_price?: number | null
          updated_at?: string | null
          weight_kg?: number | null
        }
        Update: {
          barcode?: string | null
          category?: string | null
          created_at?: string | null
          currency?: string | null
          description?: string | null
          dimensions_cm?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean | null
          max_stock_level?: number | null
          min_stock_level?: number | null
          name?: string
          organization_id?: string | null
          reorder_point?: number | null
          reorder_quantity?: number | null
          sku?: string
          unit?: string | null
          unit_cost?: number | null
          unit_price?: number | null
          updated_at?: string | null
          weight_kg?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "inventory_products_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      inventory_stock: {
        Row: {
          available_quantity: number | null
          batch_number: string | null
          created_at: string | null
          expiry_date: string | null
          id: string
          last_counted_at: string | null
          location_code: string | null
          product_id: string
          quantity: number
          reserved_quantity: number | null
          updated_at: string | null
          warehouse_id: string
        }
        Insert: {
          available_quantity?: number | null
          batch_number?: string | null
          created_at?: string | null
          expiry_date?: string | null
          id?: string
          last_counted_at?: string | null
          location_code?: string | null
          product_id: string
          quantity?: number
          reserved_quantity?: number | null
          updated_at?: string | null
          warehouse_id: string
        }
        Update: {
          available_quantity?: number | null
          batch_number?: string | null
          created_at?: string | null
          expiry_date?: string | null
          id?: string
          last_counted_at?: string | null
          location_code?: string | null
          product_id?: string
          quantity?: number
          reserved_quantity?: number | null
          updated_at?: string | null
          warehouse_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "inventory_stock_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "inventory_products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_stock_warehouse_id_fkey"
            columns: ["warehouse_id"]
            isOneToOne: false
            referencedRelation: "warehouses"
            referencedColumns: ["id"]
          },
        ]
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
      leave_balances: {
        Row: {
          annual_allowance: number | null
          carried_over: number | null
          created_at: string | null
          id: string
          organization_id: string | null
          remaining_days: number | null
          sick_allowance: number | null
          updated_at: string | null
          used_annual: number | null
          used_sick: number | null
          user_id: string
          year: number
        }
        Insert: {
          annual_allowance?: number | null
          carried_over?: number | null
          created_at?: string | null
          id?: string
          organization_id?: string | null
          remaining_days?: number | null
          sick_allowance?: number | null
          updated_at?: string | null
          used_annual?: number | null
          used_sick?: number | null
          user_id: string
          year?: number
        }
        Update: {
          annual_allowance?: number | null
          carried_over?: number | null
          created_at?: string | null
          id?: string
          organization_id?: string | null
          remaining_days?: number | null
          sick_allowance?: number | null
          updated_at?: string | null
          used_annual?: number | null
          used_sick?: number | null
          user_id?: string
          year?: number
        }
        Relationships: [
          {
            foreignKeyName: "leave_balances_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      leave_requests: {
        Row: {
          attachment_url: string | null
          created_at: string | null
          days_count: number
          end_date: string
          id: string
          leave_type: string
          organization_id: string | null
          reason: string | null
          review_notes: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          start_date: string
          status: string | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          attachment_url?: string | null
          created_at?: string | null
          days_count: number
          end_date: string
          id?: string
          leave_type: string
          organization_id?: string | null
          reason?: string | null
          review_notes?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          start_date: string
          status?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          attachment_url?: string | null
          created_at?: string | null
          days_count?: number
          end_date?: string
          id?: string
          leave_type?: string
          organization_id?: string | null
          reason?: string | null
          review_notes?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          start_date?: string
          status?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "leave_requests_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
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
      payroll_records: {
        Row: {
          bank_reference: string | null
          base_salary: number
          bonuses: number | null
          created_at: string | null
          currency: string | null
          deductions: number | null
          id: string
          net_pay: number | null
          notes: string | null
          organization_id: string | null
          overtime_hours: number | null
          overtime_pay: number | null
          pay_period_end: string
          pay_period_start: string
          payment_date: string | null
          payment_method: string | null
          status: string | null
          tax_amount: number | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          bank_reference?: string | null
          base_salary: number
          bonuses?: number | null
          created_at?: string | null
          currency?: string | null
          deductions?: number | null
          id?: string
          net_pay?: number | null
          notes?: string | null
          organization_id?: string | null
          overtime_hours?: number | null
          overtime_pay?: number | null
          pay_period_end: string
          pay_period_start: string
          payment_date?: string | null
          payment_method?: string | null
          status?: string | null
          tax_amount?: number | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          bank_reference?: string | null
          base_salary?: number
          bonuses?: number | null
          created_at?: string | null
          currency?: string | null
          deductions?: number | null
          id?: string
          net_pay?: number | null
          notes?: string | null
          organization_id?: string | null
          overtime_hours?: number | null
          overtime_pay?: number | null
          pay_period_end?: string
          pay_period_start?: string
          payment_date?: string | null
          payment_method?: string | null
          status?: string | null
          tax_amount?: number | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "payroll_records_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      performance_reviews: {
        Row: {
          acknowledged_at: string | null
          areas_for_improvement: string | null
          communication_rating: number | null
          created_at: string | null
          employee_comments: string | null
          goals_achieved: string | null
          goals_next_period: string | null
          id: string
          organization_id: string | null
          overall_rating: number | null
          performance_rating: number | null
          review_period_end: string
          review_period_start: string
          reviewer_comments: string | null
          reviewer_id: string
          status: string | null
          strengths: string | null
          submitted_at: string | null
          teamwork_rating: number | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          acknowledged_at?: string | null
          areas_for_improvement?: string | null
          communication_rating?: number | null
          created_at?: string | null
          employee_comments?: string | null
          goals_achieved?: string | null
          goals_next_period?: string | null
          id?: string
          organization_id?: string | null
          overall_rating?: number | null
          performance_rating?: number | null
          review_period_end: string
          review_period_start: string
          reviewer_comments?: string | null
          reviewer_id: string
          status?: string | null
          strengths?: string | null
          submitted_at?: string | null
          teamwork_rating?: number | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          acknowledged_at?: string | null
          areas_for_improvement?: string | null
          communication_rating?: number | null
          created_at?: string | null
          employee_comments?: string | null
          goals_achieved?: string | null
          goals_next_period?: string | null
          id?: string
          organization_id?: string | null
          overall_rating?: number | null
          performance_rating?: number | null
          review_period_end?: string
          review_period_start?: string
          reviewer_comments?: string | null
          reviewer_id?: string
          status?: string | null
          strengths?: string | null
          submitted_at?: string | null
          teamwork_rating?: number | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "performance_reviews_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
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
      revenue_reports: {
        Row: {
          calculated_fee: number
          confirmed_at: string | null
          confirmed_by: string | null
          contract_id: string
          created_at: string
          declaration_notes: string | null
          declared_at: string | null
          declared_revenue: number | null
          id: string
          min_fee_applied: boolean
          platform_revenue: number
          platform_transactions_count: number
          report_month: string
          status: string
          stripe_last_sync: string | null
          stripe_revenue: number
          total_revenue: number | null
          updated_at: string
          user_id: string
        }
        Insert: {
          calculated_fee?: number
          confirmed_at?: string | null
          confirmed_by?: string | null
          contract_id: string
          created_at?: string
          declaration_notes?: string | null
          declared_at?: string | null
          declared_revenue?: number | null
          id?: string
          min_fee_applied?: boolean
          platform_revenue?: number
          platform_transactions_count?: number
          report_month: string
          status?: string
          stripe_last_sync?: string | null
          stripe_revenue?: number
          total_revenue?: number | null
          updated_at?: string
          user_id: string
        }
        Update: {
          calculated_fee?: number
          confirmed_at?: string | null
          confirmed_by?: string | null
          contract_id?: string
          created_at?: string
          declaration_notes?: string | null
          declared_at?: string | null
          declared_revenue?: number | null
          id?: string
          min_fee_applied?: boolean
          platform_revenue?: number
          platform_transactions_count?: number
          report_month?: string
          status?: string
          stripe_last_sync?: string | null
          stripe_revenue?: number
          total_revenue?: number | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "revenue_reports_contract_id_fkey"
            columns: ["contract_id"]
            isOneToOne: false
            referencedRelation: "revenue_share_contracts"
            referencedColumns: ["id"]
          },
        ]
      }
      revenue_share_contracts: {
        Row: {
          acceptance_ip: unknown
          acceptance_user_agent: string | null
          contract_number: string
          created_at: string
          effective_from: string
          effective_until: string | null
          id: string
          min_monthly_fee: number | null
          revenue_share_percentage: number
          signature_contract_id: string | null
          status: string
          stripe_connect_account_id: string | null
          stripe_connect_status: string | null
          terms_accepted_at: string | null
          terms_version: string | null
          tier: string
          tier_display_name: string
          trial_ends_at: string | null
          trial_months: number
          updated_at: string
          user_id: string
        }
        Insert: {
          acceptance_ip?: unknown
          acceptance_user_agent?: string | null
          contract_number: string
          created_at?: string
          effective_from?: string
          effective_until?: string | null
          id?: string
          min_monthly_fee?: number | null
          revenue_share_percentage?: number
          signature_contract_id?: string | null
          status?: string
          stripe_connect_account_id?: string | null
          stripe_connect_status?: string | null
          terms_accepted_at?: string | null
          terms_version?: string | null
          tier: string
          tier_display_name: string
          trial_ends_at?: string | null
          trial_months?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          acceptance_ip?: unknown
          acceptance_user_agent?: string | null
          contract_number?: string
          created_at?: string
          effective_from?: string
          effective_until?: string | null
          id?: string
          min_monthly_fee?: number | null
          revenue_share_percentage?: number
          signature_contract_id?: string | null
          status?: string
          stripe_connect_account_id?: string | null
          stripe_connect_status?: string | null
          terms_accepted_at?: string | null
          terms_version?: string | null
          tier?: string
          tier_display_name?: string
          trial_ends_at?: string | null
          trial_months?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "revenue_share_contracts_signature_contract_id_fkey"
            columns: ["signature_contract_id"]
            isOneToOne: false
            referencedRelation: "contracts"
            referencedColumns: ["id"]
          },
        ]
      }
      revenue_share_payments: {
        Row: {
          amount: number
          contract_id: string
          created_at: string
          currency: string
          due_date: string
          failure_reason: string | null
          id: string
          paid_at: string | null
          payment_method: string
          report_id: string
          retry_count: number
          status: string
          stripe_invoice_id: string | null
          stripe_payment_intent_id: string | null
          stripe_transfer_id: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          amount: number
          contract_id: string
          created_at?: string
          currency?: string
          due_date: string
          failure_reason?: string | null
          id?: string
          paid_at?: string | null
          payment_method: string
          report_id: string
          retry_count?: number
          status?: string
          stripe_invoice_id?: string | null
          stripe_payment_intent_id?: string | null
          stripe_transfer_id?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          amount?: number
          contract_id?: string
          created_at?: string
          currency?: string
          due_date?: string
          failure_reason?: string | null
          id?: string
          paid_at?: string | null
          payment_method?: string
          report_id?: string
          retry_count?: number
          status?: string
          stripe_invoice_id?: string | null
          stripe_payment_intent_id?: string | null
          stripe_transfer_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "revenue_share_payments_contract_id_fkey"
            columns: ["contract_id"]
            isOneToOne: false
            referencedRelation: "revenue_share_contracts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "revenue_share_payments_report_id_fkey"
            columns: ["report_id"]
            isOneToOne: false
            referencedRelation: "revenue_reports"
            referencedColumns: ["id"]
          },
        ]
      }
      revenue_share_tiers: {
        Row: {
          api_access: boolean
          created_at: string
          description: string | null
          display_name: string
          features: Json
          id: string
          is_active: boolean
          max_storage_gb: number | null
          max_users: number | null
          min_monthly_fee: number | null
          priority_support: boolean
          revenue_share_percentage: number
          updated_at: string
        }
        Insert: {
          api_access?: boolean
          created_at?: string
          description?: string | null
          display_name: string
          features?: Json
          id: string
          is_active?: boolean
          max_storage_gb?: number | null
          max_users?: number | null
          min_monthly_fee?: number | null
          priority_support?: boolean
          revenue_share_percentage?: number
          updated_at?: string
        }
        Update: {
          api_access?: boolean
          created_at?: string
          description?: string | null
          display_name?: string
          features?: Json
          id?: string
          is_active?: boolean
          max_storage_gb?: number | null
          max_users?: number | null
          min_monthly_fee?: number | null
          priority_support?: boolean
          revenue_share_percentage?: number
          updated_at?: string
        }
        Relationships: []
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
      shipments: {
        Row: {
          actual_delivery: string | null
          carrier: string | null
          created_at: string | null
          created_by: string
          currency: string | null
          destination_address: string
          destination_city: string | null
          destination_country: string | null
          destination_postal_code: string | null
          dimensions_cm: string | null
          estimated_delivery: string | null
          id: string
          insurance_value: number | null
          order_reference: string | null
          organization_id: string | null
          origin_warehouse_id: string | null
          package_count: number | null
          proof_of_delivery_url: string | null
          recipient_email: string | null
          recipient_name: string
          recipient_phone: string | null
          shipment_number: string
          shipped_at: string | null
          shipping_cost: number | null
          special_instructions: string | null
          status: string | null
          tracking_number: string | null
          tracking_url: string | null
          updated_at: string | null
          weight_kg: number | null
        }
        Insert: {
          actual_delivery?: string | null
          carrier?: string | null
          created_at?: string | null
          created_by: string
          currency?: string | null
          destination_address: string
          destination_city?: string | null
          destination_country?: string | null
          destination_postal_code?: string | null
          dimensions_cm?: string | null
          estimated_delivery?: string | null
          id?: string
          insurance_value?: number | null
          order_reference?: string | null
          organization_id?: string | null
          origin_warehouse_id?: string | null
          package_count?: number | null
          proof_of_delivery_url?: string | null
          recipient_email?: string | null
          recipient_name: string
          recipient_phone?: string | null
          shipment_number: string
          shipped_at?: string | null
          shipping_cost?: number | null
          special_instructions?: string | null
          status?: string | null
          tracking_number?: string | null
          tracking_url?: string | null
          updated_at?: string | null
          weight_kg?: number | null
        }
        Update: {
          actual_delivery?: string | null
          carrier?: string | null
          created_at?: string | null
          created_by?: string
          currency?: string | null
          destination_address?: string
          destination_city?: string | null
          destination_country?: string | null
          destination_postal_code?: string | null
          dimensions_cm?: string | null
          estimated_delivery?: string | null
          id?: string
          insurance_value?: number | null
          order_reference?: string | null
          organization_id?: string | null
          origin_warehouse_id?: string | null
          package_count?: number | null
          proof_of_delivery_url?: string | null
          recipient_email?: string | null
          recipient_name?: string
          recipient_phone?: string | null
          shipment_number?: string
          shipped_at?: string | null
          shipping_cost?: number | null
          special_instructions?: string | null
          status?: string | null
          tracking_number?: string | null
          tracking_url?: string | null
          updated_at?: string | null
          weight_kg?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "shipments_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shipments_origin_warehouse_id_fkey"
            columns: ["origin_warehouse_id"]
            isOneToOne: false
            referencedRelation: "warehouses"
            referencedColumns: ["id"]
          },
        ]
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
      time_entries: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          billable: boolean | null
          break_minutes: number | null
          created_at: string | null
          date: string
          end_time: string | null
          hourly_rate: number | null
          id: string
          notes: string | null
          organization_id: string | null
          project_id: string | null
          start_time: string
          status: string | null
          task_description: string | null
          total_hours: number | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          billable?: boolean | null
          break_minutes?: number | null
          created_at?: string | null
          date?: string
          end_time?: string | null
          hourly_rate?: number | null
          id?: string
          notes?: string | null
          organization_id?: string | null
          project_id?: string | null
          start_time: string
          status?: string | null
          task_description?: string | null
          total_hours?: number | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          billable?: boolean | null
          break_minutes?: number | null
          created_at?: string | null
          date?: string
          end_time?: string | null
          hourly_rate?: number | null
          id?: string
          notes?: string | null
          organization_id?: string | null
          project_id?: string | null
          start_time?: string
          status?: string | null
          task_description?: string | null
          total_hours?: number | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "time_entries_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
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
      warehouses: {
        Row: {
          address: string | null
          capacity_units: number | null
          city: string | null
          code: string | null
          country: string | null
          created_at: string | null
          id: string
          is_active: boolean | null
          manager_id: string | null
          name: string
          notes: string | null
          organization_id: string | null
          updated_at: string | null
        }
        Insert: {
          address?: string | null
          capacity_units?: number | null
          city?: string | null
          code?: string | null
          country?: string | null
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          manager_id?: string | null
          name: string
          notes?: string | null
          organization_id?: string | null
          updated_at?: string | null
        }
        Update: {
          address?: string | null
          capacity_units?: number | null
          city?: string | null
          code?: string | null
          country?: string | null
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          manager_id?: string | null
          name?: string
          notes?: string | null
          organization_id?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "warehouses_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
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
      calculate_revenue_share_fee: {
        Args: { p_contract_id: string; p_month: string }
        Returns: number
      }
      calculate_revenue_share_fee_only: {
        Args: { p_contract_id: string; p_month: string }
        Returns: {
          fee: number
          in_trial: boolean
          min_applied: boolean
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
      ensure_monthly_revenue_report: {
        Args: { p_contract_id: string; p_month?: string }
        Returns: string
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
      log_company_audit_event: {
        Args: {
          _company_id: string
          _event_type: Database["public"]["Enums"]["company_audit_event_type"]
          _metadata?: Json
          _new_values?: Json
          _old_values?: Json
        }
        Returns: string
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
      company_audit_event_type:
        | "verification_granted"
        | "verification_revoked"
        | "profile_updated"
        | "document_uploaded"
        | "document_verified"
        | "document_rejected"
        | "bank_account_added"
        | "bank_account_verified"
        | "onboarding_started"
        | "onboarding_completed"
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
      company_audit_event_type: [
        "verification_granted",
        "verification_revoked",
        "profile_updated",
        "document_uploaded",
        "document_verified",
        "document_rejected",
        "bank_account_added",
        "bank_account_verified",
        "onboarding_started",
        "onboarding_completed",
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
