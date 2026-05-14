import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle, Loader, Bot, ChevronRight } from "lucide-react";

const TOOL_META = {
  perform_deep_analysis: {
    label: "Performing deep analysis",
    summaryFn: (r) => {
      if (!r) return null;
      const entities = r.entities;
      const parts = [];
      if (entities?.merchants?.length) parts.push(`Merchant: "${entities.merchants[0]}"`);
      if (entities?.amounts?.length) parts.push(`Amount: ${entities.amounts[0]}`);
      if (r.red_flags?.length) parts.push(`${r.red_flags.length} red flags`);
      return parts.join(" · ") || "Scanning signals...";
    },
  },
  generate_verdict: {
    label: "Generating risk verdict",
    summaryFn: (r) => {
      if (!r) return null;
      return `${r.verdict} · ${r.confidence}% confidence`;
    },
  },
};

const verdictColor = {
  FRAUD: "#ef4444",
  SUSPICIOUS: "#f59e0b",
  LEGITIMATE: "#10b981",
};

function ToolRow({ entry, index }) {
  const meta = TOOL_META[entry.name] || { label: entry.name, summaryFn: () => null };
  const summary = meta.summaryFn(entry.result);
  const isRunning = entry.status === "running";
  const isDone = entry.status === "complete";
  const isVerdict = entry.name === "generate_verdict";

  return (
    <motion.div
      initial={{ opacity: 0, x: -14 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3, delay: index * 0.12 }}
      className="flex items-start gap-3 py-2 px-3 rounded-lg"
      style={{
        borderLeft: `3px solid ${
          isRunning
            ? "#3b82f6"
            : isDone
            ? isVerdict
              ? verdictColor[entry.result?.verdict] || "#10b981"
              : "#10b981"
            : "#2a2a3a"
        }`,
        background: isRunning ? "rgba(59,130,246,0.06)" : "transparent",
        transition: "border-color 0.3s, background 0.3s",
      }}
    >
      {/* Status icon */}
      <div className="mt-0.5 flex-shrink-0">
        {isRunning ? (
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
          >
            <Loader size={14} style={{ color: "#3b82f6" }} />
          </motion.div>
        ) : isDone ? (
          <CheckCircle
            size={14}
            style={{
              color:
                isVerdict
                  ? verdictColor[entry.result?.verdict] || "#10b981"
                  : "#10b981",
            }}
          />
        ) : (
          <div
            className="w-3.5 h-3.5 rounded-full border"
            style={{ borderColor: "#2a2a3a" }}
          />
        )}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <span
          className="text-xs font-semibold"
          style={{
            fontFamily: "'IBM Plex Mono', monospace",
            color: isRunning ? "#f1f5f9" : isDone ? "#94a3b8" : "#475569",
          }}
        >
          {meta.label}
        </span>
        {summary && isDone && (
          <div className="flex items-center gap-1 mt-0.5">
            <ChevronRight size={10} style={{ color: "#475569" }} />
            <span
              className="text-xs"
              style={{
                color: isVerdict
                  ? verdictColor[entry.result?.verdict] || "#10b981"
                  : "#94a3b8",
                fontFamily: "'IBM Plex Mono', monospace",
              }}
            >
              {summary}
            </span>
          </div>
        )}
        {isRunning && (
          <div className="flex gap-1 mt-1">
            {[0, 1, 2].map((i) => (
              <motion.div
                key={i}
                className="w-1 h-1 rounded-full"
                style={{ background: "#3b82f6" }}
                animate={{ opacity: [0.3, 1, 0.3] }}
                transition={{ repeat: Infinity, duration: 0.9, delay: i * 0.2 }}
              />
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}

export default function AgentThinkingLog({ toolLog, isAnalyzing }) {
  const hasLog = toolLog && toolLog.length > 0;

  return (
    <div
      className="rounded-xl p-5 flex flex-col gap-3 flex-1"
      style={{
        background: "#16161f",
        border: "1px solid #2a2a3a",
        minHeight: "220px",
      }}
    >
      {/* Title row */}
      <div className="flex items-center gap-2 mb-1">
        <div className="relative">
          {isAnalyzing && (
            <motion.div
              className="absolute inset-0 rounded-full"
              style={{ background: "#3b82f6" }}
              animate={{ opacity: [0.4, 0.8, 0.4], scale: [1, 1.4, 1] }}
              transition={{ repeat: Infinity, duration: 1.5 }}
            />
          )}
          <Bot
            size={16}
            style={{ color: isAnalyzing ? "#3b82f6" : "#475569", position: "relative" }}
          />
        </div>
        <span
          className="text-sm font-semibold uppercase tracking-widest"
          style={{
            fontFamily: "'IBM Plex Mono', monospace",
            color: "#94a3b8",
          }}
        >
          Agent Thinking Log
        </span>
        {isAnalyzing && (
          <motion.span
            className="text-xs ml-auto"
            style={{ color: "#3b82f6", fontFamily: "'IBM Plex Mono', monospace" }}
            animate={{ opacity: [1, 0.4, 1] }}
            transition={{ repeat: Infinity, duration: 1.2 }}
          >
            LIVE
          </motion.span>
        )}
      </div>

      {/* Empty state */}
      {!hasLog && !isAnalyzing && (
        <div className="flex-1 flex flex-col items-center justify-center gap-2 py-6">
          <Bot size={36} style={{ color: "#2a2a3a" }} />
          <p
            className="text-xs text-center"
            style={{
              color: "#475569",
              fontFamily: "'IBM Plex Mono', monospace",
            }}
          >
            Agent tool calls will appear here
            <br />
            in real time when you analyze a message.
          </p>
        </div>
      )}

      {/* Activated but no tools yet */}
      {isAnalyzing && !hasLog && (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-xs"
          style={{
            color: "#3b82f6",
            fontFamily: "'IBM Plex Mono', monospace",
          }}
        >
          🤖 PayGuard Agent activated...
        </motion.p>
      )}

      {/* Tool rows */}
      <AnimatePresence>
        {hasLog && (
          <div className="flex flex-col gap-1">
            {toolLog.map((entry, i) => (
              <ToolRow key={entry.name} entry={entry} index={i} />
            ))}
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
