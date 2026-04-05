
# Quantum2025Mind – Valós Szoftver Leírás

## Mi ez a szoftver?

A **Quantum2025Mind** egy webalapú üzleti menedzsment platform (ERP-lite), amely Supabase backend-re épül, React frontendel. Elsősorban kis- és középvállalkozások számára készült, pénzügyi, HR, CRM, raktár és logisztikai modulokkal.

## Valós, működő funkciók

### 🔐 Hitelesítés és jogosultságkezelés
- Supabase Auth alapú bejelentkezés/regisztráció
- Szerepkör-alapú hozzáférés (RBAC) – 19+ szerep (admin, hr_manager, accountant, sales_manager, stb.)
- Védett útvonalak és admin route-ok
- Felhasználói profil és fiókkezelés

### 💰 Pénzügyi modul
- Pénzügyi tranzakciók listázása, szűrése, létrehozása (Supabase-ból valós adatokkal)
- Bevétel/kiadás összesítés és havi csoportosítás
- Szerződéskezelés (státuszok, értékek, felek)
- Tulajdonosi bevétel dashboard
- Személyes pénzügyi áttekintés

### 👥 CRM modul
- Kapcsolatok (kontaktok) kezelése
- Lead-ek nyilvántartása
- Üzletek (deal-ek) pipeline-ja
- Tevékenységnapló

### 🏭 Raktárkezelés (Inventory)
- Raktárak kezelése
- Termékek nyilvántartása
- Készletszintek követése
- Készletmozgások (be, ki, transzfer, korrekció)

### 👔 HR modul
- Munkaidő-nyilvántartás
- Szabadságkérelmek és egyenlegek
- Teljesítményértékelések
- Bérszámfejtési rekordok

### 📧 Marketing
- Email kampányok kezelése
- Feliratkozók nyilvántartása

### 🚚 Logisztika
- Szállítmányok követése (státuszok: pending → delivered)

### 🏢 Admin felület
- Felhasználók kezelése
- Audit napló
- Rendszerbeállítások
- Pénzügyi tranzakciók áttekintése
- API használati statisztikák
- Előfizetés-kezelés

### 🌐 Landing page és marketing oldalak
- Többszekciós landing page (Hero, Szolgáltatások, Miért mi, SLA garancia, stb.)
- Árazási oldal
- Licenc vásárlási folyamat
- ÁSZF és Adatvédelmi tájékoztató
- Stílus útmutató

### 📊 Dashboard
- Bejelentkezett felhasználók vezérlőpultja
- Aktív projektek áttekintés
- Csapat tagok és szakértelem megjelenítés
- Folyamatlépések vizualizáció

## Technikai valóság

### Ami ténylegesen működik:
- **Frontend**: React 18 + TypeScript + Vite + Tailwind CSS + shadcn/ui
- **Backend**: Supabase (PostgreSQL + Auth + RLS)
- **Állapotkezelés**: Zustand + TanStack React Query
- **Adatbázis**: 14+ tábla valós RLS szabályokkal
- **Export**: CSV, JSON, Excel formátumok

### Ami NEM része a szoftvernek (korábban túlzottan leírt):
- ❌ Nincs kvantumellenálló titkosítás – standard Supabase Auth-ot használ
- ❌ Nincs blokklánc integráció – a "blockchain" komponensek UI demo-k
- ❌ Nincs AI motor – nincs gépi tanulás vagy MI döntéshozatal
- ❌ Nincs valós idejű árfolyam API – nincs külső pénzügyi API kapcsolat
- ❌ Nincs 99.99% SLA – egy Lovable-hosted alkalmazás
- ❌ Nincs SOC 2 / PCI DSS tanúsítvány
- ❌ Nincs zero-trust architektúra – standard webalkalmazás biztonsággal
- ❌ Nincs sub-100ms válaszidő garancia
- ❌ Nincs millió tranzakciós skálázhatóság tesztelve

## Összegzés

Ez egy **jól strukturált, valós adatbázisra épülő ERP-lite webalkalmazás**, amely:
- ✅ Kezeli a pénzügyeket, HR-t, CRM-et, raktárt és logisztikát
- ✅ Szerepkör-alapú hozzáféréssel rendelkezik
- ✅ Valós Supabase adatbázist használ
- ✅ Modern, reszponzív UI-val rendelkezik
- ✅ Exportálási lehetőségeket kínál

Egy **kis-középvállalati menedzsment eszköz**, nem pedig kvantumbiztonsági védelmi rendszer.
