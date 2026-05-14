import React from "react";
import { Clock, ShieldAlert, ShieldCheck, ShieldQuestion } from "lucide-react";

const VERDICT_ICONS = {
  FRAUD: { Icon: ShieldAlert, color: "#ef4444" },
  SUSPICIOUS: { Icon: ShieldQuestion, color: "#f59e0b" },
  LEGITIMATE: { Icon: ShieldCheck, color: "#10b981" },
};

function formatTime(date) {
  return date.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

export default function HistorySidebar({ history, onLoad }) {
  if (!history || history.length === 0) return null;

  return (
    <div
      className="rounded-xl p-4"
      style={{
        background: "#16161f",
        border: "1px solid #2a2a3a",
      }}
    >
      <div className="flex items-center gap-2 mb-3">
        <Clock size={14} style={{ color: "#475569" }} />
        <span
          className="text-xs font-semibold uppercase tracking-widest"
          style={{
            fontFamily: "'IBM Plex Mono', monospace",
            color: "#475569",
          }}
        >
          Recent Analyses
        </span>
      </div>

      <div className="flex flex-wrap gap-2">
        {history.map((item) => {
          const cfg = VERDICT_ICONS[item.verdict?.verdict] || VERDICT_ICONS.SUSPICIOUS;
          const Icon = cfg.Icon;
          return (
            <button
              key={item.id}
              id={`history-item-${item.id}`}
              onClick={() => onLoad(item)}
              className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs transition-all duration-150 max-w-xs text-left"
              style={{
                background: "#111118",
                border: `1px solid #2a2a3a`,
                color: "#94a3b8",
                fontFamily: "'IBM Plex Mono', monospace",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = cfg.color;
                e.currentTarget.style.color = "#f1f5f9";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = "#2a2a3a";
                e.currentTarget.style.color = "#94a3b8";
              }}
            >
              <Icon size={12} style={{ color: cfg.color, flexShrink: 0 }} />
              <span className="truncate max-w-[140px]">{item.input.slice(0, 40)}…</span>
              <span style={{ color: "#475569", flexShrink: 0 }}>
                {formatTime(item.timestamp)}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
