import { useState, useCallback } from "react";
import { runAgentLoop } from "../lib/agentLoop.js";

const TOOL_LABELS = {
  perform_deep_analysis: "Performing deep analysis",
  generate_verdict: "Generating risk verdict",
};

export function usePayGuardAgent(config) {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [toolLog, setToolLog] = useState([]); // [{name, status, result, label}]
  const [verdict, setVerdict] = useState(null);
  const [error, setError] = useState(null);
  const [history, setHistory] = useState([]); // last 5

  const analyze = useCallback(
    async (message, inputType) => {
      if (config.provider === "gemini" && !config.apiKey) {
        setError("Please set your Gemini API key in Settings first.");
        return;
      }
      if (!message.trim()) {
        setError("Please enter a message to analyze.");
        return;
      }

      setIsAnalyzing(true);
      setToolLog([]);
      setVerdict(null);
      setError(null);

      const fullMessage = inputType
        ? `[Input type: ${inputType}]\n\n${message}`
        : message;

      try {
        const result = await runAgentLoop(
          fullMessage,
          config,
          (toolName, status, toolResult) => {
            setToolLog((prev) => {
              const existing = prev.findIndex((t) => t.name === toolName);
              const entry = {
                name: toolName,
                label: TOOL_LABELS[toolName] || toolName,
                status,
                result: toolResult,
              };
              if (existing === -1) {
                return [...prev, entry];
              }
              const updated = [...prev];
              updated[existing] = entry;
              return updated;
            });
          }
        );

        setVerdict(result);

        // Add to history (last 5)
        setHistory((prev) => {
          const newEntry = {
            id: Date.now(),
            timestamp: new Date(),
            input: message,
            verdict: result,
          };
          return [newEntry, ...prev].slice(0, 5);
        });
      } catch (err) {
        setError(err.message || "An unexpected error occurred.");
      } finally {
        setIsAnalyzing(false);
      }
    },
    [config]
  );

  const loadHistory = useCallback((historyItem) => {
    setVerdict(historyItem.verdict);
    setToolLog([]);
    setError(null);
  }, []);

  const reset = useCallback(() => {
    setToolLog([]);
    setVerdict(null);
    setError(null);
    setIsAnalyzing(false);
  }, []);

  return {
    isAnalyzing,
    toolLog,
    verdict,
    error,
    history,
    analyze,
    loadHistory,
    reset,
  };
}
