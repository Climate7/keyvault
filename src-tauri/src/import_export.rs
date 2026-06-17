use crate::models::{ExportEntry, VaultEntry, VaultData};
use serde::Deserialize;
use std::collections::HashSet;

/// Export the vault to a portable JSON array.
pub fn export_to_json(entries: &[VaultEntry]) -> Result<String, String> {
    let export: Vec<ExportEntry> = entries
        .iter()
        .map(|e| ExportEntry {
            name: e.name.clone(),
            url: e.url.clone(),
            username: e.username.clone(),
            password: e.password.clone(),
            notes: e.notes.clone(),
            tags: e.tags.clone(),
        })
        .collect();

    serde_json::to_string_pretty(&export).map_err(|e| format!("Export failed: {e}"))
}

/// Export the vault to CSV format.
pub fn export_to_csv(entries: &[VaultEntry]) -> Result<String, String> {
    let mut wtr = csv::Writer::from_writer(Vec::new());

    for entry in entries {
        wtr.write_record(&[
            &entry.name,
            entry.url.as_deref().unwrap_or(""),
            &entry.username,
            &entry.password,
            entry.notes.as_deref().unwrap_or(""),
            &entry.tags.join(";"),
        ])
        .map_err(|e| format!("CSV write error: {e}"))?;
    }

    wtr.flush().map_err(|e| format!("CSV flush error: {e}"))?;
    let data = wtr.into_inner().map_err(|e| format!("CSV inner error: {e}"))?;
    String::from_utf8(data).map_err(|e| format!("CSV encoding error: {e}"))
}

/// A CSV row for import.
#[derive(Debug, Deserialize)]
struct CsvRow {
    name: String,
    url: Option<String>,
    username: String,
    password: String,
    notes: Option<String>,
    tags: Option<String>,
}

/// Import entries from a JSON string.
pub fn import_from_json(json: &str) -> Result<VaultData, String> {
    let export: Vec<ExportEntry> =
        serde_json::from_str(json).map_err(|e| format!("Invalid JSON format: {e}"))?;

    let entries: Vec<VaultEntry> = export
        .into_iter()
        .map(|e| {
            let now = chrono::Utc::now().timestamp();
            VaultEntry {
                id: uuid::Uuid::new_v4().to_string(),
                name: e.name,
                url: e.url,
                username: e.username,
                password: e.password,
                notes: e.notes,
                tags: e.tags,
                created_at: now,
                updated_at: now,
            }
        })
        .collect();

    Ok(VaultData { entries })
}

/// Import entries from a CSV string.
/// Expected columns: name,url,username,password,notes,tags
pub fn import_from_csv(csv_data: &str) -> Result<VaultData, String> {
    let mut reader = csv::Reader::from_reader(csv_data.as_bytes());

    let mut entries = Vec::new();

    for result in reader.deserialize::<CsvRow>() {
        let row = result.map_err(|e| format!("Invalid CSV row: {e}"))?;
        let now = chrono::Utc::now().timestamp();

        let tags: Vec<String> = row
            .tags
            .unwrap_or_default()
            .split(';')
            .map(|s| s.trim().to_string())
            .filter(|s| !s.is_empty())
            .collect();

        entries.push(VaultEntry {
            id: uuid::Uuid::new_v4().to_string(),
            name: row.name,
            url: row.url,
            username: row.username,
            password: row.password,
            notes: row.notes,
            tags,
            created_at: now,
            updated_at: now,
        });
    }

    Ok(VaultData { entries })
}

/// Collect all unique tags from entries.
pub fn collect_tags(entries: &[VaultEntry]) -> Vec<String> {
    let mut tags: HashSet<String> = HashSet::new();
    for entry in entries {
        for tag in &entry.tags {
            tags.insert(tag.clone());
        }
    }
    let mut sorted: Vec<String> = tags.into_iter().collect();
    sorted.sort();
    sorted
}

#[cfg(test)]
mod tests {
    use super::*;

    fn make_test_entries() -> Vec<VaultEntry> {
        let mut a = VaultEntry::new("GitHub".into(), "user@test.com".into(), "gh_pass".into());
        a.tags = vec!["dev".into(), "code".into()];
        a.url = Some("https://github.com".into());

        let mut b = VaultEntry::new("Email".into(), "me@test.com".into(), "email_pass".into());
        b.tags = vec!["personal".into()];

        vec![a, b]
    }

    #[test]
    fn test_json_roundtrip() {
        let entries = make_test_entries();
        let json = export_to_json(&entries).unwrap();
        let imported = import_from_json(&json).unwrap();
        assert_eq!(imported.entries.len(), 2);
        assert_eq!(imported.entries[0].name, "GitHub");
    }

    #[test]
    fn test_csv_roundtrip() {
        let entries = make_test_entries();
        let csv = export_to_csv(&entries).unwrap();
        let imported = import_from_csv(&csv).unwrap();
        assert_eq!(imported.entries.len(), 2);
        assert_eq!(imported.entries[1].username, "me@test.com");
    }

    #[test]
    fn test_collect_tags() {
        let entries = make_test_entries();
        let tags = collect_tags(&entries);
        assert!(tags.contains(&"dev".to_string()));
        assert!(tags.contains(&"code".to_string()));
        assert!(tags.contains(&"personal".to_string()));
        assert_eq!(tags.len(), 3);
    }
}
