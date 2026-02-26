
-- Fix: ledger_balances view should be SECURITY INVOKER (default, but explicit)
DROP VIEW IF EXISTS public.ledger_balances;

CREATE VIEW public.ledger_balances
WITH (security_invoker = true)
AS
SELECT
  la.id AS account_id,
  la.code,
  la.name,
  la.type,
  COALESCE(SUM(jl.debit), 0) AS total_debit,
  COALESCE(SUM(jl.credit), 0) AS total_credit,
  CASE
    WHEN la.type IN ('asset','expense') THEN COALESCE(SUM(jl.debit),0) - COALESCE(SUM(jl.credit),0)
    ELSE COALESCE(SUM(jl.credit),0) - COALESCE(SUM(jl.debit),0)
  END AS balance
FROM public.ledger_accounts la
LEFT JOIN public.journal_lines jl ON jl.ledger_account_id = la.id
LEFT JOIN public.journal_entries je ON je.id = jl.journal_entry_id AND je.posted = true
GROUP BY la.id, la.code, la.name, la.type;
