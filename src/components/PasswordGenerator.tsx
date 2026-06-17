import { useState } from "react";
import * as api from "../api";
import type { PasswordConfig } from "../types";

export default function PasswordGenerator() {
  const [config, setConfig] = useState<PasswordConfig>({
    length: 20,
    include_uppercase: true,
    include_lowercase: true,
    include_digits: true,
    include_symbols: true,
    exclude_confusable: false,
  });
  const [password, setPassword] = useState("");
  const [copied, setCopied] = useState(false);
  const [mode, setMode] = useState<"random" | "phrase">("random");
  const [phraseWords, setPhraseWords] = useState(4);
  const [phraseSeparator, setPhraseSeparator] = useState("-");
  const [phraseCapitalize, setPhraseCapitalize] = useState(true);

  const handleGenerate = async () => {
    try {
      if (mode === "random") {
        const pw = await api.generatePassword(config);
        setPassword(pw);
      } else {
        const pw = await api.generatePassphrase(phraseWords, phraseSeparator, phraseCapitalize);
        setPassword(pw);
      }
    } catch {
      // fallback
      const pw = Math.random().toString(36).slice(2, 2 + config.length as number);
      setPassword(pw);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(password);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  return (
    <div className="generator-panel">
      <h2>🎲 密码生成器</h2>

      {password && (
        <>
          <div className="generator-result">{password}</div>
          <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
            <button className="btn btn-primary btn-sm" onClick={handleCopy}>
              {copied ? "✓ 已复制" : "📋 复制"}
            </button>
            <button className="btn btn-secondary btn-sm" onClick={handleGenerate}>
              🔄 重新生成
            </button>
          </div>
        </>
      )}

      {/* Mode switch */}
      <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
        <button
          className={`btn btn-sm ${mode === "random" ? "btn-primary" : "btn-ghost"}`}
          onClick={() => setMode("random")}
        >
          随机密码
        </button>
        <button
          className={`btn btn-sm ${mode === "phrase" ? "btn-primary" : "btn-ghost"}`}
          onClick={() => setMode("phrase")}
        >
          口令短语
        </button>
      </div>

      {mode === "random" ? (
        <div className="generator-options">
          <div className="generator-row">
            <label>密码长度: {config.length}</label>
            <input
              type="range"
              min={4}
              max={64}
              value={config.length}
              onChange={(e) => setConfig({ ...config, length: parseInt(e.target.value) })}
              style={{ width: 140 }}
            />
          </div>

          <div className="checkbox-row">
            <input
              type="checkbox"
              id="uppercase"
              checked={config.include_uppercase}
              onChange={(e) => setConfig({ ...config, include_uppercase: e.target.checked })}
            />
            <label htmlFor="uppercase">包含大写字母 (A-Z)</label>
          </div>

          <div className="checkbox-row">
            <input
              type="checkbox"
              id="lowercase"
              checked={config.include_lowercase}
              onChange={(e) => setConfig({ ...config, include_lowercase: e.target.checked })}
            />
            <label htmlFor="lowercase">包含小写字母 (a-z)</label>
          </div>

          <div className="checkbox-row">
            <input
              type="checkbox"
              id="digits"
              checked={config.include_digits}
              onChange={(e) => setConfig({ ...config, include_digits: e.target.checked })}
            />
            <label htmlFor="digits">包含数字 (0-9)</label>
          </div>

          <div className="checkbox-row">
            <input
              type="checkbox"
              id="symbols"
              checked={config.include_symbols}
              onChange={(e) => setConfig({ ...config, include_symbols: e.target.checked })}
            />
            <label htmlFor="symbols">包含符号 (!@#$%...)</label>
          </div>

          <div className="checkbox-row">
            <input
              type="checkbox"
              id="confusable"
              checked={config.exclude_confusable}
              onChange={(e) => setConfig({ ...config, exclude_confusable: e.target.checked })}
            />
            <label htmlFor="confusable">排除易混淆字符 (0OIl1)</label>
          </div>
        </div>
      ) : (
        <div className="generator-options">
          <div className="generator-row">
            <label>单词数量: {phraseWords}</label>
            <input
              type="range"
              min={2}
              max={10}
              value={phraseWords}
              onChange={(e) => setPhraseWords(parseInt(e.target.value))}
              style={{ width: 140 }}
            />
          </div>

          <div className="form-group">
            <label>分隔符</label>
            <input
              className="form-input"
              style={{ width: 80 }}
              value={phraseSeparator}
              onChange={(e) => setPhraseSeparator(e.target.value)}
            />
          </div>

          <div className="checkbox-row">
            <input
              type="checkbox"
              id="capitalize"
              checked={phraseCapitalize}
              onChange={(e) => setPhraseCapitalize(e.target.checked)}
            />
            <label htmlFor="capitalize">首字母大写</label>
          </div>
        </div>
      )}

      <button
        className="btn btn-primary"
        style={{ marginTop: 16 }}
        onClick={handleGenerate}
      >
        🎲 生成{password ? "新" : ""}密码
      </button>

      {!password && (
        <p style={{ marginTop: 12, fontSize: 12, color: "var(--text-muted)" }}>
          配置好选项后点击按钮生成密码
        </p>
      )}
    </div>
  );
}
