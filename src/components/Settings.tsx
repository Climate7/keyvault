import { useState, useRef } from "react";
import * as api from "../api";

interface Props {
  vaultPath: string | null;
}

export default function Settings({ vaultPath }: Props) {
  const [exportFormat, setExportFormat] = useState<"json" | "csv">("json");
  const [importFormat, setImportFormat] = useState<"json" | "csv">("json");
  const [status, setStatus] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExport = async () => {
    try {
      const data = exportFormat === "json"
        ? await api.exportJson()
        : await api.exportCsv();

      const ext = exportFormat === "json" ? "json" : "csv";
      const blob = new Blob([data], { type: "text/plain" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `keyvault-export-${Date.now()}.${ext}`;
      a.click();
      URL.revokeObjectURL(url);

      setStatus(`导出成功 (${(blob.size / 1024).toFixed(1)} KB)`);
      setTimeout(() => setStatus(""), 3000);
    } catch (e: any) {
      setStatus("导出失败: " + (typeof e === "string" ? e : e.message));
    }
  };

  const handleImport = async () => {
    fileInputRef.current?.click();
  };

  const handleFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const text = await file.text();
      const count = importFormat === "json"
        ? await api.importJson(text)
        : await api.importCsv(text);

      setStatus(`成功导入 ${count} 条密码`);
      setTimeout(() => setStatus(""), 3000);
    } catch (e: any) {
      setStatus("导入失败: " + (typeof e === "string" ? e : e.message));
    }

    // Reset input so the same file can be re-selected
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <div className="settings-panel">
      <h2>⚙️ 设置</h2>

      {/* Vault info */}
      <div className="settings-section">
        <h3>保险库信息</h3>
        <div style={{ fontSize: 13, color: "var(--text-secondary)", wordBreak: "break-all" }}>
          {vaultPath ? (
            <>
              <div>位置: {vaultPath}</div>
              <div style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 4 }}>
                这个文件包含你所有加密后的密码。你可以把这个文件同步到 iCloud / Dropbox / 云盘，在另一台电脑上打开。
              </div>
            </>
          ) : (
            <span style={{ color: "var(--text-muted)" }}>未打开</span>
          )}
        </div>
      </div>

      {/* Export */}
      <div className="settings-section">
        <h3>导出密码</h3>
        <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
          <select
            className="form-input"
            style={{ width: 100 }}
            value={exportFormat}
            onChange={(e) => setExportFormat(e.target.value as "json" | "csv")}
          >
            <option value="json">JSON</option>
            <option value="csv">CSV</option>
          </select>
          <button className="btn btn-secondary btn-sm" onClick={handleExport}>
            📤 导出
          </button>
        </div>
        <div style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 4 }}>
          ⚠️ 导出的文件包含明文密码，请妥善保管
        </div>
      </div>

      {/* Import */}
      <div className="settings-section">
        <h3>导入密码</h3>
        <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
          <select
            className="form-input"
            style={{ width: 100 }}
            value={importFormat}
            onChange={(e) => setImportFormat(e.target.value as "json" | "csv")}
          >
            <option value="json">JSON</option>
            <option value="csv">CSV</option>
          </select>
          <button className="btn btn-secondary btn-sm" onClick={handleImport}>
            📥 导入
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,.csv"
            style={{ display: "none" }}
            onChange={handleFileSelected}
          />
        </div>
        <div style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 4 }}>
          CSV 格式: name, url, username, password, notes, tags (tags 用分号分隔)
        </div>
      </div>

      {/* Security tips */}
      <div className="settings-section">
        <h3>安全提示</h3>
        <div style={{ fontSize: 12, color: "var(--text-secondary)", lineHeight: 1.6 }}>
          <p>• 主密码是唯一能解密你密码的钥匙，请务必牢记</p>
          <p>• 建议定期备份 .kvault 文件</p>
          <p>• 密码使用 AES-256-GCM + Argon2id 加密</p>
          <p>• 本工具完全离线，你的密码不会上传到任何服务器</p>
        </div>
      </div>

      {status && (
        <div style={{
          padding: "8px 12px",
          background: status.includes("失败") ? "var(--danger)" : "var(--success)",
          color: "white",
          borderRadius: "var(--radius)",
          fontSize: 13,
          fontWeight: 500,
          marginTop: 12,
        }}>
          {status}
        </div>
      )}
    </div>
  );
}
