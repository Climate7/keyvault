import { useState, useEffect, useMemo } from "react";
import * as api from "../api";
import type { VaultEntry } from "../types";
import PasswordStrength from "./PasswordStrength";
import { estimateStrength } from "../utils/passwordStrength";

interface Props {
  entryId?: string; // undefined means adding new
  onSaved: () => void;
}

export default function EntryForm({ entryId, onSaved }: Props) {
  const isEditing = !!entryId;
  const [name, setName] = useState("");
  const [url, setUrl] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [notes, setNotes] = useState("");
  const [tags, setTags] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [generatedPassword, setGeneratedPassword] = useState("");

  const strengthResult = useMemo(() => estimateStrength(password), [password]);

  useEffect(() => {
    if (entryId) {
      api.getEntry(entryId).then((entry) => {
        if (entry) {
          setName(entry.name);
          setUrl(entry.url || "");
          setUsername(entry.username);
          setPassword(entry.password);
          setNotes(entry.notes || "");
          setTags(entry.tags.join(", "));
        }
      }).catch(() => {});
    }
  }, [entryId]);

  const handleGeneratePassword = async () => {
    try {
      const pw = await api.generatePassword({
        length: 20,
        include_uppercase: true,
        include_lowercase: true,
        include_digits: true,
        include_symbols: true,
        exclude_confusable: false,
      });
      setGeneratedPassword(pw);
      setPassword(pw);
    } catch (e: any) {
      // fallback
      setPassword(Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2));
    }
  };

  const handleSubmit = async () => {
    if (!name.trim()) {
      setError("名称不能为空");
      return;
    }
    if (!username.trim()) {
      setError("用户名不能为空");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const tagList = tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);

      if (isEditing) {
        await api.updateEntry(
          entryId!, name, username, password,
          url || undefined, notes || undefined, tagList
        );
      } else {
        await api.addEntry(
          name, username, password,
          url || undefined, notes || undefined, tagList
        );
      }
      onSaved();
    } catch (e: any) {
      setError(typeof e === "string" ? e : e.message || "保存失败");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: 20, maxWidth: 500 }}>
      <h2 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16 }}>
        {isEditing ? "编辑密码条目" : "新增密码条目"}
      </h2>

      <div className="form-group">
        <label>名称 *</label>
        <input
          className="form-input"
          placeholder="例如: GitHub, Google, 公司邮箱..."
          value={name}
          onChange={(e) => setName(e.target.value)}
          autoFocus
        />
      </div>

      <div className="form-group">
        <label>网址</label>
        <input
          className="form-input"
          placeholder="https://github.com"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
        />
      </div>

      <div className="form-group">
        <label>用户名 *</label>
        <input
          className="form-input"
          placeholder="用户名或邮箱"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />
      </div>

      <div className="form-group">
        <label>密码</label>
        <div className="form-input-row">
          <input
            className="form-input"
            type={showPassword ? "text" : "password"}
            placeholder="输入密码或点击右侧生成"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <button
            className="btn btn-secondary btn-sm"
            onClick={() => setShowPassword(!showPassword)}
            title={showPassword ? "隐藏" : "显示"}
          >
            {showPassword ? "🙈" : "👁"}
          </button>
          <button
            className="btn btn-secondary btn-sm"
            onClick={handleGeneratePassword}
            title="生成强密码"
          >
            🎲
          </button>
        </div>
        {generatedPassword && (
          <div style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 4 }}>
            已生成: {generatedPassword}
          </div>
        )}
        <PasswordStrength result={strengthResult} />
      </div>

      <div className="form-group">
        <label>备注</label>
        <textarea
          className="form-input"
          style={{ resize: "vertical", minHeight: 60, fontFamily: "inherit" }}
          placeholder="备注信息..."
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
      </div>

      <div className="form-group">
        <label>标签（用逗号分隔）</label>
        <input
          className="form-input"
          placeholder="例如: 工作, 社交, 金融"
          value={tags}
          onChange={(e) => setTags(e.target.value)}
        />
      </div>

      {error && <div style={{ color: "var(--danger)", fontSize: 13, marginBottom: 8 }}>{error}</div>}

      <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
        <button
          className="btn btn-primary"
          onClick={handleSubmit}
          disabled={loading}
        >
          {loading ? "保存中..." : isEditing ? "更新" : "添加"}
        </button>
        <button
          className="btn btn-secondary"
          onClick={onSaved}
        >
          取消
        </button>
      </div>
    </div>
  );
}
