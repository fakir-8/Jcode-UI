'use client';

import React, { useState, useEffect } from 'react';
import { LLMConfig } from '@/lib/types';
import { X, Key, Cpu, Save, CheckCircle2, Server } from 'lucide-react';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  config: LLMConfig;
  onSave: (config: LLMConfig) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  config: initialConfig,
  onSave,
}) => {
  const [config, setConfig] = useState<LLMConfig>(initialConfig);
  const [savedSuccess, setSavedSuccess] = useState(false);

  useEffect(() => {
    setConfig(initialConfig);
  }, [initialConfig]);

  if (!isOpen) return null;

  const handleSave = () => {
    onSave(config);
    setSavedSuccess(true);
    setTimeout(() => {
      setSavedSuccess(false);
      onClose();
    }, 1000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4">
      <div className="glass-modal w-full max-w-xl rounded-2xl shadow-2xl overflow-hidden flex flex-col font-mono text-xs border border-slate-700">
        {/* Modal Header */}
        <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/80">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 bg-cyan-500/10 rounded-lg border border-cyan-500/30">
              <Cpu className="w-5 h-5 text-cyan-400" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-slate-100">LLM Keys & Endpoints</h3>
              <p className="text-[11px] text-slate-400">Configure default providers and local Ollama server</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Content Form */}
        <div className="p-6 space-y-4 max-h-[60vh] overflow-y-auto">
          {/* Active Provider Selection */}
          <div className="space-y-1">
            <label className="text-slate-300 font-semibold flex items-center space-x-1.5">
              <Cpu className="w-4 h-4 text-cyan-400" />
              <span>Default Active Provider</span>
            </label>
            <select
              value={config.activeProvider}
              onChange={(e) =>
                setConfig({ ...config, activeProvider: e.target.value as any })
              }
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-cyan-500/50"
            >
              <option value="deepseek">DeepSeek (Coder v2 / V3)</option>
              <option value="claude">Anthropic Claude (3.5 Sonnet / Opus)</option>
              <option value="gemini">Google Gemini (1.5 Pro / Flash)</option>
              <option value="ollama">Ollama (Local LLM Server)</option>
            </select>
          </div>

          <div className="h-[1px] bg-slate-800 my-2" />

          {/* DeepSeek Key */}
          <div className="space-y-1">
            <label className="text-slate-400 font-medium flex items-center justify-between">
              <span>DeepSeek API Key</span>
              <span className="text-[10px] text-cyan-400">api.deepseek.com</span>
            </label>
            <div className="relative">
              <Key className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-3" />
              <input
                type="password"
                value={config.deepseekApiKey || ''}
                onChange={(e) =>
                  setConfig({ ...config, deepseekApiKey: e.target.value })
                }
                placeholder="sk-deepseek-..."
                className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-9 pr-3 py-2 text-slate-200 focus:outline-none focus:border-cyan-500/50"
              />
            </div>
          </div>

          {/* Claude Key */}
          <div className="space-y-1">
            <label className="text-slate-400 font-medium flex items-center justify-between">
              <span>Anthropic Claude API Key</span>
              <span className="text-[10px] text-amber-400">api.anthropic.com</span>
            </label>
            <div className="relative">
              <Key className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-3" />
              <input
                type="password"
                value={config.claudeApiKey || ''}
                onChange={(e) =>
                  setConfig({ ...config, claudeApiKey: e.target.value })
                }
                placeholder="sk-ant-..."
                className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-9 pr-3 py-2 text-slate-200 focus:outline-none focus:border-cyan-500/50"
              />
            </div>
          </div>

          {/* Gemini Key */}
          <div className="space-y-1">
            <label className="text-slate-400 font-medium flex items-center justify-between">
              <span>Google Gemini API Key</span>
              <span className="text-[10px] text-blue-400">generativelanguage.googleapis.com</span>
            </label>
            <div className="relative">
              <Key className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-3" />
              <input
                type="password"
                value={config.geminiApiKey || ''}
                onChange={(e) =>
                  setConfig({ ...config, geminiApiKey: e.target.value })
                }
                placeholder="AIzaSy..."
                className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-9 pr-3 py-2 text-slate-200 focus:outline-none focus:border-cyan-500/50"
              />
            </div>
          </div>

          {/* Ollama Endpoint */}
          <div className="space-y-1">
            <label className="text-slate-400 font-medium flex items-center justify-between">
              <span>Ollama Local Endpoint</span>
              <span className="text-[10px] text-emerald-400">Localhost</span>
            </label>
            <div className="relative">
              <Server className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-3" />
              <input
                type="text"
                value={config.ollamaEndpoint || 'http://localhost:11434'}
                onChange={(e) =>
                  setConfig({ ...config, ollamaEndpoint: e.target.value })
                }
                placeholder="http://localhost:11434"
                className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-9 pr-3 py-2 text-slate-200 focus:outline-none focus:border-cyan-500/50"
              />
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-5 py-3 border-t border-slate-800 flex items-center justify-between bg-slate-900/80">
          <span className="text-[10px] text-slate-500">
            Saved to <code className="text-cyan-400">.jcode/settings.json</code>
          </span>
          <div className="flex items-center space-x-2">
            <button
              onClick={onClose}
              className="px-3 py-1.5 rounded-lg border border-slate-800 hover:bg-slate-800 text-slate-300 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="flex items-center space-x-1.5 px-4 py-1.5 rounded-lg bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold transition-all shadow-md shadow-cyan-500/20"
            >
              {savedSuccess ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-300" />
                  <span>Saved!</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>Save Settings</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
export default SettingsModal;
