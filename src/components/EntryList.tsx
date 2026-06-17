import type { EntryInfo } from "../types";

interface Props {
  entries: EntryInfo[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}

function getDomain(url: string | null): string {
  if (!url) return "";
  try {
    return new URL(url).hostname;
  } catch {
    return url;
  }
}

function formatDate(ts: number): string {
  return new Date(ts * 1000).toLocaleDateString("zh-CN", {
    month: "short", day: "numeric",
  });
}

function getInitial(name: string): string {
  return name.charAt(0).toUpperCase();
}

export default function EntryList({ entries, selectedId, onSelect }: Props) {
  if (entries.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-icon">🔐</div>
        <p>还没有密码条目</p>
        <p className="sub">点击上方「+ 新增」添加你的第一条密码</p>
      </div>
    );
  }

  return (
    <div className="entry-list">
      {entries.map((entry) => (
        <div
          key={entry.id}
          className={`entry-card${selectedId === entry.id ? " selected" : ""}`}
          onClick={() => onSelect(entry.id)}
        >
          <div className="entry-avatar">{getInitial(entry.name)}</div>
          <div className="entry-info">
            <div className="entry-name">{entry.name}</div>
            <div className="entry-meta">
              {entry.username}
              {entry.url && ` · ${getDomain(entry.url)}`}
            </div>
            {entry.tags.length > 0 && (
              <div className="entry-tags">
                {entry.tags.map((tag) => (
                  <span key={tag} className="tag">{tag}</span>
                ))}
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
