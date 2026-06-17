use crate::crypto;
use crate::models::{VaultData, VaultEntry, VaultFile};
use std::path::PathBuf;

/// Holds the in-memory vault state and the path to the encrypted file.
pub struct Vault {
    /// Decrypted entries.
    pub data: VaultData,
    /// Path to the `.kvault` file.
    pub path: Option<PathBuf>,
    /// Whether the vault has unsaved changes.
    pub dirty: bool,
}

impl Vault {
    pub fn new() -> Self {
        Self {
            data: VaultData::new(),
            path: None,
            dirty: false,
        }
    }

    /// Load and decrypt a vault file.
    pub fn load(path: &PathBuf, master_password: &str) -> Result<Self, String> {
        let encrypted = std::fs::read_to_string(path).map_err(|e| format!("Cannot read vault file: {e}"))?;
        let vault_file: VaultFile =
            serde_json::from_str(&encrypted).map_err(|e| format!("Invalid vault file format: {e}"))?;

        let plaintext = crypto::decrypt(
            master_password,
            &vault_file.salt,
            &vault_file.nonce,
            &vault_file.ciphertext,
        )
        .map_err(|e| e.to_string())?;

        let data: VaultData =
            serde_json::from_slice(&plaintext).map_err(|e| format!("Corrupted vault data: {e}"))?;

        Ok(Self {
            data,
            path: Some(path.clone()),
            dirty: false,
        })
    }

    /// Encrypt and save the vault to disk.
    pub fn save(&mut self, master_password: &str) -> Result<(), String> {
        let path = self
            .path
            .as_ref()
            .ok_or_else(|| "No vault file path set".to_string())?;

        let plaintext =
            serde_json::to_vec(&self.data).map_err(|e| format!("Serialization error: {e}"))?;

        let (salt, nonce, ciphertext) = crypto::encrypt(master_password, &plaintext)
            .map_err(|e| e.to_string())?;

        let vault_file = VaultFile {
            version: VaultFile::CURRENT_VERSION,
            salt,
            nonce,
            ciphertext,
        };

        let json =
            serde_json::to_string_pretty(&vault_file).map_err(|e| format!("Output error: {e}"))?;

        std::fs::write(path, &json).map_err(|e| format!("Cannot write vault file: {e}"))?;

        self.dirty = false;
        Ok(())
    }

    /// Save to a new path (for Save As).
    pub fn save_to(&mut self, path: &PathBuf, master_password: &str) -> Result<(), String> {
        self.path = Some(path.clone());
        self.save(master_password)
    }

    /// Create a new vault.
    pub fn create(path: &PathBuf, master_password: &str) -> Result<Self, String> {
        let mut vault = Self::new();
        vault.path = Some(path.clone());
        vault.save(master_password)?;
        Ok(vault)
    }

    // ---- CRUD operations ----

    pub fn list_entries(&self) -> &[VaultEntry] {
        &self.data.entries
    }

    pub fn get_entry(&self, id: &str) -> Option<&VaultEntry> {
        self.data.entries.iter().find(|e| e.id == id)
    }

    pub fn add_entry(&mut self, entry: VaultEntry) {
        self.data.entries.push(entry);
        self.dirty = true;
    }

    pub fn update_entry(&mut self, updated: VaultEntry) -> bool {
        if let Some(existing) = self.data.entries.iter_mut().find(|e| e.id == updated.id) {
            *existing = updated;
            self.dirty = true;
            true
        } else {
            false
        }
    }

    pub fn delete_entry(&mut self, id: &str) -> bool {
        let len_before = self.data.entries.len();
        self.data.entries.retain(|e| e.id != id);
        if self.data.entries.len() < len_before {
            self.dirty = true;
            true
        } else {
            false
        }
    }

    pub fn search(&self, query: &str) -> Vec<&VaultEntry> {
        let q = query.to_lowercase();
        self.data
            .entries
            .iter()
            .filter(|e| {
                e.name.to_lowercase().contains(&q)
                    || e.username.to_lowercase().contains(&q)
                    || e.url.as_deref().unwrap_or("").to_lowercase().contains(&q)
                    || e.notes.as_deref().unwrap_or("").to_lowercase().contains(&q)
                    || e.tags.iter().any(|t| t.to_lowercase().contains(&q))
            })
            .collect()
    }

    pub fn filter_by_tag(&self, tag: &str) -> Vec<&VaultEntry> {
        self.data
            .entries
            .iter()
            .filter(|e| e.tags.iter().any(|t| t == tag))
            .collect()
    }
}
