# Audit Logging System - ZZÚK

## 📋 Přehled

Audit logging systém automaticky sleduje všechny změny v databázi a ukládá je do `audit_logs` tabulky. Systém je navržen tak, aby poskytoval kompletní přehled o tom, kdo, kdy a co změnil.

## 🗄️ Databázová struktura

### Tabulka `audit_logs`

```sql
CREATE TABLE audit_logs (
    id SERIAL PRIMARY KEY,
    table_name VARCHAR(100) NOT NULL,        -- Název tabulky (contracts, users)
    record_id INTEGER NOT NULL,              -- ID záznamu
    action VARCHAR(20) NOT NULL,             -- CREATE, UPDATE, DELETE
    user_id INTEGER REFERENCES users(id),    -- ID uživatele
    username VARCHAR(255),                   -- Uživatelské jméno
    old_values JSONB,                        -- Původní hodnoty
    new_values JSONB,                        -- Nové hodnoty
    changed_fields TEXT[],                   -- Seznam změněných polí
    ip_address VARCHAR(45),                  -- IP adresa (budoucí rozšíření)
    user_agent TEXT,                         -- User agent (budoucí rozšíření)
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
```

### View `audit_logs_view`

Přehledné zobrazení s českými názvy akcí:

```sql
CREATE VIEW audit_logs_view AS
SELECT 
    *,
    CASE 
        WHEN action = 'CREATE' THEN 'Vytvořeno'
        WHEN action = 'UPDATE' THEN 'Upraveno'
        WHEN action = 'DELETE' THEN 'Smazáno'
    END as action_cz
FROM audit_logs
ORDER BY created_at DESC;
```

## 🔧 Automatické logování

### Triggers

Systém používá PostgreSQL triggery pro automatické logování:

1. **`trigger_audit_contracts`** - Loguje změny v tabulce `contracts`
2. **`trigger_audit_users`** - Loguje změny v tabulce `users`

### Funkce

- **`log_contract_changes()`** - Funkce pro logování změn zakázek
- **`log_user_changes()`** - Funkce pro logování změn uživatelů

## 📊 Co se loguje

### Pro zakázky (contracts):
- ✅ **Vytvoření** nové zakázky
- ✅ **Úprava** existující zakázky (včetně změněných polí)
- ✅ **Smazání** zakázky
- ✅ **Uživatel** který změnu provedl
- ✅ **Časové razítko** změny
- ✅ **Původní a nové hodnoty** (JSON)

### Pro uživatele (users):
- ✅ **Vytvoření** nového uživatele
- ✅ **Úprava** uživatelských údajů
- ✅ **Smazání** uživatele
- ✅ **Změněná pole** (username, email, role, atd.)

## 🎯 Funkcionality

### 1. Přehled všech změn
- Kompletní seznam všech audit logů
- Filtrování podle tabulky, akce, uživatele, data
- Statistiky změn

### 2. Detailní informace
- **Změněná pole** - Přesně které sloupce se změnily
- **Původní hodnoty** - Co bylo před změnou
- **Nové hodnoty** - Co je po změně
- **Uživatel** - Kdo změnu provedl
- **Čas** - Kdy se změna stala

### 3. Filtrování a vyhledávání
- **Podle tabulky** - contracts, users
- **Podle akce** - CREATE, UPDATE, DELETE
- **Podle uživatele** - Kdo změnu provedl
- **Podle data** - Časové období

### 4. Statistiky
- **Celkový počet změn**
- **Počet vytvoření**
- **Počet úprav**
- **Počet smazání**

## 🔐 Bezpečnost

### Role-based access
- **Admin a Superadmin** - Plný přístup k audit logům
- **User** - Žádný přístup k audit logům

### Data integrity
- **Automatické logování** - Nelze obejít
- **Imutabilní záznamy** - Logy se nemohou měnit
- **Kompletní historie** - Všechny změny jsou zachovány

## 🚀 Instalace

### 1. Spusťte SQL skript
```sql
-- Spusťte audit-logging.sql v Supabase SQL Editor
```

### 2. Ověřte instalaci
```sql
-- Zkontrolujte, že tabulka existuje
SELECT * FROM audit_logs LIMIT 1;

-- Zkontrolujte view
SELECT * FROM audit_logs_view LIMIT 1;
```

### 3. Testování
```sql
-- Vytvořte testovací zakázku
INSERT INTO contracts (serial_number, public_contract_name, ...) VALUES (...);

-- Zkontrolujte log
SELECT * FROM audit_logs_view WHERE table_name = 'contracts' ORDER BY created_at DESC LIMIT 1;
```

## 📱 Použití v aplikaci

### Navigace
- **Admin/Superadmin** vidí "Audit Logy" v menu
- **User** nevidí tuto položku

### Funkce
- **Přehled všech změn** s filtry
- **Statistiky** změn
- **Detailní zobrazení** změněných polí
- **Export** dat (budoucí rozšíření)

## 🔮 Budoucí rozšíření

### Plánované funkce:
- **IP adresa** uživatele
- **User agent** prohlížeče
- **Export** do CSV/Excel
- **Email notifikace** o důležitých změnách
- **Retention policy** - Automatické mazání starých logů
- **Real-time notifikace** o změnách

### Možná rozšíření:
- **Logování přihlášení/odhlášení**
- **Logování pokusů o neoprávněný přístup**
- **Logování exportů dat**
- **Logování změn v nastavení**

## 🛠️ Údržba

### Č čištění starých logů
```sql
-- Smazání logů starších než 1 rok
DELETE FROM audit_logs 
WHERE created_at < NOW() - INTERVAL '1 year';
```

### Optimalizace výkonu
```sql
-- Indexy pro rychlé vyhledávání
CREATE INDEX idx_audit_logs_table_record ON audit_logs(table_name, record_id);
CREATE INDEX idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_created_at ON audit_logs(created_at);
```

## 📞 Podpora

Pro problémy s audit logging systémem:
1. Zkontrolujte, že jsou spuštěny všechny SQL skripty
2. Ověřte, že triggery fungují
3. Zkontrolujte oprávnění uživatelů
4. Kontaktujte administrátora systému
