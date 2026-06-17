use serde::{Deserialize, Serialize};

/// A single password entry in the vault.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct VaultEntry {
    pub id: String,
    pub name: String,
    pub url: Option<String>,
    pub username: String,
    pub password: String,
    pub notes: Option<String>,
    pub tags: Vec<String>,
    pub created_at: i64,
    pub updated_at: i64,
}

impl VaultEntry {
    pub fn new(name: String, username: String, password: String) -> Self {
        let now = chrono::Utc::now().timestamp();
        Self {
            id: uuid::Uuid::new_v4().to_string(),
            name,
            url: None,
            username,
            password,
            notes: None,
            tags: Vec::new(),
            created_at: now,
            updated_at: now,
        }
    }
}

/// The in-memory representation of the entire vault.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct VaultData {
    pub entries: Vec<VaultEntry>,
}

impl VaultData {
    pub fn new() -> Self {
        Self {
            entries: Vec::new(),
        }
    }
}

/// The encrypted vault file format stored on disk.
#[derive(Debug, Serialize, Deserialize)]
pub struct VaultFile {
    /// Format version for forward compatibility.
    pub version: u32,
    /// Argon2id salt (base64).
    pub salt: String,
    /// AES-256-GCM nonce (base64).
    pub nonce: String,
    /// Encrypted JSON bytes (base64). GCM authentication tag is appended.
    pub ciphertext: String,
}

impl VaultFile {
    pub const CURRENT_VERSION: u32 = 1;
}

/// Public entry data sent to the frontend (password excluded by default).
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct EntryInfo {
    pub id: String,
    pub name: String,
    pub url: Option<String>,
    pub username: String,
    pub has_password: bool,
    pub notes: Option<String>,
    pub tags: Vec<String>,
    pub created_at: i64,
    pub updated_at: i64,
}

impl From<&VaultEntry> for EntryInfo {
    fn from(e: &VaultEntry) -> Self {
        Self {
            id: e.id.clone(),
            name: e.name.clone(),
            url: e.url.clone(),
            username: e.username.clone(),
            has_password: !e.password.is_empty(),
            notes: e.notes.clone(),
            tags: e.tags.clone(),
            created_at: e.created_at,
            updated_at: e.updated_at,
        }
    }
}

/// Parameters for generating a password.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PasswordConfig {
    pub length: u32,
    pub include_uppercase: bool,
    pub include_lowercase: bool,
    pub include_digits: bool,
    pub include_symbols: bool,
    pub exclude_confusable: bool,
}

impl Default for PasswordConfig {
    fn default() -> Self {
        Self {
            length: 20,
            include_uppercase: true,
            include_lowercase: true,
            include_digits: true,
            include_symbols: true,
            exclude_confusable: false,
        }
    }
}

/// Import/export format.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ExportEntry {
    pub name: String,
    pub url: Option<String>,
    pub username: String,
    pub password: String,
    pub notes: Option<String>,
    pub tags: Vec<String>,
}
