use std::path::PathBuf;
use std::sync::Mutex;
use tauri::State;

use crate::import_export;
use crate::models::*;
use crate::vault::Vault;

/// Application state shared across commands.
pub struct AppState {
    pub vault: Mutex<Option<Vault>>,
    pub master_password: Mutex<Option<String>>,
}

// ======== Vault Lifecycle ========

#[tauri::command]
pub fn create_vault(
    path: String,
    master_password: String,
    state: State<'_, AppState>,
) -> Result<String, String> {
    let pb = PathBuf::from(&path);
    let vault = Vault::create(&pb, &master_password)?;

    let mut v = state.vault.lock().map_err(|e| e.to_string())?;
    *v = Some(vault);

    let mut mp = state.master_password.lock().map_err(|e| e.to_string())?;
    *mp = Some(master_password);

    Ok("Vault created successfully".to_string())
}

#[tauri::command]
pub fn open_vault(
    path: String,
    master_password: String,
    state: State<'_, AppState>,
) -> Result<String, String> {
    let pb = PathBuf::from(&path);
    let vault = Vault::load(&pb, &master_password)?;

    let mut v = state.vault.lock().map_err(|e| e.to_string())?;
    *v = Some(vault);

    let mut mp = state.master_password.lock().map_err(|e| e.to_string())?;
    *mp = Some(master_password);

    Ok("Vault opened successfully".to_string())
}

#[tauri::command]
pub fn save_vault(state: State<'_, AppState>) -> Result<String, String> {
    let vault_opt = state.vault.lock().map_err(|e| e.to_string())?;
    let _ = vault_opt.as_ref().ok_or("No vault is open")?;
    let mp = state.master_password.lock().map_err(|e| e.to_string())?;
    let _ = mp.as_ref().ok_or("No master password set")?;
    drop(vault_opt);
    drop(mp);

    let mut vault = state.vault.lock().map_err(|e| e.to_string())?;
    let vault = vault.as_mut().ok_or("No vault is open")?;
    let mp = state.master_password.lock().map_err(|e| e.to_string())?;
    let password = mp.as_ref().ok_or("No master password set")?;

    vault.save(password)?;
    Ok("Vault saved".to_string())
}

#[tauri::command]
pub fn close_vault(state: State<'_, AppState>) -> Result<(), String> {
    let mut v = state.vault.lock().map_err(|e| e.to_string())?;
    *v = None;

    let mut mp = state.master_password.lock().map_err(|e| e.to_string())?;
    *mp = None;
    Ok(())
}

// ======== Read Operations ========

#[tauri::command]
pub fn list_entries(state: State<'_, AppState>) -> Result<Vec<EntryInfo>, String> {
    let vault = state.vault.lock().map_err(|e| e.to_string())?;
    let vault = vault.as_ref().ok_or("No vault is open")?;
    Ok(vault.list_entries().iter().map(EntryInfo::from).collect())
}

#[tauri::command]
pub fn get_entry(id: String, state: State<'_, AppState>) -> Result<Option<VaultEntry>, String> {
    let vault = state.vault.lock().map_err(|e| e.to_string())?;
    let vault = vault.as_ref().ok_or("No vault is open")?;
    Ok(vault.get_entry(&id).cloned())
}

#[tauri::command]
pub fn search_entries(query: String, state: State<'_, AppState>) -> Result<Vec<EntryInfo>, String> {
    let vault = state.vault.lock().map_err(|e| e.to_string())?;
    let vault = vault.as_ref().ok_or("No vault is open")?;
    Ok(vault
        .search(&query)
        .into_iter()
        .map(EntryInfo::from)
        .collect())
}

#[tauri::command]
pub fn get_all_tags(state: State<'_, AppState>) -> Result<Vec<String>, String> {
    let vault = state.vault.lock().map_err(|e| e.to_string())?;
    let vault = vault.as_ref().ok_or("No vault is open")?;
    Ok(import_export::collect_tags(vault.list_entries()))
}

