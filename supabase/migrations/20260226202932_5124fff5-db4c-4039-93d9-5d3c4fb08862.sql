UPDATE public.platform_bank_accounts
SET 
  iban = 'HU35 1177 3360 0288 4015 0000 0000',
  swift_bic = 'OTPVHUHB',
  updated_at = now()
WHERE id = '4a2b9e1b-0adc-4469-b511-1f7e3509d5d0';
