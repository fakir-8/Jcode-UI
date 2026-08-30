'use client';

import React, { useState } from 'react';
import { Session } from '@/lib/types';
import {
  MessageSquare,
  Plus,
  FolderTree,
  Settings,
  Database,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Terminal,
  Layers,
} from 'lucide-react';

interface SidebarProps {
  sessions: Session[];
  activeSessionId: string | null;
  onSelectSession: (id: string) => void;
  onCreateSession: () => void;
  onClearSessions: () => void;
  activeTab: 'explorer' | 'telemetry' | 'diff';
  setActiveTab: (tab: 'explorer' | 'telemetry' | 'diff') => void;
  onOpenMCPModal: () => void;
  onOpenSettingsModal: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  sessions,
  activeSessionId,
  onSelectSession,
  onCreateSession,
  onClearSessions,
  activeTab,
  setActiveTab,
  onOpenMCPModal,
  onOpenSettingsModal,
}) => {
  const [collapsed, setCollapsed] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const filteredSessions = sessions.filter((s) =>
    s.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <aside
      className={`glass-panel border-r transition-all duration-300 flex flex-col h-full z-20 shrink-0 ${
        collapsed ? 'w-16' : 'w-64'
      }`}
    >
      {/* Sidebar Header & Collapse Toggle */}
      <div className="h-12 px-3 flex items-center justify-between border-b border-slate-800">
        {!collapsed && (
          <div className="flex items-center space-x-2 text-xs font-semibold text-slate-300 uppercase tracking-wider">
            <Layers className="w-4 h-4 text-cyan-400" />
            <span>Workspace & Sessions</span>
          </div>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-slate-200 transition-colors ml-auto"
          title={collapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>

      {/* Primary Navigation Tabs */}
      <div className="p-2 border-b border-slate-800 flex flex-col space-y-1">
        <button
          onClick={() => setActiveTab('explorer')}
          className={`flex items-center space-x-2.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors w-full ${
            activeTab === 'explorer'
              ? 'bg-cyan-500/10 text-cyan-300 border border-cyan-500/30'
              : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
          }`}
          title="File Tree Explorer"
        >
          <FolderTree className="w-4 h-4 text-cyan-400 shrink-0" />
          {!collapsed && <span>File Explorer</span>}
        </button>

        <button
          onClick={() => setActiveTab('telemetry')}
          className={`flex items-center space-x-2.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors w-full ${
            activeTab === 'telemetry'
              ? 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/30'
              : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
          }`}
          title="Swarm Telemetry Stream"
        >
          <Terminal className="w-4 h-4 text-emerald-400 shrink-0" />
          {!collapsed && <span>Live Telemetry</span>}
        </button>
      </div>

      {/* Session Controls */}
      <div className="p-3 flex items-center justify-between">
        {!collapsed && (
          <span className="text-[11px] font-mono text-slate-400 uppercase tracking-wider">
            Sessions ({sessions.length})
          </span>
        )}
        <div className="flex items-center space-x-1 ml-auto">
          <button
            onClick={onCreateSession}
            className="p-1.5 rounded-lg bg-cyan-600/20 text-cyan-400 border border-cyan-500/30 hover:bg-cyan-600/30 transition-colors"
            title="New Session"
          >
            <Plus className="w-4 h-4" />
          </button>
          {sessions.length > 0 && !collapsed && (
            <button
              onClick={onClearSessions}
              className="p-1.5 rounded-lg hover:bg-rose-500/10 text-slate-500 hover:text-rose-400 transition-colors"
              title="Clear All Sessions"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Search Input */}
      {!collapsed && (
        <div className="px-3 pb-2">
          <input
            type="text"
            placeholder="Search sessions..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-900/90 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500/50"
          />
        </div>
      )}

      {/* Sessions List */}
      <div className="flex-1 overflow-y-auto px-2 space-y-1">
        {filteredSessions.map((session) => {
          const isActive = session.id === activeSessionId;
          return (
            <button
              key={session.id}
              onClick={() => onSelectSession(session.id)}
              className={`w-full flex items-center space-x-2.5 px-2.5 py-2 rounded-lg text-xs transition-colors text-left group ${
                isActive
                  ? 'bg-gradient-to-r from-cyan-900/40 to-slate-800 text-cyan-200 font-medium border border-cyan-500/30'
                  : 'text-slate-400 hover:bg-slate-800/40 hover:text-slate-200'
              }`}
            >
              <MessageSquare className={`w-4 h-4 shrink-0 ${isActive ? 'text-cyan-400' : 'text-slate-500'}`} />
              {!collapsed && (
                <div className="truncate flex-1">
                  <div className="truncate font-mono">{session.title}</div>
                  <div className="text-[10px] text-slate-500 truncate">
                    {session.messages.length} msgs · {new Date(session.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* Footer Config Buttons */}
      <div className="p-2 border-t border-slate-800 flex flex-col space-y-1 mt-auto">
        <button
          onClick={onOpenMCPModal}
          className="flex items-center space-x-2.5 px-3 py-2 rounded-lg text-xs text-slate-400 hover:bg-slate-800 hover:text-slate-200 transition-colors w-full"
          title="MCP Configuration (Supabase & Playwright)"
        >
          <Database className="w-4 h-4 text-purple-400 shrink-0" />
          {!collapsed && <span>MCP Servers Config</span>}
        </button>

        <button
          onClick={onOpenSettingsModal}
          className="flex items-center space-x-2.5 px-3 py-2 rounded-lg text-xs text-slate-400 hover:bg-slate-800 hover:text-slate-200 transition-colors w-full"
          title="API Keys & LLM Settings"
        >
          <Settings className="w-4 h-4 text-slate-400 shrink-0" />
          {!collapsed && <span>API & LLM Settings</span>}
        </button>
      </div>
    </aside>
  );
};
export default Sidebar;
