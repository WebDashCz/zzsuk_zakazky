# ZZÚK - Systém správy zakázek

Webová aplikace pro zdravotnickou záchrannou službu ústeckého kraje pro správu veřejných zakázek.

## Funkce

- **Přihlašovací systém** s rolemi (uživatel, admin, superadmin)
- **Správa zakázek** - vytváření, editace, zobrazení a mazání
- **Dashboard** s přehledem statistik
- **Správa uživatelů** (pro admin a superadmin)
- **Systémová nastavení** (pro superadmin)
- **Responsivní design** pro desktop i mobilní zařízení

## Technologie

- **Frontend**: React 19, TypeScript, CSS
- **Backend**: Supabase (PostgreSQL, Auth, API)
- **Formuláře**: React Hook Form s Zod validací
- **Notifikace**: React Hot Toast
- **Ikony**: Lucide React
- **Routing**: React Router DOM

## Instalace

1. **Klonujte repozitář**
   ```bash
   git clone <repository-url>
   cd web
   ```

2. **Nainstalujte závislosti**
   ```bash
   npm install
   ```

3. **Nastavte Supabase**
   - Vytvořte projekt na [supabase.com](https://supabase.com)
   - Zkopírujte URL a anon key z nastavení projektu
   - Vytvořte soubor `.env` s následujícím obsahem:
   ```env
   VITE_SUPABASE_URL=your_supabase_project_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

4. **Spusťte SQL skript pro vytvoření tabulek**
   - Otevřete Supabase SQL Editor
   - Zkopírujte a spusťte obsah souboru `supabase-schema-simple.sql`
   - Nebo použijte tento zjednodušený skript:
   ```sql
   -- Vytvoření tabulky users
   CREATE TABLE users (
     id SERIAL PRIMARY KEY,
     username TEXT UNIQUE NOT NULL,
     password TEXT NOT NULL,
     role TEXT NOT NULL CHECK(role IN ('user', 'admin', 'superadmin')),
     created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
   );

   -- Vytvoření tabulky contracts
   CREATE TABLE contracts (
     id SERIAL PRIMARY KEY,
     serial_number TEXT NOT NULL,
     public_contract_name TEXT NOT NULL,
     part_name TEXT NOT NULL,
     cpv TEXT NOT NULL,
     part_price_without_vat DECIMAL(15,2) NOT NULL,
     price_without_vat DECIMAL(15,2) NOT NULL,
     contract_subject TEXT NOT NULL,
     description TEXT,
     contract_mode TEXT NOT NULL,
     administrator TEXT NOT NULL,
     guarantee TEXT NOT NULL,
     document_handover DATE NOT NULL,
     planned_completion DATE NOT NULL,
     selected_supplier TEXT,
     awarded_price_with_vat DECIMAL(15,2),
     contract_validity TEXT NOT NULL CHECK(contract_validity IN ('untilAmountExhausted', 'untilDate')),
     contract_validity_date DATE,
     notes TEXT,
     supplement TEXT,
     contract_information TEXT,
     funding_source TEXT NOT NULL,
     account TEXT NOT NULL,
     created_by INTEGER NOT NULL REFERENCES users(id),
     created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
     updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
   );

   -- Vytvoření trigger pro automatické aktualizování updated_at
   CREATE OR REPLACE FUNCTION update_updated_at_column()
   RETURNS TRIGGER AS $$
   BEGIN
     NEW.updated_at = CURRENT_TIMESTAMP;
     RETURN NEW;
   END;
   $$ language 'plpgsql';

   CREATE TRIGGER update_contracts_updated_at BEFORE UPDATE ON contracts
     FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

   -- Vložení výchozího admin uživatele
   INSERT INTO users (username, password, role) VALUES ('admin', 'admin123', 'superadmin');
   ```

5. **Spusťte vývojový server**
   ```bash
   npm run dev
   ```

6. **Otevřete aplikaci**
   - Přejděte na `http://localhost:5173`
   - Přihlaste se s výchozími údaji: `admin` / `admin123`

## Struktura aplikace

### Role a oprávnění

- **Uživatel**: Může prohlížet zakázky a dashboard
- **Admin**: Může vytvářet, editovat a mazat zakázky, spravovat uživatele
- **Superadmin**: Má všechna oprávnění včetně přístupu k nastavením

### Databázové tabulky

#### Users
- `id` - Primární klíč
- `username` - Uživatelské jméno (unikátní)
- `password` - Heslo (v produkci by mělo být hashované)
- `role` - Role uživatele (user, admin, superadmin)
- `created_at` - Datum vytvoření

#### Contracts
- `id` - Primární klíč
- `serial_number` - Pořadové číslo
- `public_contract_name` - Název veřejné zakázky
- `part_name` - Název části
- `cpv` - CPV kód
- `part_price_without_vat` - Cena části bez DPH
- `price_without_vat` - Cena bez DPH
- `contract_subject` - Předmět veřejné zakázky
- `description` - Popis
- `contract_mode` - Režim zakázky
- `administrator` - Administrator/manažer
- `guarantee` - Garant podkladů a smluv
- `document_handover` - Předání dokladů (datum)
- `planned_completion` - Plánované dokončení (datum)
- `selected_supplier` - Vybraný dodavatel
- `awarded_price_with_vat` - Vysoutěžená cena vč. DPH
- `contract_validity` - Platnost smlouvy (untilAmountExhausted/untilDate)
- `contract_validity_date` - Datum platnosti (volitelné)
- `notes` - Poznámka
- `supplement` - Dodatek
- `contract_information` - Informace o veřejné zakázce
- `funding_source` - Zdroj financování
- `account` - Účet
- `created_by` - ID uživatele, který zakázku vytvořil
- `created_at` - Datum vytvoření
- `updated_at` - Datum poslední aktualizace

## Nasazení

### Vývoj
```bash
npm run dev
```

### Produkce s Vercel
1. Spusťte `npm run build`
2. Nahrajte na Vercel: `vercel --prod`
3. Nastavte environment variables v Vercel dashboardu

### Produkce s Netlify
1. Spusťte `npm run build`
2. Nahrajte složku `dist` na Netlify
3. Nastavte environment variables v Netlify dashboardu

### Vlastní server
1. Spusťte `npm run build`
2. Zkopírujte obsah složky `dist` na webový server
3. Nakonfigurujte webový server pro SPA routing

## Výhody Supabase

- **Automatické zálohování** databáze
- **Real-time** aktualizace
- **Built-in autentifikace** (možnost upgrade)
- **Automatické škálování**
- **HTTPS zdarma**
- **CDN** pro statické soubory
- **API generování** automaticky

## Bezpečnost

- Hesla jsou uložena v plaintext (v produkci by měla být hashovaná)
- Session je uložena v localStorage
- Doporučuje se pravidelně měnit hesla
- V produkci by měla být implementována HTTPS

## Vývoj

### Přidání nové role
1. Upravte typ `UserRole` v `src/types/index.ts`
2. Aktualizujte databázové schéma v Supabase
3. Upravte komponenty pro zobrazení role

### Přidání nového pole do zakázky
1. Upravte interface `Contract` v `src/types/index.ts`
2. Aktualizujte databázové schéma v Supabase
3. Upravte formulář v `src/components/ContractForm.tsx`
4. Aktualizujte zobrazení v `src/components/ContractDetail.tsx`

## Licence

Tento projekt je vyvíjen pro Zdravotnickou záchrannou službu ústeckého kraje.

## Kontakt

Pro technickou podporu kontaktujte vývojový tým.
