import { useState, useCallback } from "react";
import type { Page, EntryInfo } from "./types";
import * as api from "./api";
import UnlockScreen from "./components/UnlockScreen";
import Dashboard from "./components/Dashboard";
import "./styles.css";

function App() {
  const [page, setPage] = useState<Page>({ kind: "unlock" });
  const [entries, setEntries] = useState<EntryInfo[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [vaultPath, setVaultPath] = useState<string | null>(null);

  const refreshEntries = useCallback(async () => {
    try {
      const list = await api.listEntries();
      setEntries(list);
    } catch (e) {
      console.error("Failed to refresh entries:", e);
    }
  }, []);

  const handleUnlock = useCallback((path: string) => {
    setVaultPath(path);
    setPage({ kind: "list" });
    refreshEntries();
  }, [refreshEntries]);

  const handleSearch = useCallback(async (query: string) => {
    setSearchQuery(query);
    if (query.trim()) {
      try {
        const results = await api.searchEntries(query);
        setEntries(results);
      } catch {
        // fall through
      }
    } else {
      refreshEntries();
    }
  }, [refreshEntries]);

  const handleEntryAdded = useCallback(() => {
    setPage({ kind: "list" });
    refreshEntries();
  }, [refreshEntries]);

  const handleEntryUpdated = useCallback(() => {
    setPage({ kind: "list" });
    refreshEntries();
  }, [refreshEntries]);

  const handleEntryDeleted = useCallback(() => {
    setPage({ kind: "list" });
    refreshEntries();
  }, [refreshEntries]);

  const handleCloseVault = useCallback(async () => {
    await api.closeVault();
    setEntries([]);
    setSearchQuery("");
    setPage({ kind: "unlock" });
  }, []);

  if (page.kind === "unlock") {
    return <UnlockScreen onUnlock={handleUnlock} />;
  }

  return (
    <Dashboard
      page={page}
      entries={entries}
      searchQuery={searchQuery}
      vaultPath={vaultPath}
      onNavigate={setPage}
      onSearch={handleSearch}
      onEntryAdded={handleEntryAdded}
      onEntryUpdated={handleEntryUpdated}
      onEntryDeleted={handleEntryDeleted}
      onCloseVault={handleCloseVault}
    />
  );
}

export default App;
