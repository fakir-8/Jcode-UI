'use client';

import React from 'react';
import { DaemonStatus } from '@/lib/types';
import { Cpu, Zap, Activity, HardDrive, RefreshCw } from 'lucide-react';

interface HeaderProps {
  status: DaemonStatus;
  activeModel: string;
  onModelChange: (model: string) => void;
  onWakeEngine: () => void;
  isWaking: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  status,
  activeModel,
  onModelChange,
  onWakeEngine,
  isWaking,
}) => {
  const getBadgeColor = () => {
    switch (status.state) {
      case 'online':
        return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30';
      case 'demo':
        return 'bg-amber-500/10 text-amber-400 border-amber-500/30';
      case 'connecting':
        return 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30';
      default:
        return 'bg-rose-500/10 text-rose-400 border-rose-500/30';
    }
  };

  const getStatusDot = () => {
    switch (status.state) {
      case 'online':
        return 'bg-emerald-400 animate-pulse';
      case 'demo':
        return 'bg-amber-400';
      case 'connecting':
        return 'bg-cyan-400 animate-ping';
      default:
        return 'bg-rose-500';
    }
  };

  return (
    <header className="glass-header h-14 px-4 flex items-center justify-between z-30 shrink-0 select-none">
      <div className="flex items-center space-x-3">
        <div className="flex items-center space-x-2">
          <div className="bg-gradient-to-tr from-cyan-500 to-blue-600 p-1.5 rounded-lg shadow-lg shadow-cyan-500/20">
            <Zap className="w-5 h-5 text-slate-950 stroke-[2.5]" />
          </div>
          <span className="font-extrabold text-lg tracking-tight bg-gradient-to-r from-slate-100 via-cyan-200 to-slate-300 bg-clip-text text-transparent">
            jcode
          </span>
          <span className="text-xs font-mono px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700">
            {status.version}
          </span>
        </div>

        <div className="h-4 w-[1px] bg-slate-800 mx-1" />

        {/* Daemon Online / Offline Status Badge */}
        <div className={`flex items-center space-x-2 px-2.5 py-1 rounded-full text-xs font-mono border ${getBadgeColor()}`}>
          <span className={`w-2 h-2 rounded-full ${getStatusDot()}`} />
          <span className="capitalize font-semibold">{status.state === 'demo' ? '● Demo Mode' : status.state}</span>
          <span className="text-slate-500 text-[10px]">(:{status.port})</span>
        </div>
      </div>

      <div className="flex items-center space-x-4 text-xs font-mono">
        {/* Memory Footprint Tracker */}
        <div className="hidden md:flex items-center space-x-2 bg-slate-900/80 px-3 py-1.5 rounded-lg border border-slate-800 text-slate-300">
          <HardDrive className="w-3.5 h-3.5 text-cyan-400" />
          <span className="text-slate-400">RAM:</span>
          <span className="font-bold text-cyan-300">{status.memoryUsageMb.toFixed(1)} MB</span>
        </div>

        {/* Uptime Indicator */}
        <div className="hidden lg:flex items-center space-x-2 bg-slate-900/80 px-3 py-1.5 rounded-lg border border-slate-800 text-slate-300">
          <Activity className="w-3.5 h-3.5 text-emerald-400" />
          <span className="text-slate-400">Uptime:</span>
          <span className="font-bold text-slate-200">{status.uptimeSeconds}s</span>
        </div>

        {/* Model Switcher Dropdown */}
        <div className="flex items-center space-x-2 bg-slate-900/80 px-2.5 py-1 rounded-lg border border-slate-800">
          <Cpu className="w-3.5 h-3.5 text-indigo-400" />
          <select
            value={activeModel}
            onChange={(e) => onModelChange(e.target.value)}
            className="bg-transparent text-slate-200 text-xs font-mono focus:outline-none cursor-pointer pr-1"
          >
            <option value="deepseek-coder-v2" className="bg-slate-900 text-slate-200">
              DeepSeek Coder v2
            </option>
            <option value="claude-3-5-sonnet" className="bg-slate-900 text-slate-200">
              Claude 3.5 Sonnet
            </option>
            <option value="gemini-1-5-pro" className="bg-slate-900 text-slate-200">
              Gemini 1.5 Pro
            </option>
            <option value="ollama-llama3" className="bg-slate-900 text-slate-200">
              Ollama (Llama 3 Local)
            </option>
          </select>
        </div>

        {/* One-Click "Wake Engine" Button */}
        <button
          onClick={onWakeEngine}
          disabled={isWaking || status.state === 'online'}
          className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold font-mono transition-all duration-200 shadow-sm ${
            status.state === 'online'
              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 cursor-default'
              : 'bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white shadow-cyan-500/20 active:scale-95'
          }`}
        >
          {isWaking ? (
            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <Zap className="w-3.5 h-3.5 fill-current" />
          )}
          <span>{status.state === 'online' ? 'Engine Active' : '⚡ Wake Engine'}</span>
        </button>
      </div>
    </header>
  );
};
export default Header;
