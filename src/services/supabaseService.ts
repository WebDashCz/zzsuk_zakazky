import { supabase } from '../lib/supabase';
import type { User, Contract, ContractForm, AuditLog, AuditLogView } from '../types';

// User operations
export const userService = {
  // Authenticate user
  async authenticate(username: string, password: string): Promise<User | null> {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('username', username)
        .eq('password', password)
        .single();

      if (error) {
        console.error('Authentication error:', error);
        return null;
      }

      return data;
    } catch (error) {
      console.error('Authentication error:', error);
      return null;
    }
  },

  // Get user by ID
  async getById(id: number): Promise<User | null> {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('id', id)
        .single();

      if (error) {
        console.error('Get user error:', error);
        return null;
      }

      return data;
    } catch (error) {
      console.error('Get user error:', error);
      return null;
    }
  },

  // Get all users
  async getAll(): Promise<User[]> {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Get users error:', error);
        return [];
      }

      return data || [];
    } catch (error) {
      console.error('Get users error:', error);
      return [];
    }
  },

  // Create new user
  async create(username: string, password: string, role: string, email?: string): Promise<number | null> {
    try {
      const { data, error } = await supabase
        .from('users')
        .insert([
          {
            username,
            password,
            role,
            email: email || null,
          }
        ])
        .select('id')
        .single();

      if (error) {
        console.error('Create user error:', error);
        return null;
      }

      return data.id;
    } catch (error) {
      console.error('Create user error:', error);
      return null;
    }
  },

  // Update user
  async update(id: number, updates: Partial<User>): Promise<boolean> {
    try {
      const { error } = await supabase
        .from('users')
        .update(updates)
        .eq('id', id);

      if (error) {
        console.error('Update user error:', error);
        return false;
      }

      return true;
    } catch (error) {
      console.error('Update user error:', error);
      return false;
    }
  },

  // Delete user
  async delete(id: number): Promise<boolean> {
    try {
      const { error } = await supabase
        .from('users')
        .delete()
        .eq('id', id);

      if (error) {
        console.error('Delete user error:', error);
        return false;
      }

      return true;
    } catch (error) {
      console.error('Delete user error:', error);
      return false;
    }
  }
};

// Contract operations
export const contractService = {
  // Get all contracts
  async getAll(): Promise<Contract[]> {
    try {
      const { data, error } = await supabase
        .from('contracts')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Get contracts error:', error);
        return [];
      }

      return data || [];
    } catch (error) {
      console.error('Get contracts error:', error);
      return [];
    }
  },

  // Get contract by ID
  async getById(id: number): Promise<Contract | null> {
    try {
      const { data, error } = await supabase
        .from('contracts')
        .select('*')
        .eq('id', id)
        .single();

      if (error) {
        console.error('Get contract error:', error);
        return null;
      }

      return data;
    } catch (error) {
      console.error('Get contract error:', error);
      return null;
    }
  },

  // Create new contract
  async create(contract: ContractForm & { created_by: number }): Promise<number | null> {
    try {
      // Clean up date fields - convert empty strings to null
      const cleanedContract = {
        ...contract,
        document_handover: contract.document_handover === '' ? null : contract.document_handover,
        planned_completion: contract.planned_completion === '' ? null : contract.planned_completion,
        contract_validity_date: contract.contract_validity_date === '' ? null : contract.contract_validity_date,
      };

      const { data, error } = await supabase
        .from('contracts')
        .insert([cleanedContract])
        .select('id')
        .single();

      if (error) {
        console.error('Create contract error:', error);
        return null;
      }

      return data.id;
    } catch (error) {
      console.error('Create contract error:', error);
      return null;
    }
  },

  // Update contract
  async update(id: number, updates: Partial<Contract>): Promise<boolean> {
    try {
      // Clean up date fields - convert empty strings to null
      const cleanedUpdates = {
        ...updates,
        document_handover: updates.document_handover === '' ? null : updates.document_handover,
        planned_completion: updates.planned_completion === '' ? null : updates.planned_completion,
        contract_validity_date: updates.contract_validity_date === '' ? null : updates.contract_validity_date,
        updated_at: new Date().toISOString()
      };

      const { error } = await supabase
        .from('contracts')
        .update(cleanedUpdates)
        .eq('id', id);

      if (error) {
        console.error('Update contract error:', error);
        return false;
      }

      return true;
    } catch (error) {
      console.error('Update contract error:', error);
      return false;
    }
  },

  // Delete contract
  async delete(id: number): Promise<boolean> {
    try {
      const { error } = await supabase
        .from('contracts')
        .delete()
        .eq('id', id);

      if (error) {
        console.error('Delete contract error:', error);
        return false;
      }

      return true;
    } catch (error) {
      console.error('Delete contract error:', error);
      return false;
    }
  }
};

// Audit Log Service
export const auditLogService = {
  // Získat všechny audit logy
  async getAll(): Promise<AuditLogView[]> {
    try {
      const { data, error } = await supabase
        .from('audit_logs_view')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Get audit logs error:', error);
      return [];
    }
  },

  // Získat audit logy pro konkrétní záznam
  async getByRecord(tableName: string, recordId: number): Promise<AuditLogView[]> {
    try {
      const { data, error } = await supabase
        .from('audit_logs_view')
        .select('*')
        .eq('table_name', tableName)
        .eq('record_id', recordId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Get audit logs by record error:', error);
      return [];
    }
  },

  // Získat audit logy pro konkrétního uživatele
  async getByUser(userId: number): Promise<AuditLogView[]> {
    try {
      const { data, error } = await supabase
        .from('audit_logs_view')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Get audit logs by user error:', error);
      return [];
    }
  },

  // Získat audit logy pro konkrétní tabulku
  async getByTable(tableName: string): Promise<AuditLogView[]> {
    try {
      const { data, error } = await supabase
        .from('audit_logs_view')
        .select('*')
        .eq('table_name', tableName)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Get audit logs by table error:', error);
      return [];
    }
  },

  // Získat audit logy za časové období
  async getByDateRange(startDate: string, endDate: string): Promise<AuditLogView[]> {
    try {
      const { data, error } = await supabase
        .from('audit_logs_view')
        .select('*')
        .gte('created_at', startDate)
        .lte('created_at', endDate)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Get audit logs by date range error:', error);
      return [];
    }
  },

  // Získat statistiky audit logů
  async getStats(): Promise<{
    total: number;
    byAction: { [key: string]: number };
    byTable: { [key: string]: number };
    byUser: { [key: string]: number };
  }> {
    try {
      const { data, error } = await supabase
        .from('audit_logs_view')
        .select('*');

      if (error) throw error;

      const logs = data || [];
      const stats = {
        total: logs.length,
        byAction: {} as { [key: string]: number },
        byTable: {} as { [key: string]: number },
        byUser: {} as { [key: string]: number },
      };

      logs.forEach(log => {
        // Počítání podle akce
        stats.byAction[log.action] = (stats.byAction[log.action] || 0) + 1;
        
        // Počítání podle tabulky
        stats.byTable[log.table_name] = (stats.byTable[log.table_name] || 0) + 1;
        
        // Počítání podle uživatele
        const username = log.username || 'Neznámý uživatel';
        stats.byUser[username] = (stats.byUser[username] || 0) + 1;
      });

      return stats;
    } catch (error) {
      console.error('Get audit logs stats error:', error);
      return {
        total: 0,
        byAction: {},
        byTable: {},
        byUser: {},
      };
    }
  },
};
