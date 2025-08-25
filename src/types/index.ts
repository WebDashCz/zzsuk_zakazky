export type UserRole = 'user' | 'admin' | 'superadmin';

export interface User {
  id: number;
  username: string;
  email: string | null;
  password: string;
  role: UserRole;
  created_at: string;
}

export interface Contract {
  id: number;
  serial_number: string;
  public_contract_name: string;
  part_name: string | null;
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
}

export interface LoginForm {
  username: string;
  password: string;
}

export interface ContractForm {
  serial_number: string;
  public_contract_name: string;
  part_name: string | null;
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
}

export interface AuditLog {
  id: number;
  table_name: string;
  record_id: number;
  action: 'CREATE' | 'UPDATE' | 'DELETE';
  user_id: number | null;
  username: string | null;
  old_values: any | null;
  new_values: any | null;
  changed_fields: string[] | null;
  ip_address: string | null;
  user_agent: string | null;
  created_at: string;
  action_cz?: string; // Pro view
}

export interface AuditLogView {
  id: number;
  table_name: string;
  record_id: number;
  action: 'CREATE' | 'UPDATE' | 'DELETE';
  user_id: number | null;
  username: string | null;
  changed_fields: string[] | null;
  old_values: any | null;
  new_values: any | null;
  created_at: string;
  action_cz: string;
}
