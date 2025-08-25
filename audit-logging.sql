-- Audit Logging System pro ZZÚK
-- Spusťte tento skript v Supabase SQL Editor

-- Vytvoření tabulky pro audit logy
CREATE TABLE IF NOT EXISTS audit_logs (
    id SERIAL PRIMARY KEY,
    table_name VARCHAR(100) NOT NULL,
    record_id INTEGER NOT NULL,
    action VARCHAR(20) NOT NULL, -- 'CREATE', 'UPDATE', 'DELETE'
    user_id INTEGER REFERENCES users(id),
    username VARCHAR(255),
    old_values JSONB,
    new_values JSONB,
    changed_fields TEXT[],
    ip_address VARCHAR(45),
    user_agent TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Index pro rychlé vyhledávání
CREATE INDEX IF NOT EXISTS idx_audit_logs_table_record ON audit_logs(table_name, record_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON audit_logs(created_at);

-- Funkce pro logování změn
CREATE OR REPLACE FUNCTION log_contract_changes()
RETURNS TRIGGER AS $$
DECLARE
    old_data JSONB;
    new_data JSONB;
    changed_fields TEXT[] := '{}';
    field_name TEXT;
    old_value TEXT;
    new_value TEXT;
BEGIN
    -- Převod starých a nových dat na JSON
    IF TG_OP = 'DELETE' THEN
        old_data = to_jsonb(OLD);
        new_data = NULL;
    ELSIF TG_OP = 'INSERT' THEN
        old_data = NULL;
        new_data = to_jsonb(NEW);
    ELSIF TG_OP = 'UPDATE' THEN
        old_data = to_jsonb(OLD);
        new_data = to_jsonb(NEW);
        
        -- Zjištění změněných polí
        FOR field_name IN 
            SELECT column_name 
            FROM information_schema.columns 
            WHERE table_name = 'contracts' 
            AND column_name NOT IN ('updated_at', 'created_at')
        LOOP
            old_value := (old_data->>field_name);
            new_value := (new_data->>field_name);
            
            IF old_value IS DISTINCT FROM new_value THEN
                changed_fields := array_append(changed_fields, field_name);
            END IF;
        END LOOP;
    END IF;

    -- Vložení logu
    INSERT INTO audit_logs (
        table_name,
        record_id,
        action,
        user_id,
        username,
        old_values,
        new_values,
        changed_fields
    ) VALUES (
        'contracts',
        COALESCE(NEW.id, OLD.id),
        TG_OP,
        COALESCE(NEW.created_by, OLD.created_by),
        (SELECT username FROM users WHERE id = COALESCE(NEW.created_by, OLD.created_by)),
        old_data,
        new_data,
        changed_fields
    );

    RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

-- Trigger pro contracts tabulku
DROP TRIGGER IF EXISTS trigger_audit_contracts ON contracts;
CREATE TRIGGER trigger_audit_contracts
    AFTER INSERT OR UPDATE OR DELETE ON contracts
    FOR EACH ROW EXECUTE FUNCTION log_contract_changes();

-- Funkce pro logování změn uživatelů
CREATE OR REPLACE FUNCTION log_user_changes()
RETURNS TRIGGER AS $$
DECLARE
    old_data JSONB;
    new_data JSONB;
    changed_fields TEXT[] := '{}';
    field_name TEXT;
    old_value TEXT;
    new_value TEXT;
BEGIN
    IF TG_OP = 'DELETE' THEN
        old_data = to_jsonb(OLD);
        new_data = NULL;
    ELSIF TG_OP = 'INSERT' THEN
        old_data = NULL;
        new_data = to_jsonb(NEW);
    ELSIF TG_OP = 'UPDATE' THEN
        old_data = to_jsonb(OLD);
        new_data = to_jsonb(NEW);
        
        FOR field_name IN 
            SELECT column_name 
            FROM information_schema.columns 
            WHERE table_name = 'users' 
            AND column_name NOT IN ('created_at')
        LOOP
            old_value := (old_data->>field_name);
            new_value := (new_data->>field_name);
            
            IF old_value IS DISTINCT FROM new_value THEN
                changed_fields := array_append(changed_fields, field_name);
            END IF;
        END LOOP;
    END IF;

    INSERT INTO audit_logs (
        table_name,
        record_id,
        action,
        user_id,
        username,
        old_values,
        new_values,
        changed_fields
    ) VALUES (
        'users',
        COALESCE(NEW.id, OLD.id),
        TG_OP,
        COALESCE(NEW.id, OLD.id), -- Pro uživatele je user_id stejné jako record_id
        COALESCE(NEW.username, OLD.username),
        old_data,
        new_data,
        changed_fields
    );

    RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

-- Trigger pro users tabulku
DROP TRIGGER IF EXISTS trigger_audit_users ON users;
CREATE TRIGGER trigger_audit_users
    AFTER INSERT OR UPDATE OR DELETE ON users
    FOR EACH ROW EXECUTE FUNCTION log_user_changes();

-- View pro přehledné zobrazení audit logů
CREATE OR REPLACE VIEW audit_logs_view AS
SELECT 
    al.id,
    al.table_name,
    al.record_id,
    al.action,
    al.user_id,
    al.username,
    al.changed_fields,
    al.old_values,
    al.new_values,
    al.created_at,
    CASE 
        WHEN al.action = 'CREATE' THEN 'Vytvořeno'
        WHEN al.action = 'UPDATE' THEN 'Upraveno'
        WHEN al.action = 'DELETE' THEN 'Smazáno'
    END as action_cz
FROM audit_logs al
ORDER BY al.created_at DESC;

-- Ověření, že vše funguje
SELECT 'Audit logging system created successfully!' as status;
