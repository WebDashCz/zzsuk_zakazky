-- Přidání email sloupce do existující tabulky users
-- Spusťte tento skript v Supabase SQL Editor

-- Přidání email sloupce
ALTER TABLE users ADD COLUMN IF NOT EXISTS email VARCHAR(255) UNIQUE;

-- Aktualizace existujícího admin uživatele s emailem
UPDATE users SET email = 'admin@zzsuk.cz' WHERE username = 'admin' AND email IS NULL;

-- Ověření, že sloupec byl přidán
SELECT column_name, data_type, is_nullable 
FROM information_schema.columns 
WHERE table_name = 'users' AND column_name = 'email';
