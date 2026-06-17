export interface VaultEntry {
  id: string;
  name: string;
  url: string | null;
  username: string;
  password: string;
  notes: string | null;
  tags: string[];
  created_at: number;
  updated_at: number;
}

export interface EntryInfo {
  id: string;
  name: string;
  url: string | null;
  username: string;
  has_password: boolean;
  notes: string | null;
  tags: string[];
  created_at: number;
  updated_at: number;
}

export interface PasswordConfig {
  length: number;
  include_uppercase: boolean;
  include_lowercase: boolean;
  include_digits: boolean;
  include_symbols: boolean;
  exclude_confusable: boolean;
}

export type Page =
  | { kind: "unlock" }
  | { kind: "list" }
  | { kind: "add" }
  | { kind: "edit"; entryId: string }
  | { kind: "view"; entryId: string }
  | { kind: "generator" }
  | { kind: "settings" }
  | { kind: "batch" };
