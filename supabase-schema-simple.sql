-- ZZÚK Database Schema for Supabase (Zjednodušená verze)
-- Spusťte tento skript v Supabase SQL Editor

-- Vytvoření tabulky uživatelů
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(255) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL DEFAULT 'user',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Vytvoření tabulky zakázek
CREATE TABLE IF NOT EXISTS contracts (
    id SERIAL PRIMARY KEY,
    serial_number VARCHAR(255) NOT NULL,
    public_contract_name VARCHAR(500) NOT NULL,
    part_name VARCHAR(500),
    cpv VARCHAR(255) NOT NULL,
    part_price_without_vat DECIMAL(15,2) NOT NULL,
    price_without_vat DECIMAL(15,2) NOT NULL,
    contract_subject TEXT NOT NULL,
    description TEXT,
    contract_mode VARCHAR(255) NOT NULL,
    administrator VARCHAR(255) NOT NULL,
    guarantee VARCHAR(255) NOT NULL,
    document_handover DATE NOT NULL,
    planned_completion DATE NOT NULL,
    selected_supplier VARCHAR(255),
    awarded_price_with_vat DECIMAL(15,2),
    contract_validity VARCHAR(50) NOT NULL,
    contract_validity_date DATE,
    notes TEXT,
    supplement TEXT,
    contract_information TEXT,
    funding_source VARCHAR(255) NOT NULL,
    account VARCHAR(255) NOT NULL,
    created_by INTEGER REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Trigger pro automatické aktualizování updated_at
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
INSERT INTO users (username, email, password, role) VALUES 
('admin', 'admin@zzsuk.cz', 'admin123', 'superadmin')
ON CONFLICT (username) DO NOTHING;

-- Poznámka: RLS (Row Level Security) není povoleno, protože používáme custom autentifikaci
-- Bezpečnost je zajištěna na aplikační úrovni
