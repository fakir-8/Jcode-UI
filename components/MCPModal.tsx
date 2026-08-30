'use client';

import React, { useState, useEffect } from 'react';
import { MCPConfig } from '@/lib/types';
import {
  X,
  Database,
  Globe,
  Save,
  CheckCircle2,
  Shield,
  Monitor,
} from 'lucide-react';

interface MCPModalProps {
  isOpen: boolean;
  onClose: () => void;
  config: MCPConfig;
  onSave: (config: MCPConfig) => void;
}

export const MCPModal: React.FC<MCPModalProps> = ({
  isOpen,
  onClose,
  config: initialConfig,
  onSave,
}) => {
  const [config, setConfig] = useState<MCPConfig>(initialConfig);
  const [activeTab, setActiveTab] = useState<'supabase' | 'playwright'>('supabase');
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
      <div className="glass-modal w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden flex flex-col font-mono text-xs border border-slate-700">
        {/* Modal Header */}
        <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/80">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 bg-purple-500/10 rounded-lg border border-purple-500/30">
              <Database className="w-5 h-5 text-purple-400" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-slate-100">MCP Tool Server Configs</h3>
              <p className="text-[11px] text-slate-400">Configure Supabase MCP & Playwright integrations</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="flex border-b border-slate-800 bg-slate-950/50 px-5 pt-2">
          <button
            onClick={() => setActiveTab('supabase')}
            className={`flex items-center space-x-2 px-4 py-2.5 border-b-2 font-semibold transition-colors ${
              activeTab === 'supabase'
                ? 'border-purple-500 text-purple-300 bg-purple-500/10 rounded-t-lg'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Database className="w-4 h-4 text-purple-400" />
            <span>Supabase MCP</span>
          </button>
          <button
            onClick={() => setActiveTab('playwright')}
            className={`flex items-center space-x-2 px-4 py-2.5 border-b-2 font-semibold transition-colors ${
              activeTab === 'playwright'
                ? 'border-emerald-500 text-emerald-300 bg-emerald-500/10 rounded-t-lg'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Globe className="w-4 h-4 text-emerald-400" />
            <span>Playwright Browser MCP</span>
          </button>
        </div>

        {/* Tab Content */}
        <div className="p-6 space-y-4 max-h-[60vh] overflow-y-auto">
          {activeTab === 'supabase' ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-900/60 border border-slate-800">
                <div className="flex items-center space-x-2">
                  <Shield className="w-4 h-4 text-purple-400" />
                  <span className="font-semibold text-slate-200">Enable Supabase MCP</span>
                </div>
                <input
                  type="checkbox"
                  checked={config.supabase.enabled}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      supabase: { ...config.supabase, enabled: e.target.checked },
                    })
                  }
                  className="w-4 h-4 accent-purple-500 cursor-pointer"
                />
              </div>

              <div className="space-y-1">
                <label className="text-slate-400 font-medium">Supabase Project URL</label>
                <input
                  type="text"
                  value={config.supabase.url}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      supabase: { ...config.supabase, url: e.target.value },
                    })
                  }
                  placeholder="https://your-project.supabase.co"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-purple-500/50"
                />
              </div>

              <div className="space-y-1">
                <label className="text-slate-400 font-medium">Anon Public Key</label>
                <input
                  type="password"
                  value={config.supabase.anonKey}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      supabase: { ...config.supabase, anonKey: e.target.value },
                    })
                  }
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-purple-500/50"
                />
              </div>

              <div className="space-y-1">
                <label className="text-slate-400 font-medium">Service Role Key</label>
                <input
                  type="password"
                  value={config.supabase.serviceRoleKey}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      supabase: { ...config.supabase, serviceRoleKey: e.target.value },
                    })
                  }
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-purple-500/50"
                />
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-900/60 border border-slate-800">
                <div className="flex items-center space-x-2">
                  <Monitor className="w-4 h-4 text-emerald-400" />
                  <span className="font-semibold text-slate-200">Enable Playwright MCP</span>
                </div>
                <input
                  type="checkbox"
                  checked={config.playwright.enabled}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      playwright: { ...config.playwright, enabled: e.target.checked },
                    })
                  }
                  className="w-4 h-4 accent-emerald-500 cursor-pointer"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-slate-400 font-medium">Browser Engine</label>
                  <select
                    value={config.playwright.browser}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        playwright: {
                          ...config.playwright,
                          browser: e.target.value as any,
                        },
                      })
                    }
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-emerald-500/50"
                  >
                    <option value="chromium">Chromium</option>
                    <option value="firefox">Firefox</option>
                    <option value="webkit">WebKit (Safari)</option>
                  </select>
                </div>

                <div className="flex items-center justify-between p-3 rounded-xl bg-slate-900/60 border border-slate-800 self-end">
                  <span className="font-semibold text-slate-200">Headless Mode</span>
                  <input
                    type="checkbox"
                    checked={config.playwright.headless}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        playwright: { ...config.playwright, headless: e.target.checked },
                      })
                    }
                    className="w-4 h-4 accent-emerald-500 cursor-pointer"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-slate-400 font-medium">Viewport Width (px)</label>
                  <input
                    type="number"
                    value={config.playwright.viewportWidth}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        playwright: {
                          ...config.playwright,
                          viewportWidth: parseInt(e.target.value) || 1280,
                        },
                      })
                    }
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-emerald-500/50"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-slate-400 font-medium">Viewport Height (px)</label>
                  <input
                    type="number"
                    value={config.playwright.viewportHeight}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        playwright: {
                          ...config.playwright,
                          viewportHeight: parseInt(e.target.value) || 720,
                        },
                      })
                    }
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-emerald-500/50"
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-5 py-3 border-t border-slate-800 flex items-center justify-between bg-slate-900/80">
          <span className="text-[10px] text-slate-500">
            Writes configuration to <code className="text-purple-400">.jcode/mcp.json</code>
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
              className="flex items-center space-x-1.5 px-4 py-1.5 rounded-lg bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold transition-all shadow-md"
            >
              {savedSuccess ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-300" />
                  <span>Saved!</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>Save Config</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
export default MCPModal;
