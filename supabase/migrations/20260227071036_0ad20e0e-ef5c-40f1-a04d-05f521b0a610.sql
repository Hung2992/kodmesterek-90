
CREATE INDEX IF NOT EXISTS idx_compliance_audit_created_at
  ON public.payroll_compliance_audit (created_at);

CREATE INDEX IF NOT EXISTS idx_financial_event_stream_created_at
  ON public.financial_event_stream (created_at);

CREATE INDEX IF NOT EXISTS idx_execution_provenance_created_at
  ON public.execution_provenance (created_at);
