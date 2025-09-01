-- SQL Snippet Pack a Subscription Status Teszteléshez
-- Használd ezeket a snippet-eket a különböző subscription állapotok szimulálásához

-- 1. AKTÍV ELŐFIZETÉS SZIMULÁLÁSA (90 nap van hátra)
-- Cseréld ki 'user@example.com'-et a saját email címedre
INSERT INTO subscribers (email, stripe_customer_id, subscribed, subscription_tier, subscription_end, updated_at)
VALUES (
  'user@example.com', 
  'cus_test_12345',
  true,
  'Premium',
  NOW() + INTERVAL '90 days',
  NOW()
)
ON CONFLICT (email) 
DO UPDATE SET 
  subscribed = true,
  subscription_tier = 'Premium',
  subscription_end = NOW() + INTERVAL '90 days',
  updated_at = NOW();

-- 2. HAMAROSAN LEJÁRÓ ELŐFIZETÉS (7 nap van hátra - piros ikon)
INSERT INTO subscribers (email, stripe_customer_id, subscribed, subscription_tier, subscription_end, updated_at)
VALUES (
  'user@example.com', 
  'cus_test_12345',
  true,
  'Premium',
  NOW() + INTERVAL '7 days',
  NOW()
)
ON CONFLICT (email) 
DO UPDATE SET 
  subscribed = true,
  subscription_tier = 'Premium',
  subscription_end = NOW() + INTERVAL '7 days',
  updated_at = NOW();

-- 3. KÖZELEDŐ LEJÁRAT (25 nap van hátra - narancssárga ikon)
INSERT INTO subscribers (email, stripe_customer_id, subscribed, subscription_tier, subscription_end, updated_at)
VALUES (
  'user@example.com', 
  'cus_test_12345',
  true,
  'Premium',
  NOW() + INTERVAL '25 days',
  NOW()
)
ON CONFLICT (email) 
DO UPDATE SET 
  subscribed = true,
  subscription_tier = 'Premium',
  subscription_end = NOW() + INTERVAL '25 days',
  updated_at = NOW();

-- 4. LEJÁRT ELŐFIZETÉS (tegnap lejárt - piros ikon)
INSERT INTO subscribers (email, stripe_customer_id, subscribed, subscription_tier, subscription_end, updated_at)
VALUES (
  'user@example.com', 
  'cus_test_12345',
  false,
  'Premium',
  NOW() - INTERVAL '1 day',
  NOW()
)
ON CONFLICT (email) 
DO UPDATE SET 
  subscribed = false,
  subscription_tier = 'Premium',
  subscription_end = NOW() - INTERVAL '1 day',
  updated_at = NOW();

-- 5. INGYENES FELHASZNÁLÓ (nincs előfizetés)
INSERT INTO subscribers (email, stripe_customer_id, subscribed, subscription_tier, subscription_end, updated_at)
VALUES (
  'user@example.com', 
  NULL,
  false,
  NULL,
  NULL,
  NOW()
)
ON CONFLICT (email) 
DO UPDATE SET 
  subscribed = false,
  subscription_tier = NULL,
  subscription_end = NULL,
  updated_at = NOW();

-- 6. BASIC CSOMAG AKTÍV (más tier teszteléshez)
INSERT INTO subscribers (email, stripe_customer_id, subscribed, subscription_tier, subscription_end, updated_at)
VALUES (
  'user@example.com', 
  'cus_test_67890',
  true,
  'Basic',
  NOW() + INTERVAL '30 days',
  NOW()
)
ON CONFLICT (email) 
DO UPDATE SET 
  subscribed = true,
  subscription_tier = 'Basic',
  subscription_end = NOW() + INTERVAL '30 days',
  updated_at = NOW();

-- GYORS STÁTUSZ ELLENŐRZÉS
-- Ez a query megmutatja a jelenlegi subscription állapotod
SELECT 
  email,
  subscribed,
  subscription_tier,
  subscription_end,
  CASE 
    WHEN subscription_end IS NULL THEN 'Nincs előfizetés'
    WHEN subscription_end < NOW() THEN 'Lejárt'
    WHEN subscription_end < NOW() + INTERVAL '7 days' THEN 'Hamarosan lejár (7 nap)'
    WHEN subscription_end < NOW() + INTERVAL '30 days' THEN 'Közeledik a lejárat (30 nap)'
    ELSE 'Aktív'
  END as status_text,
  EXTRACT(DAYS FROM (subscription_end - NOW())) as days_remaining
FROM subscribers 
WHERE email = 'user@example.com';