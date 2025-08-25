-- ZZÚK Database Schema for Supabase
-- Spusťte tento skript v Supabase SQL Editor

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

-- Vytvoření RLS (Row Level Security) policies
-- Pro jednoduchost zatím vypneme RLS, protože používáme custom auth
-- ALTER TABLE users ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE contracts ENABLE ROW LEVEL SECURITY;

-- Poznámka: RLS policies jsou komentované, protože používáme custom autentifikaci
-- místo Supabase Auth. Pokud budete chtít použít Supabase Auth, budete muset:
-- 1. Změnit ID uživatelů na UUID
-- 2. Použít Supabase Auth místo custom auth
-- 3. Odkomentovat a upravit RLS policies
