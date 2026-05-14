import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { X, Key, Lock, Shield, Server, Globe, RefreshCw, ChevronDown, Zap } from "lucide-react";

export default function SettingsModal({ onClose, onSave, settings }) {
  const [provider, setProvider] = useState(settings.provider || "gemini");
  const [apiKey, setApiKey] = useState(settings.apiKey || "");
  const [baseUrl, setBaseUrl] = useState(settings.baseUrl || "http://localhost:11434/v1");
  const [modelName, setModelName] = useState(settings.modelName || "llama3.1");
  const [saved, setSaved] = useState(false);
  
  const [availableModels, setAvailableModels] = useState([]);
  const [isFetching, setIsFetching] = useState(false);
  const [fetchError, setFetchError] = useState("");

  const handleSave = () => {
    onSave({ provider, apiKey, baseUrl, modelName });
    setSaved(true);
    setTimeout(() => {
      setSaved(false);
      onClose();
    }, 800);
  };

  const fetchModels = async () => {
    setIsFetching(true);
    setFetchError("");
    try {
      if (provider === "openai") {
        const origin = baseUrl.replace(/\/v1\/?$/, "");
        const response = await fetch(`${origin}/api/tags`);
        if (!response.ok) throw new Error("Could not reach Ollama");
        const data = await response.json();
        setAvailableModels(data.models?.map(m => m.name) || []);
      } else if (provider === "openrouter") {
        const response = await fetch("https://openrouter.ai/api/v1/models");
        if (!response.ok) throw new Error("Could not reach OpenRouter");
        const data = await response.json();
        // Filter for FREE models
        const freeModels = data.data
          .filter(m => m.pricing.prompt === "0" && m.pricing.completion === "0")
          .map(m => m.id);
        setAvailableModels(freeModels);
      }
    } catch (err) {
      setFetchError(provider === "openai" ? "Check if Ollama is running (OLLAMA_ORIGINS=\"*\")" : "Failed to fetch OpenRouter models");
    } finally {
      setIsFetching(false);
    }
  };

  const handleProviderChange = (newProvider) => {
    setProvider(newProvider);
    setAvailableModels([]);
    if (newProvider === "openrouter") {
      setBaseUrl("https://openrouter.ai/api/v1");
      setModelName("google/gemini-2.0-flash-exp:free");
    } else if (newProvider === "openai") {
      setBaseUrl("http://localhost:11434/v1");
      setModelName("llama3.1");
    } else {
      setModelName("gemini-flash-latest");
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{ background: "rgba(0,0,0,0.8)", backdropFilter: "blur(8px)" }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="rounded-2xl p-6 w-full max-w-lg mx-4 overflow-hidden"
        style={{
          background: "#16161f",
          border: "1px solid #2a2a3a",
          boxShadow: "0 0 60px rgba(59,130,246,0.15)",
        }}
      >
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <Shield size={20} style={{ color: "#3b82f6" }} />
            <span className="text-lg font-bold font-mono text-text-primary">Configuration</span>
          </div>
          <button onClick={onClose} className="text-text-muted hover:text-text-primary transition-colors"><X size={20} /></button>
        </div>

        {/* Provider Toggle */}
        <div className="flex gap-2 p-1 rounded-xl bg-bg-primary border border-border mb-6 overflow-x-auto">
          <button onClick={() => handleProviderChange("gemini")} className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-mono transition-all whitespace-nowrap ${provider === "gemini" ? "bg-accent-blue text-white" : "text-text-muted"}`}>
            <Globe size={12} /> Gemini
          </button>
          <button onClick={() => handleProviderChange("openrouter")} className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-mono transition-all whitespace-nowrap ${provider === "openrouter" ? "bg-accent-blue text-white" : "text-text-muted"}`}>
            <Zap size={12} /> OpenRouter
          </button>
          <button onClick={() => handleProviderChange("openai")} className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-mono transition-all whitespace-nowrap ${provider === "openai" ? "bg-accent-blue text-white" : "text-text-muted"}`}>
            <Server size={12} /> Ollama
          </button>
        </div>

        <div className="space-y-4 mb-6">
          {provider === "gemini" && (
            <div>
              <label className="block text-[10px] uppercase tracking-widest text-text-muted font-bold mb-1.5 font-mono">Model</label>
              <select value={modelName} onChange={(e) => setModelName(e.target.value)} className="w-full px-4 py-2.5 rounded-lg text-sm bg-bg-primary border border-border text-text-primary font-mono outline-none">
                <option value="gemini-flash-latest">Gemini Flash (Latest)</option>
                <option value="gemini-3.1-flash-lite">Gemini 3.1 Flash Lite</option>
                <option value="gemini-pro-latest">Gemini Pro</option>
              </select>
            </div>
          )}

          {(provider === "openrouter" || provider === "openai") && (
            <div className="space-y-4">
              <div>
                <label className="block text-[10px] uppercase tracking-widest text-text-muted font-bold mb-1.5 font-mono">Base URL</label>
                <input value={baseUrl} onChange={(e) => setBaseUrl(e.target.value)} className="w-full px-4 py-2.5 rounded-lg text-sm bg-bg-primary border border-border text-text-primary font-mono outline-none" />
              </div>
              <div>
                <div className="flex justify-between items-end mb-1.5">
                  <label className="block text-[10px] uppercase tracking-widest text-text-muted font-bold font-mono">Model Name</label>
                  <button onClick={fetchModels} disabled={isFetching} className="text-[10px] text-accent-blue flex items-center gap-1 hover:underline">
                    <RefreshCw size={10} className={isFetching ? "animate-spin" : ""} /> {provider === "openrouter" ? "Fetch Free Models" : "Fetch Ollama Models"}
                  </button>
                </div>
                <div className="relative">
                  {availableModels.length > 0 ? (
                    <select value={modelName} onChange={(e) => setModelName(e.target.value)} className="w-full px-4 py-2.5 rounded-lg text-sm bg-bg-primary border border-border text-text-primary font-mono outline-none appearance-none">
                      {availableModels.map(m => <option key={m} value={m}>{m}</option>)}
                      <option value="custom">-- Manual --</option>
                    </select>
                  ) : (
                    <input value={modelName} onChange={(e) => setModelName(e.target.value)} placeholder={provider === "openrouter" ? "google/gemini-2.0-flash-exp:free" : "llama3.1"} className="w-full px-4 py-2.5 rounded-lg text-sm bg-bg-primary border border-border text-text-primary font-mono outline-none" />
                  )}
                  {availableModels.length > 0 && <ChevronDown size={14} className="absolute right-3 top-3 text-text-muted pointer-events-none" />}
                </div>
                {fetchError && <p className="text-[10px] text-accent-red mt-1.5 font-mono">{fetchError}</p>}
              </div>
            </div>
          )}

          <div>
            <label className="block text-[10px] uppercase tracking-widest text-text-muted font-bold mb-1.5 font-mono"><Key size={10} className="inline mr-1" /> API Key</label>
            <input type="password" value={apiKey} onChange={(e) => setApiKey(e.target.value)} placeholder="Enter key..." className="w-full px-4 py-2.5 rounded-lg text-sm bg-bg-primary border border-border text-text-primary font-mono outline-none" />
          </div>
        </div>

        <button onClick={handleSave} className={`w-full py-3 rounded-xl font-bold font-mono transition-all ${saved ? "bg-accent-green" : "bg-accent-blue"}`}>
          {saved ? "✓ SAVED" : "SAVE SETTINGS"}
        </button>
      </motion.div>
    </div>
  );
}
