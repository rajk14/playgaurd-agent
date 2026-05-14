import React, { useRef } from "react";
import { motion } from "framer-motion";
import {
  ShieldAlert,
  ShieldCheck,
  ShieldQuestion,
  Copy,
  Share2,
  AlertTriangle,
} from "lucide-react";

const VERDICT_CONFIG = {
  FRAUD: {
    color: "#ef4444",
    bg: "rgba(239,68,68,0.08)",
    border: "#ef4444",
    icon: ShieldAlert,
    label: "🔴 FRAUD DETECTED",
  },
  SUSPICIOUS: {
    color: "#f59e0b",
    bg: "rgba(245,158,11,0.08)",
    border: "#f59e0b",
    icon: ShieldQuestion,
    label: "🟡 SUSPICIOUS",
  },
  LEGITIMATE: {
    color: "#10b981",
    bg: "rgba(16,185,129,0.08)",
    border: "#10b981",
    icon: ShieldCheck,
    label: "🟢 LEGITIMATE",
  },
};

function ConfidenceBar({ confidence, color }) {
  return (
    <div>
      <div className="flex justify-between mb-1.5">
        <span
          className="text-xs font-medium"
          style={{
            fontFamily: "'IBM Plex Mono', monospace",
            color: "#94a3b8",
          }}
        >
          Confidence Score
        </span>
        <span
          className="text-sm font-bold"
          style={{ fontFamily: "'IBM Plex Mono', monospace", color }}
        >
          {confidence}%
        </span>
      </div>
      <div
        className="h-2 rounded-full overflow-hidden"
        style={{ background: "#111118" }}
      >
        <motion.div
          className="h-full rounded-full"
          style={{ background: `linear-gradient(90deg, ${color}aa, ${color})` }}
          initial={{ width: 0 }}
          animate={{ width: `${confidence}%` }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        />
      </div>
    </div>
  );
}

export default function ResultCard({ verdict, onCopy }) {
  const reportRef = useRef(null);

  if (!verdict) {
    return (
      <div
        className="rounded-xl p-6 flex flex-col items-center justify-center gap-3"
        style={{
          background: "#16161f",
          border: "1px solid #2a2a3a",
          minHeight: "200px",
        }}
      >
        <ShieldQuestion size={40} style={{ color: "#2a2a3a" }} />
        <p
          className="text-sm text-center"
          style={{
            color: "#475569",
            fontFamily: "'IBM Plex Mono', monospace",
          }}
        >
          Risk verdict will appear here after analysis
        </p>
      </div>
    );
  }

  const cfg = VERDICT_CONFIG[verdict.verdict] || VERDICT_CONFIG.SUSPICIOUS;
  const Icon = cfg.icon;

  const handleCopy = () => {
    const text = `PayGuard Agent Report
Verdict: ${verdict.verdict}
Confidence: ${verdict.confidence}%

Red Flags:
${verdict.red_flags?.map((f) => `• ${f}`).join("\n") || "None"}

Reasoning: ${verdict.reasoning}

Recommended Action: ${verdict.recommended_action}`;
    navigator.clipboard.writeText(text);
    if (onCopy) onCopy();
  };

  return (
    <motion.div
      ref={reportRef}
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="rounded-xl overflow-hidden"
      style={{
        background: "#16161f",
        border: `1px solid ${cfg.border}`,
        boxShadow: `0 0 30px ${cfg.color}22`,
      }}
    >
      {/* Verdict banner */}
      <div
        className="px-6 py-5 flex items-center gap-4"
        style={{ background: cfg.bg }}
      >
        <div
          className="p-2 rounded-lg"
          style={{ background: `${cfg.color}22` }}
        >
          <Icon size={28} style={{ color: cfg.color }} strokeWidth={1.8} />
        </div>
        <div className="flex-1">
          <p
            className="text-2xl font-extrabold leading-none"
            style={{
              fontFamily: "'IBM Plex Mono', monospace",
              color: cfg.color,
              letterSpacing: "0.08em",
            }}
          >
            {cfg.label}
          </p>
          <p className="text-xs mt-1" style={{ color: "#94a3b8", fontFamily: "'IBM Plex Mono', monospace" }}>
            Analysis complete · PayGuard Agent
          </p>
        </div>
        <button
          id="copy-report-btn"
          onClick={handleCopy}
          className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs transition-all duration-150"
          style={{
            background: "#111118",
            border: "1px solid #2a2a3a",
            color: "#94a3b8",
            fontFamily: "'IBM Plex Mono', monospace",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.borderColor = cfg.color;
            e.currentTarget.style.color = cfg.color;
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = "#2a2a3a";
            e.currentTarget.style.color = "#94a3b8";
          }}
        >
          <Copy size={12} />
          Copy Report
        </button>
      </div>

      {/* Body */}
      <div className="px-6 py-5 flex flex-col gap-5">
        {/* Confidence bar */}
        <ConfidenceBar confidence={verdict.confidence} color={cfg.color} />

        {/* Red flags / clean signals */}
        {verdict.red_flags && verdict.red_flags.length > 0 && (
          <div>
            <div className="flex items-center gap-2 mb-2">
              <AlertTriangle size={13} style={{ color: cfg.color }} />
              <span
                className="text-xs font-semibold uppercase tracking-widest"
                style={{
                  fontFamily: "'IBM Plex Mono', monospace",
                  color: "#94a3b8",
                }}
              >
                {verdict.verdict === "LEGITIMATE" ? "Why It's Safe" : "Red Flags Found"}
              </span>
            </div>
            <ul className="flex flex-col gap-1.5">
              {verdict.red_flags.map((flag, i) => (
                <li
                  key={i}
                  className="flex gap-2 text-sm"
                  style={{ color: "#f1f5f9" }}
                >
                  <span style={{ color: cfg.color, flexShrink: 0 }}>•</span>
                  <span>{flag}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Reasoning */}
        {verdict.reasoning && (
          <div
            className="rounded-lg p-4"
            style={{ background: "#111118", border: "1px solid #2a2a3a" }}
          >
            <p
              className="text-xs font-semibold uppercase tracking-widest mb-2"
              style={{
                fontFamily: "'IBM Plex Mono', monospace",
                color: "#94a3b8",
              }}
            >
              Agent Reasoning
            </p>
            <p className="text-sm leading-relaxed" style={{ color: "#cbd5e1" }}>
              {verdict.reasoning}
            </p>
          </div>
        )}

        {/* Recommended action */}
        {verdict.recommended_action && (
          <div
            className="rounded-lg p-4"
            style={{
              background: `${cfg.color}0d`,
              border: `1px solid ${cfg.color}44`,
            }}
          >
            <p
              className="text-xs font-semibold uppercase tracking-widest mb-1"
              style={{
                fontFamily: "'IBM Plex Mono', monospace",
                color: cfg.color,
              }}
            >
              Recommended Action
            </p>
            <p
              className="text-sm font-semibold leading-relaxed"
              style={{ color: "#f1f5f9" }}
            >
              {verdict.recommended_action}
            </p>
          </div>
        )}
      </div>
    </motion.div>
  );
}
