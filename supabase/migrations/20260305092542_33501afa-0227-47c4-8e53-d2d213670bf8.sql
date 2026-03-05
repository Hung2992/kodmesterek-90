-- Add wise_recipient_id to user_bank_accounts for recipient reuse
ALTER TABLE public.user_bank_accounts
  ADD COLUMN IF NOT EXISTS wise_recipient_id bigint;

-- Add payout_logs table for audit trail
CREATE TABLE IF NOT EXISTS public.payout_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  payout_id uuid NOT NULL REFERENCES public.payout_requests(id) ON DELETE CASCADE,
  wise_transfer_id text,
  wise_quote_id text,
  wise_recipient_id text,
  status text NOT NULL,
  amount numeric(18,2),
  currency text DEFAULT 'HUF',
  rate numeric(12,6),
  fee numeric(12,4),
  error_message text,
  metadata jsonb,
  created_at timestamptz DEFAULT now() NOT NULL
);

ALTER TABLE public.payout_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage payout_logs"
  ON public.payout_logs
  FOR ALL
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE INDEX IF NOT EXISTS idx_payout_logs_payout_id ON public.payout_logs(payout_id);
CREATE INDEX IF NOT EXISTS idx_payout_logs_wise_transfer_id ON public.payout_logs(wise_transfer_id);