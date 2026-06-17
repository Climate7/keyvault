mod commands;
mod crypto;
mod generator;
mod import_export;
mod models;
mod vault;

use commands::AppState;
use std::sync::Mutex;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_shell::init())
        .manage(AppState {
            vault: Mutex::new(None),
            master_password: Mutex::new(None),
        })
        .invoke_handler(tauri::generate_handler![
            commands::create_vault,
            commands::open_vault,
            commands::save_vault,
            commands::close_vault,
            commands::list_entries,
            commands::get_entry,
            commands::search_entries,
            commands::get_all_tags,
            commands::is_vault_dirty,
            commands::add_entry,
            commands::update_entry,
            commands::delete_entry,
            commands::generate_password,
            commands::generate_passphrase,
            commands::export_json,
            commands::export_csv,
            commands::import_json,
            commands::import_csv,
        ])
        .run(tauri::generate_context!())
        .expect("error while running KeyVault");
}
