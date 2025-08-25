-- Oprava: Udělat part_name volitelné v databázi
-- Spusťte tento skript v Supabase SQL Editor

-- Změna part_name na volitelné (NULL)
ALTER TABLE contracts ALTER COLUMN part_name DROP NOT NULL;

-- Ověření změny
SELECT column_name, is_nullable, data_type 
FROM information_schema.columns 
WHERE table_name = 'contracts' AND column_name = 'part_name';
