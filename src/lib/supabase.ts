import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Database types
export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: number;
          username: string;
          password: string;
          role: 'user' | 'admin' | 'superadmin';
          created_at: string;
        };
        Insert: {
          id?: number;
          username: string;
          password: string;
          role: 'user' | 'admin' | 'superadmin';
          created_at?: string;
        };
        Update: {
          id?: number;
          username?: string;
          password?: string;
          role?: 'user' | 'admin' | 'superadmin';
          created_at?: string;
        };
      };
      contracts: {
        Row: {
          id: number;
          serial_number: string;
          public_contract_name: string;
          part_name: string;
          cpv: string;
          part_price_without_vat: number;
          price_without_vat: number;
          contract_subject: string;
          description: string | null;
          contract_mode: string;
          administrator: string;
          guarantee: string;
          document_handover: string;
          planned_completion: string;
          selected_supplier: string | null;
          awarded_price_with_vat: number | null;
          contract_validity: 'untilAmountExhausted' | 'untilDate';
          contract_validity_date: string | null;
          notes: string | null;
          supplement: string | null;
          contract_information: string | null;
          funding_source: string;
          account: string;
          created_by: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: number;
          serial_number: string;
          public_contract_name: string;
          part_name: string;
          cpv: string;
          part_price_without_vat: number;
          price_without_vat: number;
          contract_subject: string;
          description?: string | null;
          contract_mode: string;
          administrator: string;
          guarantee: string;
          document_handover: string;
          planned_completion: string;
          selected_supplier?: string | null;
          awarded_price_with_vat?: number | null;
          contract_validity: 'untilAmountExhausted' | 'untilDate';
          contract_validity_date?: string | null;
          notes?: string | null;
          supplement?: string | null;
          contract_information?: string | null;
          funding_source: string;
          account: string;
          created_by: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: number;
          serial_number?: string;
          public_contract_name?: string;
          part_name?: string;
          cpv?: string;
          part_price_without_vat?: number;
          price_without_vat?: number;
          contract_subject?: string;
          description?: string | null;
          contract_mode?: string;
          administrator?: string;
          guarantee?: string;
          document_handover?: string;
          planned_completion?: string;
          selected_supplier?: string | null;
          awarded_price_with_vat?: number | null;
          contract_validity?: 'untilAmountExhausted' | 'untilDate';
          contract_validity_date?: string | null;
          notes?: string | null;
          supplement?: string | null;
          contract_information?: string | null;
          funding_source?: string;
          account?: string;
          created_by?: number;
          created_at?: string;
          updated_at?: string;
        };
      };
    };
  };
}
