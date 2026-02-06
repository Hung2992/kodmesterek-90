# Auth Hardening Guide - Production Checklist

Ez a dokumentum összefoglalja a Supabase Authentication production-ready konfigurálásához szükséges lépéseket.

## 🔐 1. Supabase Dashboard Beállítások

### Authentication → Providers → Email
- [ ] **Confirm email**: ✅ ON (production)
- [ ] **Secure email change**: ✅ ON
- [ ] **Double confirm email changes**: ✅ ON

### Authentication → Providers → CAPTCHA
- [ ] **Cloudflare Turnstile**: ✅ ON (ajánlott)
- [ ] Site Key beállítása: `VITE_TURNSTILE_SITE_KEY` env var

### Authentication → Rate Limits
Supabase Dashboard → Authentication → Rate Limits:

| Endpoint | Ajánlott limit |
|----------|---------------|
| Sign up | 3/hour/IP |
| Sign in | 10/hour/IP |
| Token refresh | 100/hour/user |
| Password recovery | 3/hour/email |
| Magic link | 5/hour/email |

### Authentication → URL Configuration
- [ ] **Site URL**: `https://your-production-domain.com`
- [ ] **Redirect URLs**: 
  - `https://your-production-domain.com/*`
  - `https://your-production-domain.com/auth?mode=reset`

## 🛡️ 2. Session Management

### Session Timeout
A Supabase alapértelmezett JWT lejárat 1 óra. Production-ben:

```sql
-- Settings → Auth → JWT expiry: 3600 (1 hour) - ajánlott
-- Refresh token rotation: ON
```

### Inactivity Timeout (Frontend)
Az `AuthContext.tsx`-ben már implementálva:
- Session auto-refresh bekapcsolva
- Auth state listener aktív

## 🌐 3. Domain Allowlist

Supabase Dashboard → Authentication → URL Configuration:

```
# Allowed Redirect URLs (production)
https://your-app.com
https://your-app.com/*
https://www.your-app.com
https://www.your-app.com/*

# Development (opcionális)
http://localhost:5173
http://localhost:5173/*
```

## 🔒 4. OAuth Provider Security

Minden OAuth provider-nél (Google, GitHub, Microsoft, Apple):

1. **Callback URL**: `https://tnjoaoofknmvttqmprxy.supabase.co/auth/v1/callback`
2. **Authorized domains**: Csak production domain-ek
3. **Client secret rotation**: Évente minimum

### Google OAuth
- Google Cloud Console → Credentials
- Authorized JavaScript origins: `https://your-app.com`
- Authorized redirect URIs: Supabase callback URL

### GitHub OAuth
- GitHub → Settings → Developer settings → OAuth Apps
- Homepage URL: `https://your-app.com`
- Authorization callback URL: Supabase callback URL

## 📧 5. Email Templates

Supabase Dashboard → Authentication → Email Templates:

### Testreszabás
- [ ] Confirm signup email
- [ ] Reset password email  
- [ ] Magic link email
- [ ] Email change confirmation

### Best Practices
- Branding konzisztencia
- Explicit expiry időpont említése
- "Ha nem te kérted, hagyd figyelmen kívül" szöveg

## 🔐 6. Password Policy

A frontend már kikényszeríti:
- Minimum 6 karakter (Supabase default)

Production-re ajánlott kiterjesztések:
```typescript
// Zod schema a jelszó validáláshoz
const passwordSchema = z.string()
  .min(8, "Minimum 8 karakter")
  .regex(/[A-Z]/, "Legalább egy nagybetű")
  .regex(/[a-z]/, "Legalább egy kisbetű")
  .regex(/[0-9]/, "Legalább egy szám")
  .regex(/[^A-Za-z0-9]/, "Legalább egy speciális karakter");
```

## 🚨 7. Monitoring & Alerts

### Supabase Dashboard Logs
- Authentication → Logs: Rendszeres ellenőrzés
- Anomália keresés: tömeges sikertelen login

### Alertek beállítása
- Brute force detection (>10 failed login / IP / perc)
- Suspicious IP patterns
- Unusual signup volume

## ✅ 8. Checklist Összefoglaló

### Must Have (Production)
- [ ] Email confirmation ON
- [ ] CAPTCHA (Turnstile) ON  
- [ ] Rate limits konfigurálva
- [ ] Redirect URLs korlátozva production domain-ekre
- [ ] OAuth provider callback URL-ek ellenőrizve

### Nice to Have
- [ ] Custom email templates
- [ ] Enhanced password policy
- [ ] Session inactivity timeout
- [ ] Login attempt monitoring
- [ ] 2FA (TOTP) opció

## 🔧 9. Hibrid Konfiguráció (Dev/Prod)

A jelenlegi implementáció automatikusan kezeli:

```typescript
// Auth.tsx - Automatikus CAPTCHA detekció
const isProd = import.meta.env.PROD;
const isCaptchaEnabled = isProd && !!import.meta.env.VITE_TURNSTILE_SITE_KEY;
```

### Environment Variables

```bash
# .env.production
VITE_TURNSTILE_SITE_KEY=your_production_site_key

# .env.development (opcionális)
# VITE_TURNSTILE_SITE_KEY= # Üres = CAPTCHA kikapcsolva dev-ben
```

---

**Utolsó frissítés**: 2026-02-06
**Felelős**: Security Team
