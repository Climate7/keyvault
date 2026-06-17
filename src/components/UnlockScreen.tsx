import { useState } from "react";
import { open, save } from "@tauri-apps/plugin-dialog";
import * as api from "../api";

interface Props {
  onUnlock: (path: string) => void;
}

export default function UnlockScreen({ onUnlock }: Props) {
  const [mode, setMode] = useState<"open" | "create">("open");
  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleOpen = async () => {
    if (!password) {
      setError("请输入主密码");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const file = await open({
        multiple: false,
        filters: [{ name: "KeyVault", extensions: ["kvault"] }],
      });

      if (!file) {
        setLoading(false);
        return;
      }

      await api.openVault(file, password);
      onUnlock(file);
    } catch (e: any) {
      setError(typeof e === "string" ? e : e.message || "无法打开保险库，请检查密码或文件");
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async () => {
    if (!password) {
      setError("请输入主密码");
      return;
    }
    if (password.length < 6) {
      setError("主密码至少需要 6 个字符");
      return;
    }
    if (password !== passwordConfirm) {
      setError("两次输入的密码不一致");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const file = await save({
        defaultPath: "my-vault.kvault",
        filters: [{ name: "KeyVault", extensions: ["kvault"] }],
      });

      if (!file) {
        setLoading(false);
        return;
      }

      await api.createVault(file, password);
      onUnlock(file);
    } catch (e: any) {
      setError(typeof e === "string" ? e : e.message || "创建保险库失败");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="unlock-screen">
      <div className="unlock-logo">🔑</div>
      <div className="unlock-title">KeyVault</div>
      <div className="unlock-subtitle">
        {mode === "open" ? "打开已有保险库" : "创建新保险库"}
      </div>

      <div className="unlock-actions" style={{ flexDirection: "row", justifyContent: "center" }}>
        <button
          className={`btn ${mode === "open" ? "btn-primary" : "btn-ghost"}`}
          onClick={() => { setMode("open"); setError(""); }}
        >
          打开已有
        </button>
        <button
          className={`btn ${mode === "create" ? "btn-primary" : "btn-ghost"}`}
          onClick={() => { setMode("create"); setError(""); }}
        >
          创建新库
        </button>
      </div>

      <div className="unlock-form">
        <input
          type="password"
          placeholder="主密码 (Master Password)"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              mode === "open" ? handleOpen() : handleCreate();
            }
          }}
          autoFocus
        />

        {mode === "create" && (
          <input
            type="password"
            placeholder="确认主密码"
            value={passwordConfirm}
            onChange={(e) => setPasswordConfirm(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleCreate();
            }}
          />
        )}

        {error && <div style={{ color: "var(--danger)", fontSize: 13, textAlign: "center" }}>{error}</div>}

        <button
          className="btn btn-primary"
          style={{ width: "100%" }}
          onClick={mode === "open" ? handleOpen : handleCreate}
          disabled={loading}
        >
          {loading ? "处理中..." : mode === "open" ? "选择并打开" : "选择位置并创建"}
        </button>
      </div>
    </div>
  );
}
