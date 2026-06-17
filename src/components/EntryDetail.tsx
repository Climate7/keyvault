import { useState, useEffect } from "react";
import * as api from "../api";
import type { VaultEntry } from "../types";

interface Props {
  entryId: string;
  onEdit: () => void;
  onDelete: () => void;
  onClose: () => void;
}

function formatDate(ts: number): string {
  return new Date(ts * 1000).toLocaleString("zh-CN");
}

export default function EntryDetail({ entryId, onEdit, onDelete, onClose }: Props) {
  const [entry, setEntry] = useState<VaultEntry | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    api.getEntry(entryId).then(setEntry).catch(() => {});
  }, [entryId]);

  if (!entry) {
    return <div style={{ padding: 20, color: "var(--text-muted)", fontSize: 13 }}>加载中...</div>;
  }

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 20 }}>
        <div>
          <h2>{entry.name}</h2>
          {entry.url && (
            <a href={entry.url} target="_blank" rel="noreferrer"
               style={{ fontSize: 12, color: "var(--text-accent)", textDecoration: "none" }}>
              {entry.url.replace(/^https?:\/\//, "")}
            </a>
          )}
        </div>
        <button className="btn btn-ghost btn-sm" onClick={onClose}
                style={{ fontSize: 16, lineHeight: 1, padding: "2px 6px" }}>✕</button>
      </div>

      {/* Username */}
      <div className="form-group">
        <label>用户名</label>
        <div className="form-input-row">
          <div style={{
            flex: 1, padding: "7px 12px", background: "var(--bg-surface-hover)",
            borderRadius: "var(--radius-sm)", fontSize: 13, border: "1px solid var(--border-light)"
          }}>
            {entry.username}
          </div>
          <button className="btn btn-secondary btn-sm btn-icon" onClick={() => handleCopy(entry.username)} title="复制用户名">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
          </button>
        </div>
      </div>

      {/* Password */}
      <div className="form-group">
        <label>密码</label>
        <div className="form-input-row">
          <div style={{
            flex: 1, padding: "7px 12px", background: "var(--bg-surface-hover)",
            borderRadius: "var(--radius-sm)", fontSize: 13, border: "1px solid var(--border-light)",
            display: "flex", alignItems: "center"
          }}>
            {showPassword ? (
              <span className="password-value">{entry.password}</span>
            ) : (
              <span className="password-masked">••••••••••••</span>
            )}
          </div>
          <button className="btn btn-secondary btn-sm btn-icon"
                  onClick={() => setShowPassword(!showPassword)}
                  title={showPassword ? "隐藏" : "显示"}>
            {showPassword ? (
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
            ) : (
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
            )}
          </button>
          <button className="btn btn-secondary btn-sm btn-icon"
                  onClick={() => handleCopy(entry.password)}
                  title={copied ? "已复制" : "复制密码"}>
            {copied ? (
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
            ) : (
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
            )}
          </button>
        </div>
      </div>

      {/* Notes */}
      {entry.notes && (
        <div className="form-group">
          <label>备注</label>
          <div style={{
            padding: "7px 12px", background: "var(--bg-surface-hover)",
            borderRadius: "var(--radius-sm)", fontSize: 13, whiteSpace: "pre-wrap",
            border: "1px solid var(--border-light)", lineHeight: 1.6
          }}>
            {entry.notes}
          </div>
        </div>
      )}

      {/* Tags */}
      {entry.tags.length > 0 && (
        <div className="form-group">
          <label>标签</label>
          <div className="entry-tags">
            {entry.tags.map((t) => <span key={t} className="tag">{t}</span>)}
          </div>
        </div>
      )}

      {/* Timestamps */}
      <div className="form-group">
        <label style={{ fontSize: 10, color: "var(--text-muted)", textTransform: "none", letterSpacing: 0 }}>
          创建于 {formatDate(entry.created_at)} · 更新于 {formatDate(entry.updated_at)}
        </label>
      </div>

      {/* Actions */}
      <div style={{ display: "flex", gap: 6, marginTop: 20 }}>
        <button className="btn btn-primary" onClick={onEdit}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
          编辑
        </button>
        <button className="btn btn-danger" onClick={() => {
          if (confirm(`确认删除「${entry.name}」吗？`)) onDelete();
        }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
          删除
        </button>
      </div>
    </div>
  );
}
