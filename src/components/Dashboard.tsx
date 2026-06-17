import { useState, useEffect, useMemo, useRef, useCallback } from "react";
import type { Page, EntryInfo } from "../types";
import * as api from "../api";
import { useKeyboardShortcuts } from "../hooks/useKeyboardShortcuts";
import EntryList from "./EntryList";
import EntryForm from "./EntryForm";
import EntryDetail from "./EntryDetail";
import PasswordGenerator from "./PasswordGenerator";
import Settings from "./Settings";
import BatchImport from "./BatchImport";

interface Props {
  page: Page;
  entries: EntryInfo[];
  searchQuery: string;
  vaultPath: string | null;
  onNavigate: (page: Page) => void;
  onSearch: (query: string) => void;
  onEntryAdded: () => void;
  onEntryUpdated: () => void;
  onEntryDeleted: () => void;
  onCloseVault: () => void;
}

export default function Dashboard({
  page, entries, searchQuery, vaultPath,
  onNavigate, onSearch, onEntryAdded, onEntryUpdated, onEntryDeleted, onCloseVault,
}: Props) {
  const [tags, setTags] = useState<string[]>([]);
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [selectedEntryId, setSelectedEntryId] = useState<string | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    api.getAllTags().then(setTags).catch(() => {});
  }, [entries]);

  const filteredEntries = useMemo(() => {
    if (!selectedTag) return entries;
    return entries.filter((e) => e.tags.includes(selectedTag));
  }, [entries, selectedTag]);

  const handleSelectEntry = (id: string) => {
    setSelectedEntryId(id);
    onNavigate({ kind: "view", entryId: id });
  };

  const handleTagClick = (tag: string | null) => {
    setSelectedTag(tag === selectedTag ? null : tag);
    if (!tag) onSearch("");
  };

  const handleDelete = async (id: string) => {
    try {
      await api.deleteEntry(id);
      onEntryDeleted();
      setSelectedEntryId(null);
    } catch { /* silent */ }
  };

  const handleSave = async () => {
    try { await api.saveVault(); } catch { /* silent */ }
  };

  const closePanel = useCallback(() => {
    setSelectedEntryId(null);
    onNavigate({ kind: "list" });
  }, [onNavigate]);

  // Keyboard shortcuts
  const isUnlocked = page.kind !== "unlock";
  useKeyboardShortcuts([
    {
      key: "f", ctrl: true,
      handler: () => searchRef.current?.focus(),
    },
    {
      key: "n", ctrl: true,
      handler: () => onNavigate({ kind: "add" }),
    },
    {
      key: "s", ctrl: true,
      handler: () => handleSave(),
    },
    {
      key: "Escape",
      handler: () => {
        if (page.kind === "view" || page.kind === "edit") {
          closePanel();
        }
      },
    },
  ], isUnlocked);

  return (
    <div className="app-container">
      <header className="app-header">
        <div className="app-header-left">
          <svg className="app-logo" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
            <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
          </svg>
          <h1>KeyVault</h1>
        </div>
        <div className="app-header-actions">
          <button className="btn btn-ghost btn-sm" onClick={handleSave}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>
            保存
          </button>
          <button className="btn btn-ghost btn-sm" onClick={onCloseVault}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
            锁定
          </button>
        </div>
      </header>

      <div className="app-content">
        <nav className="sidebar">
          <div className="sidebar-section">导航</div>
          <button className={`sidebar-item ${page.kind === "list" ? "active" : ""}`}
                  onClick={() => { setSelectedTag(null); onNavigate({ kind: "list" }); }}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>
            所有密码
          </button>
          <button className={`sidebar-item ${page.kind === "add" ? "active" : ""}`}
                  onClick={() => onNavigate({ kind: "add" })}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/></svg>
            新增
          </button>
          <button className={`sidebar-item ${page.kind === "batch" ? "active" : ""}`}
                  onClick={() => onNavigate({ kind: "batch" })}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="12" y1="18" x2="12" y2="12"/><line x1="9" y1="15" x2="15" y2="15"/></svg>
            批量添加
          </button>
          <button className={`sidebar-item ${page.kind === "generator" ? "active" : ""}`}
                  onClick={() => onNavigate({ kind: "generator" })}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="16 3 21 3 21 8"/><line x1="4" y1="20" x2="21" y2="3"/><polyline points="21 16 21 21 16 21"/><line x1="15" y1="15" x2="21" y2="21"/><line x1="4" y1="4" x2="9" y2="9"/></svg>
            密码生成器
          </button>
          <button className={`sidebar-item ${page.kind === "settings" ? "active" : ""}`}
                  onClick={() => onNavigate({ kind: "settings" })}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>
            设置
          </button>

          {tags.length > 0 && (
            <>
              <div className="sidebar-section">标签</div>
              <button className={`sidebar-item ${selectedTag === null ? "active" : ""}`}
                      onClick={() => handleTagClick(null)}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg>
                全部
              </button>
              {tags.map((tag) => (
                <button key={tag}
                  className={`sidebar-item ${selectedTag === tag ? "active" : ""}`}
                  onClick={() => handleTagClick(tag)}
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg>
                  {tag}
                </button>
              ))}
            </>
          )}
        </nav>

        <div className="main-area">
          <div className="toolbar">
            <div className="search-wrapper">
              <svg className="search-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
              <input ref={searchRef} className="search-input" type="text"
                placeholder="搜索密码、用户名、网址..." value={searchQuery}
                onChange={(e) => { setSelectedTag(null); onSearch(e.target.value); }}
              />
              <kbd className="shortcut-hint">⌘F</kbd>
            </div>
            <button className="btn btn-primary btn-sm" onClick={() => onNavigate({ kind: "add" })}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
              新增
            </button>
          </div>

          <div style={{ flex: 1, display: "flex", overflow: "hidden" }}>
            <div style={{ flex: 1, overflow: "auto" }}>
              {page.kind === "add" || page.kind === "generator" || page.kind === "settings" || page.kind === "batch" ? (
                page.kind === "add" ? <EntryForm onSaved={onEntryAdded} />
                : page.kind === "generator" ? <PasswordGenerator />
                : page.kind === "batch" ? <BatchImport onSaved={onEntryAdded} />
                : <Settings vaultPath={vaultPath} />
              ) : (
                <EntryList entries={filteredEntries} selectedId={selectedEntryId} onSelect={handleSelectEntry} />
              )}
            </div>

            {selectedEntryId && (page.kind === "view" || page.kind === "edit") && (
              <div className="detail-panel">
                <div className="detail-panel-inner">
                  {page.kind === "view" && (
                    <EntryDetail entryId={selectedEntryId}
                      onEdit={() => onNavigate({ kind: "edit", entryId: selectedEntryId })}
                      onDelete={() => handleDelete(selectedEntryId)}
                      onClose={() => closePanel()}
                    />
                  )}
                  {page.kind === "edit" && (
                    <EntryForm entryId={selectedEntryId}
                      onSaved={() => { onEntryUpdated(); setSelectedEntryId(null); }}
                    />
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
