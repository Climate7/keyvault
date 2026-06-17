import { invoke } from "@tauri-apps/api/core";
import type { EntryInfo, VaultEntry, PasswordConfig } from "./types";

export async function createVault(path: string, password: string): Promise<string> {
  return invoke("create_vault", { path, masterPassword: password });
}

export async function openVault(path: string, password: string): Promise<string> {
  return invoke("open_vault", { path, masterPassword: password });
}

export async function saveVault(): Promise<string> {
  return invoke("save_vault");
}

export async function closeVault(): Promise<void> {
  return invoke("close_vault");
}

export async function listEntries(): Promise<EntryInfo[]> {
  return invoke("list_entries");
}

export async function getEntry(id: string): Promise<VaultEntry | null> {
  return invoke("get_entry", { id });
}

export async function searchEntries(query: string): Promise<EntryInfo[]> {
  return invoke("search_entries", { query });
}

export async function getAllTags(): Promise<string[]> {
  return invoke("get_all_tags");
}

export async function isVaultDirty(): Promise<boolean> {
  return invoke("is_vault_dirty");
}

export async function addEntry(
  name: string,
  username: string,
  password: string,
  url?: string,
  notes?: string,
  tags?: string[]
): Promise<EntryInfo> {
  return invoke("add_entry", {
    name,
    username,
    password,
    url: url || null,
    notes: notes || null,
    tags: tags || [],
  });
}

export async function updateEntry(
  id: string,
  name: string,
  username: string,
  password: string,
  url?: string,
  notes?: string,
  tags?: string[]
): Promise<void> {
  return invoke("update_entry", {
    id,
    name,
    username,
    password,
    url: url || null,
    notes: notes || null,
    tags: tags || [],
  });
}

export async function deleteEntry(id: string): Promise<boolean> {
  return invoke("delete_entry", { id });
}

export async function generatePassword(config: PasswordConfig): Promise<string> {
  return invoke("generate_password", { config });
}

export async function generatePassphrase(
  wordCount: number,
  separator: string,
  capitalize: boolean
): Promise<string> {
  return invoke("generate_passphrase", { wordCount, separator, capitalize });
}

export async function exportJson(): Promise<string> {
  return invoke("export_json");
}

export async function exportCsv(): Promise<string> {
  return invoke("export_csv");
}

export async function importJson(data: string): Promise<number> {
  return invoke("import_json", { data });
}

export async function importCsv(data: string): Promise<number> {
  return invoke("import_csv", { data });
}
