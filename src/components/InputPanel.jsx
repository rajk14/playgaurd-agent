import React, { useState } from "react";
import { Send, Zap, MessageSquare } from "lucide-react";

const INPUT_TYPES = ["SMS", "Email", "WhatsApp", "Transaction Detail", "Other"];

const EXAMPLE_MESSAGE =
  'URGENT: Your GTBank account has been flagged for suspicious activity. To avoid account suspension, verify your BVN and OTP immediately at: http://gtb-verify-account.com/secure. Failure to act within 24 hours will result in permanent account block. Call 08031234567 for assistance.';

export default function InputPanel({ onAnalyze, isAnalyzing }) {
  const [message, setMessage] = useState("");
  const [inputType, setInputType] = useState("SMS");

  const handleSubmit = () => {
    if (message.trim() && !isAnalyzing) {
      onAnalyze(message, inputType);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && e.ctrlKey) {
      handleSubmit();
    }
  };

  return (
    <div
      className="rounded-xl p-5 flex flex-col gap-4"
      style={{
        background: "#16161f",
        border: "1px solid #2a2a3a",
      }}
    >
      {/* Panel title */}
      <div className="flex items-center gap-2">
        <MessageSquare size={16} style={{ color: "#3b82f6" }} />
        <span
          className="text-sm font-semibold uppercase tracking-widest"
          style={{
            fontFamily: "'IBM Plex Mono', monospace",
            color: "#94a3b8",
          }}
        >
          Input Message
        </span>
      </div>

      {/* Input type toggle */}
      <div className="flex flex-wrap gap-2">
        {INPUT_TYPES.map((type) => (
          <button
            key={type}
            id={`input-type-${type.replace(" ", "-")}`}
            onClick={() => setInputType(type)}
            className="px-3 py-1 rounded-md text-xs font-medium transition-all duration-150"
            style={{
              fontFamily: "'IBM Plex Mono', monospace",
              background: inputType === type ? "#3b82f6" : "#111118",
              color: inputType === type ? "#fff" : "#94a3b8",
              border: `1px solid ${inputType === type ? "#3b82f6" : "#2a2a3a"}`,
            }}
          >
            {type}
          </button>
        ))}
      </div>

      {/* Textarea */}
      <div className="relative">
        <textarea
          id="message-input"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Paste a suspicious payment message, transaction detail, or financial request here..."
          rows={8}
          className="w-full resize-none rounded-lg p-4 text-sm leading-relaxed transition-all duration-200 outline-none"
          style={{
            background: "#0a0a0f",
            border: "1px solid #2a2a3a",
            color: "#f1f5f9",
            fontFamily: "'Inter', sans-serif",
          }}
          onFocus={(e) => {
            e.target.style.borderColor = "#3b82f6";
            e.target.style.boxShadow = "0 0 0 2px rgba(59,130,246,0.15)";
          }}
          onBlur={(e) => {
            e.target.style.borderColor = "#2a2a3a";
            e.target.style.boxShadow = "none";
          }}
        />
        {/* Character counter */}
        <span
          className="absolute bottom-3 right-3 text-xs"
          style={{ color: "#475569", fontFamily: "'IBM Plex Mono', monospace" }}
        >
          {message.length}
        </span>
      </div>

      {/* Action buttons */}
      <div className="flex gap-3">
        <button
          id="analyze-btn"
          onClick={handleSubmit}
          disabled={isAnalyzing || !message.trim()}
          className="flex-1 flex items-center justify-center gap-2 py-3 rounded-lg font-semibold text-sm transition-all duration-200"
          style={{
            background: isAnalyzing || !message.trim() ? "#1e2435" : "#3b82f6",
            color: isAnalyzing || !message.trim() ? "#475569" : "#fff",
            border:
              isAnalyzing || !message.trim()
                ? "1px solid #2a2a3a"
                : "1px solid #3b82f6",
            cursor: isAnalyzing || !message.trim() ? "not-allowed" : "pointer",
            fontFamily: "'IBM Plex Mono', monospace",
            letterSpacing: "0.04em",
          }}
          onMouseEnter={(e) => {
            if (!isAnalyzing && message.trim()) {
              e.currentTarget.style.background = "#2563eb";
              e.currentTarget.style.boxShadow =
                "0 0 20px rgba(59,130,246,0.3)";
            }
          }}
          onMouseLeave={(e) => {
            if (!isAnalyzing && message.trim()) {
              e.currentTarget.style.background = "#3b82f6";
              e.currentTarget.style.boxShadow = "none";
            }
          }}
        >
          <Send size={15} />
          {isAnalyzing ? "Analyzing..." : "Analyze"}
        </button>

        <button
          id="try-example-btn"
          onClick={() => setMessage(EXAMPLE_MESSAGE)}
          disabled={isAnalyzing}
          className="flex items-center gap-2 px-4 py-3 rounded-lg text-sm transition-all duration-200"
          style={{
            background: "#111118",
            border: "1px solid #2a2a3a",
            color: "#94a3b8",
            fontFamily: "'IBM Plex Mono', monospace",
            cursor: isAnalyzing ? "not-allowed" : "pointer",
          }}
          onMouseEnter={(e) => {
            if (!isAnalyzing) {
              e.currentTarget.style.borderColor = "#f59e0b";
              e.currentTarget.style.color = "#f59e0b";
            }
          }}
          onMouseLeave={(e) => {
            if (!isAnalyzing) {
              e.currentTarget.style.borderColor = "#2a2a3a";
              e.currentTarget.style.color = "#94a3b8";
            }
          }}
        >
          <Zap size={14} />
          Try Example
        </button>
      </div>

      <p
        className="text-xs"
        style={{ color: "#475569", fontFamily: "'IBM Plex Mono', monospace" }}
      >
        Tip: Press Ctrl+Enter to analyze
      </p>
    </div>
  );
}
