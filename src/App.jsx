import React, { useState } from "react";
import Header from "./components/Header";
import InputPanel from "./components/InputPanel";
import AgentThinkingLog from "./components/AgentThinkingLog";
import ResultCard from "./components/ResultCard";
import HistorySidebar from "./components/HistorySidebar";
import SettingsModal from "./components/SettingsModal";
import { usePayGuardAgent } from "./hooks/usePayGuardAgent";

function App() {
  const [showSettings, setShowSettings] = useState(false);
  const [config, setConfig] = useState({
    provider: "gemini",
    apiKey: import.meta.env.VITE_GEMINI_API_KEY || "",
    baseUrl: "http://localhost:11434/v1",
    modelName: "llama3.1",
  });

  const {
    isAnalyzing,
    toolLog,
    verdict,
    error,
    history,
    analyze,
    loadHistory,
  } = usePayGuardAgent(config);

  return (
    <div className="min-h-screen flex flex-col bg-bg-primary text-text-primary">
      <Header onSettingsClick={() => setShowSettings(true)} />

      <main className="flex-1 flex flex-col gap-4 p-4 lg:p-6 container mx-auto">
        <div className="flex flex-col lg:flex-row gap-6">
          <div className="flex flex-col gap-6 w-full lg:w-1/2">
            <InputPanel onAnalyze={analyze} isAnalyzing={isAnalyzing} />
            <AgentThinkingLog toolLog={toolLog} isAnalyzing={isAnalyzing} />
          </div>

          <div className="flex flex-col gap-6 w-full lg:w-1/2">
            {error && (
              <div className="rounded-xl p-4 bg-accent-red/10 border border-accent-red/30 text-accent-red font-mono text-sm">
                ⚠ {error}
              </div>
            )}
            <ResultCard verdict={verdict} />
          </div>
        </div>

        <HistorySidebar history={history} onLoad={loadHistory} />
      </main>

      {showSettings && (
        <SettingsModal
          settings={config}
          onClose={() => setShowSettings(false)}
          onSave={(newConfig) => {
            setConfig(newConfig);
            setShowSettings(false);
          }}
        />
      )}
    </div>
  );
}

export default App;
