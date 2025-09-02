# Subscription UI Reference Guide

## Visual Status Matrix

Gyors referencia teszteléshez - minden subscription state vizuális kombinációja.

| Status | Days Left | Icon | Badge | Badge Color | Text |
|--------|-----------|------|-------|-------------|------|
| **Free** | - | 🔓 `Crown` | "Ingyenes" | `outline` | Fekete/fehér |
| **Active (90+ days)** | 90+ | ✅ `CheckCircle` | "Aktív" | `default` (zöld) | Zöld |
| **Warning (7-25 days)** | 7-25 | ⚠️ `AlertTriangle` | "Hamarosan lejár" | `secondary` (sárga/narancs) | Narancs |
| **Critical (<7 days)** | <7 | 🚨 `AlertCircle` | "X nap van hátra" | `destructive` (piros) | Piros |
| **Expired** | ≤0 | 🔴 `AlertCircle` | "Lejárt" | `destructive` (piros) | Piros |

## Testing Checklist

### 🎯 UI Validáció
- [ ] Minden ikon megjelenik és helyes színű
- [ ] Badge színek konzisztensek a státusszal
- [ ] Szövegek helyesek és olvashatók
- [ ] Dark/light mode-ban is jól látható minden elem

### 📱 Responsive Test
- [ ] Mobile view-ban jól skálázódik
- [ ] Desktop view-ban megfelelő méretű
- [ ] Tablet méretben is használható

### 🔧 Funkcionális Test
- [ ] Customer Portal gomb megfelelően viselkedik
- [ ] Loading state megjelenik
- [ ] Error handling működik
- [ ] Real-time frissítés működik

## SQL Testing Pack

Gyors státusz váltáshoz használd a migration snippeteket:

```sql
-- Free user
UPDATE subscriptions SET subscribed = false WHERE user_id = (SELECT id FROM auth.users WHERE email = 'user@example.com');

-- Active 90+ days
UPDATE subscriptions SET subscription_end = now() + interval '90 days' WHERE user_id = ...;

-- Warning 25 days
UPDATE subscriptions SET subscription_end = now() + interval '25 days' WHERE user_id = ...;

-- Critical 7 days
UPDATE subscriptions SET subscription_end = now() + interval '7 days' WHERE user_id = ...;

-- Expired
UPDATE subscriptions SET subscription_end = now() - interval '10 days' WHERE user_id = ...;
```

## Expected Behavior Matrix

| State | Customer Portal Button | Upgrade Action | Primary Message |
|-------|----------------------|----------------|-----------------|
| Free | "Csomag váltása" | → Pricing | "Válassz csomagot" |
| Active | "Előfizetés kezelése" | → Portal | "Megújul: [date]" |
| Warning | "Előfizetés kezelése" | → Portal | "Hamarosan lejár" |
| Critical | "Előfizetés kezelése" | → Portal | "X nap van hátra" |
| Expired | "Csomag váltása" | → Pricing | "Előfizetés lejárt" |

---

> 💡 **Pro Tip**: Használd ezt a táblázatot referenciaként minden UI change után, hogy biztosan minden edge case lefedett legyen.