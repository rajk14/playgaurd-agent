import React from "react";
import { Shield, Settings } from "lucide-react";

export default function Header({ onSettingsClick }) {
  return (
    <header
      style={{
        background: "linear-gradient(90deg, #0a0a0f 0%, #111118 100%)",
        borderBottom: "1px solid #2a2a3a",
      }}
      className="flex items-center justify-between px-6 py-4 sticky top-0 z-50"
    >
      <div className="flex items-center gap-3">
        {/* Shield icon with animated glow */}
        <div className="relative flex items-center justify-center w-10 h-10">
          <div
            className="absolute inset-0 rounded-full blur-md opacity-60"
            style={{ background: "#3b82f6" }}
          />
          <Shield
            size={26}
            style={{ color: "#3b82f6", position: "relative", zIndex: 1 }}
            strokeWidth={2}
          />
        </div>
        <div>
          <h1
            className="text-xl font-bold leading-none tracking-wide"
            style={{
              fontFamily: "'IBM Plex Mono', monospace",
              color: "#f1f5f9",
              letterSpacing: "0.06em",
            }}
          >
            PayGuard <span style={{ color: "#3b82f6" }}>Agent</span>
          </h1>
          <p
            className="text-xs mt-0.5"
            style={{
              color: "#475569",
              fontFamily: "'IBM Plex Mono', monospace",
            }}
          >
            Autonomous Fraud Intelligence
          </p>
        </div>
      </div>

      <button
        id="settings-btn"
        onClick={onSettingsClick}
        aria-label="Open settings"
        className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-all duration-200"
        style={{
          background: "#16161f",
          border: "1px solid #2a2a3a",
          color: "#94a3b8",
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.borderColor = "#3b82f6";
          e.currentTarget.style.color = "#f1f5f9";
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.borderColor = "#2a2a3a";
          e.currentTarget.style.color = "#94a3b8";
        }}
      >
        <Settings size={15} />
        <span style={{ fontFamily: "'IBM Plex Mono', monospace" }}>
          Settings
        </span>
      </button>
    </header>
  );
}
