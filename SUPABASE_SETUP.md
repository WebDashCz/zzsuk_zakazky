# Supabase Setup Guide

Tento průvodce vás provede nastavením Supabase pro aplikaci ZZSÚK.

## 1. Vytvoření Supabase projektu

1. Jděte na [supabase.com](https://supabase.com)
2. Přihlaste se nebo vytvořte účet
3. Klikněte na "New Project"
4. Vyplňte:
   - **Name**: `zzsuk-app` (nebo jakýkoliv název)
   - **Database Password**: Vygenerujte silné heslo
   - **Region**: Vyberte nejbližší region (např. West Europe)
5. Klikněte na "Create new project"

## 2. Získání přihlašovacích údajů

1. Po vytvoření projektu jděte do **Settings** → **API**
2. Zkopírujte:
   - **Project URL** (vypadá jako: `https://xxxxxxxxxxxxx.supabase.co`)
   - **anon public** key (začíná s `eyJ...`)

## 3. Vytvoření .env souboru

V kořenovém adresáři projektu vytvořte soubor `.env`:

```env
VITE_SUPABASE_URL=https://xxxxxxxxxxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

## 4. Spuštění SQL skriptu

1. V Supabase Dashboard jděte do **SQL Editor**
2. Vytvořte nový query
3. Zkopírujte a vložte obsah souboru `supabase-schema-simple.sql`
4. Klikněte na "Run"

### Aktualizace existující databáze (pokud už máte data)

Pokud už máte existující databázi a chcete přidat email sloupec, spusťte tento SQL:

```sql
-- Přidání email sloupce do tabulky users
ALTER TABLE users ADD COLUMN IF NOT EXISTS email VARCHAR(255) UNIQUE;

-- Aktualizace existujícího admin uživatele s emailem
UPDATE users SET email = 'admin@zzsuk.cz' WHERE username = 'admin' AND email IS NULL;
```

## 5. Ověření nastavení

1. Spusťte aplikaci: `npm run dev`
2. Přihlaste se s demo údaji:
   - **Username**: `admin`
   - **Password**: `admin123`
3. Zkontrolujte, že se data načítají správně

## 6. Troubleshooting

### Chyba: "Missing Supabase environment variables"
- Zkontrolujte, že máte správně vytvořený `.env` soubor
- Restartujte development server

### Chyba: "relation does not exist"
- Spusťte SQL skript znovu v Supabase SQL Editor

### Chyba: "authentication failed"
- Zkontrolujte, že máte správné API klíče v `.env` souboru

## 7. Pokročilé nastavení

### Row Level Security (RLS)
Pokud chcete použít Supabase Auth místo custom autentifikace, můžete povolit RLS v `supabase-schema.sql`.

### Email notifikace
Pro pozdější implementaci email notifikací budete potřebovat:
1. Nastavit SMTP v Supabase
2. Vytvořit email templates
3. Implementovat email service

## 8. Bezpečnost

- Nikdy nesdílejte API klíče
- Používejte silná hesla
- Pravidelně aktualizujte závislosti
- Monitorujte přístupy k databázi

## 9. Nasazení

Při nasazení na produkci:
1. Vytvořte nový Supabase projekt pro produkci
2. Spusťte SQL skript na produkční databázi
3. Nastavte produkční environment variables
4. Otestujte všechny funkce

---

**Poznámka**: Tento setup používá custom autentifikaci. Pro produkční nasazení doporučujeme implementovat Supabase Auth nebo jiný bezpečný autentifikační systém.