#[tauri::command]
pub fn is_vault_dirty(state: State<'_, AppState>) -> Result<bool, String> {
    let vault = state.vault.lock().map_err(|e| e.to_string())?;
    let vault = vault.as_ref().ok_or("No vault is open")?;
    Ok(vault.dirty)
}

// ======== Write Operations ========

#[tauri::command]
pub fn add_entry(
    name: String,
    url: Option<String>,
    username: String,
    password: String,
    notes: Option<String>,
    tags: Vec<String>,
    state: State<'_, AppState>,
) -> Result<EntryInfo, String> {
    let mut vault = state.vault.lock().map_err(|e| e.to_string())?;
    let vault = vault.as_mut().ok_or("No vault is open")?;

    let mut entry = VaultEntry::new(name, username, password);
    entry.url = url;
    entry.notes = notes;
    entry.tags = tags;

    let info = EntryInfo::from(&entry);
    vault.add_entry(entry);
    Ok(info)
}

#[tauri::command]
pub fn update_entry(
    id: String,
    name: String,
    url: Option<String>,
    username: String,
    password: String,
    notes: Option<String>,
    tags: Vec<String>,
    state: State<'_, AppState>,
) -> Result<(), String> {
    let mut vault = state.vault.lock().map_err(|e| e.to_string())?;
    let vault = vault.as_mut().ok_or("No vault is open")?;

    let now = chrono::Utc::now().timestamp();
    let entry = VaultEntry {
        id,
        name,
        url,
        username,
        password,
        notes,
        tags,
        created_at: 0, // will be overwritten
        updated_at: now,
    };

    // Preserve the original created_at.
    let original = vault.get_entry(&entry.id).cloned();
    let mut entry = entry;
    if let Some(orig) = original {
        entry.created_at = orig.created_at;
    } else {
        entry.created_at = now;
    }

    vault.update_entry(entry);
    Ok(())
}

#[tauri::command]
pub fn delete_entry(id: String, state: State<'_, AppState>) -> Result<bool, String> {
    let mut vault = state.vault.lock().map_err(|e| e.to_string())?;
    let vault = vault.as_mut().ok_or("No vault is open")?;
    Ok(vault.delete_entry(&id))
}

// ======== Password Generator ========

#[tauri::command]
pub fn generate_password(config: PasswordConfig) -> Result<String, String> {
    Ok(crate::generator::generate_password(&config))
}

#[tauri::command]
pub fn generate_passphrase(
    word_count: u32,
    separator: String,
    capitalize: bool,
) -> Result<String, String> {
    Ok(crate::generator::generate_passphrase(
        word_count as usize,
        &separator,
        capitalize,
    ))
}

// ======== Import / Export ========

#[tauri::command]
pub fn export_json(state: State<'_, AppState>) -> Result<String, String> {
    let vault = state.vault.lock().map_err(|e| e.to_string())?;
    let vault = vault.as_ref().ok_or("No vault is open")?;
    import_export::export_to_json(vault.list_entries())
}

#[tauri::command]
pub fn export_csv(state: State<'_, AppState>) -> Result<String, String> {
    let vault = state.vault.lock().map_err(|e| e.to_string())?;
    let vault = vault.as_ref().ok_or("No vault is open")?;
    import_export::export_to_csv(vault.list_entries())
}

#[tauri::command]
pub fn import_json(data: String, state: State<'_, AppState>) -> Result<u32, String> {
    let imported = import_export::import_from_json(&data)?;
    let count = imported.entries.len() as u32;

    let mut vault = state.vault.lock().map_err(|e| e.to_string())?;
    let vault = vault.as_mut().ok_or("No vault is open")?;

    for entry in imported.entries {
        vault.add_entry(entry);
    }

    Ok(count)
}

#[tauri::command]
pub fn import_csv(data: String, state: State<'_, AppState>) -> Result<u32, String> {
    let imported = import_export::import_from_csv(&data)?;
    let count = imported.entries.len() as u32;

    let mut vault = state.vault.lock().map_err(|e| e.to_string())?;
    let vault = vault.as_mut().ok_or("No vault is open")?;

    for entry in imported.entries {
        vault.add_entry(entry);
    }

    Ok(count)
}
