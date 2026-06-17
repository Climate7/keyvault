import { useState } from "react";
import * as api from "../api";

interface ParsedEntry {
  name: string;
  url: string;
  username: string;
  password: string;
  notes: string;
  tags: string[];
}

/**
 * Smart parser for Chinese-style credential text.
 * Handles formats like:
 *   11、学信网
 *   账号：19011302581
 *   密码：ABCDwxyz5201314
 *
 * And:
 *   1. GitHub (https://github.com)
 *   账号: user@example.com
 *   密码: my_password
 *   @tag1 @tag2
 */
function parseText(text: string): ParsedEntry[] {
  const lines = text.split("\n").map(l => l.trim()).filter(Boolean);
  const entries: ParsedEntry[] = [];
  let current: Partial<ParsedEntry> = {};
  let pendingName: string | null = null;

  for (const line of lines) {
    // Check if this is a header line (starts with number + punctuation)
    const headerMatch = line.match(/^(?:\d+[、.．\s]\s*)(.+)$/);
    // Check if it's a line that could be a name (no known prefix)
    const hasAccountPrefix = /^(?:账号|用户名|account|user)[：:]\s*(.+)$/i.test(line);
    const hasPasswordPrefix = /^(?:密码|password|pwd)[：:]\s*(.+)$/i.test(line);
    const hasUrlPrefix = /^(?:网址|url|网站)[：:]\s*(.+)$/i.test(line);
    const hasNotePrefix = /^(?:备注|备注信息|note|notes)[：:]\s*(.+)$/i.test(line);
    const hasTagPrefix = /^[@#](\S+)/.test(line);
    const isUrl = /^https?:\/\//.test(line);

    if (headerMatch) {
      // Save previous entry if we have one
      if (current.name) {
        entries.push(finalizeEntry(current));
        current = {};
      }
      current.name = headerMatch[1].trim();
    } else if (hasAccountPrefix) {
      current.username = line.replace(/^(?:账号|用户名|account|user)[：:]\s*/i, "").trim();
    } else if (hasPasswordPrefix) {
      current.password = line.replace(/^(?:密码|password|pwd)[：:]\s*/i, "").trim();
    } else if (hasUrlPrefix) {
      current.url = line.replace(/^(?:网址|url|网站)[：:]\s*/i, "").trim();
    } else if (hasNotePrefix) {
      current.notes = line.replace(/^(?:备注|备注信息|note|notes)[：:]\s*/i, "").trim();
    } else if (hasTagPrefix) {
      const tags = (current.tags || []);
      const match = line.match(/[@#](\S+)/g);
      if (match) {
        match.forEach(m => tags.push(m.replace(/[@#]/, "")));
      }
      current.tags = tags;
    } else if (isUrl) {
      current.url = line;
    } else if (!hasAccountPrefix && !hasPasswordPrefix && !current.name) {
      // Plain line before any entry started - treat as name
      current.name = line;
    } else if (!current.username && !current.password && !current.url &&
               !hasAccountPrefix && !hasPasswordPrefix) {
      // Could be username
      current.username = line;
    }
  }

  // Save last entry
  if (current.name) {
    entries.push(finalizeEntry(current));
  }

  return entries;
}

function finalizeEntry(partial: Partial<ParsedEntry>): ParsedEntry {
  return {
    name: partial.name || "未命名",
    url: partial.url || "",
    username: partial.username || "",
    password: partial.password || "",
    notes: partial.notes || "",
    tags: partial.tags || [],
  };
}

interface Props {
  onSaved: () => void;
}

export default function BatchImport({ onSaved }: Props) {
  const [text, setText] = useState("");
  const [parsed, setParsed] = useState<ParsedEntry[]>([]);
  const [importing, setImporting] = useState(false);
  const [result, setResult] = useState("");

  const handleParse = () => {
    if (!text.trim()) return;
    const results = parseText(text);
    setParsed(results);
  };

  const handleImport = async () => {
    setImporting(true);
    setResult("");
    let count = 0;
    try {
      for (const entry of parsed) {
        await api.addEntry(
          entry.name,
          entry.username,
          entry.password,
          entry.url || undefined,
          entry.notes || undefined,
          entry.tags
        );
        count++;
      }
      setResult(`成功导入 ${count} 条密码`);
      setParsed([]);
      setText("");
      onSaved();
    } catch (e: any) {
      setResult("导入失败: " + (typeof e === "string" ? e : e.message));
    } finally {
      setImporting(false);
    }
  };

  return (
    <div className="batch-input-area">
      <h2>📋 批量添加</h2>
      <div className="hint">
        粘贴文本，自动解析为密码条目。支持格式：
        <br />
        <code>1. 名称</code> / <code>账号：xxx</code> / <code>密码：xxx</code>
        <br />
        也支持 <code>网址：xxx</code>、<code>@标签</code> 等
      </div>

      <textarea
        className="batch-textarea"
        placeholder={`例如：\n11、学信网\n账号：19011302581\n密码：ABCDwxyz5201314\n\n12、GitHub\n用户名：user@example.com\n密码：mypassword123\n@dev @code`}
        value={text}
        onChange={(e) => setText(e.target.value)}
      />

      <div style={{ display: "flex", gap: 6, marginTop: 8 }}>
        <button className="btn btn-primary btn-sm" onClick={handleParse} disabled={!text.trim()}>
          🔍 解析
        </button>
        {parsed.length > 0 && (
          <button className="btn btn-primary btn-sm" onClick={handleImport} disabled={importing}>
            {importing ? "导入中..." : `📥 导入 ${parsed.length} 条`}
          </button>
        )}
      </div>

      {parsed.length > 0 && (
        <div className="batch-preview">
          <div className="batch-preview-header">
            解析到 {parsed.length} 条密码
          </div>
          {parsed.map((entry, i) => (
            <div key={i} className="batch-preview-item">
              <span className="bp-name">{entry.name}</span>
              <span className="bp-detail">
                {entry.username && `账号: ${entry.username}`}
                {entry.password && ` · 密码: ${entry.password.substring(0, 3)}***`}
                {entry.url && ` · ${entry.url}`}
                {entry.tags.length > 0 && ` · #${entry.tags.join(" #")}`}
              </span>
            </div>
          ))}
        </div>
      )}

      {result && (
        <div style={{
          marginTop: 12, padding: "8px 12px",
          background: result.includes("失败") ? "var(--bg-danger)" : "var(--bg-accent)",
          color: "white", borderRadius: "var(--radius-sm)", fontSize: 13
        }}>
          {result}
        </div>
      )}
    </div>
  );
}
