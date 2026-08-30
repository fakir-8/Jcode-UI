'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  DaemonStatus,
  Session,
  TelemetryEvent,
  DiffPatch,
  MCPConfig,
  LLMConfig,
  ChatMessage,
} from '@/lib/types';
import { JcodeClient } from '@/lib/jcode-client';
import { DEFAULT_MCP_CONFIG } from '@/lib/mcp-manager';
import Header from '@/components/Header';
import Sidebar from '@/components/Sidebar';
import ChatFeed from '@/components/ChatFeed';
import TelemetryPanel from '@/components/TelemetryPanel';
import DiffViewer from '@/components/DiffViewer';
import FileExplorer from '@/components/FileExplorer';
import MCPModal from '@/components/MCPModal';
import SettingsModal from '@/components/SettingsModal';

export default function DashboardPage() {
  const [daemonStatus, setDaemonStatus] = useState<DaemonStatus>({
    state: 'connecting',
    port: 8080,
    memoryUsageMb: 32.1,
    uptimeSeconds: 0,
    version: '0.9.4-rust-alpha',
    activeModel: 'deepseek-coder-v2',
  });

  const [sessions, setSessions] = useState<Session[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [telemetryEvents, setTelemetryEvents] = useState<TelemetryEvent[]>([]);
  const [activeTab, setActiveTab] = useState<'explorer' | 'telemetry' | 'diff'>('telemetry');
  const [activePatch, setActivePatch] = useState<DiffPatch | null>(null);

  const [isMCPModalOpen, setIsMCPModalOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [isWakingDaemon, setIsWakingDaemon] = useState(false);

  const [mcpConfig, setMCPConfig] = useState<MCPConfig>(DEFAULT_MCP_CONFIG);
  const [llmConfig, setLLMConfig] = useState<LLMConfig>({
    activeProvider: 'deepseek',
    activeModel: 'deepseek-coder-v2',
  });

  const clientRef = useRef<JcodeClient | null>(null);

  useEffect(() => {
    // 1. Initialize WebSocket client
    const client = new JcodeClient('ws://localhost:8080');
    clientRef.current = client;

    const unsubStatus = client.onStatus((status) => {
      setDaemonStatus(status);
    });

    const unsubEvent = client.onEvent((event) => {
      setTelemetryEvents((prev) => [event, ...prev].slice(0, 100));

      if (event.patch) {
        setActivePatch(event.patch);
        setActiveTab('diff');
      }
    });

    client.connect();

    // 2. Fetch initial sessions, MCP config, and LLM config
    fetch('/api/sessions')
      .then((res) => res.json())
      .then((data) => {
        if (data.sessions && data.sessions.length > 0) {
          setSessions(data.sessions);
          setActiveSessionId(data.sessions[0].id);
        }
      })
      .catch(() => {});

    fetch('/api/mcp')
      .then((res) => res.json())
      .then((data) => {
        if (data.config) setMCPConfig(data.config);
      })
      .catch(() => {});

    fetch('/api/models')
      .then((res) => res.json())
      .then((data) => {
        if (data.config) setLLMConfig(data.config);
      })
      .catch(() => {});

    return () => {
      unsubStatus();
      unsubEvent();
      client.disconnect();
    };
  }, []);

  const activeSession = sessions.find((s) => s.id === activeSessionId) || sessions[0] || null;

  const handleSendMessage = (text: string) => {
    if (!activeSession) return;

    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: new Date().toLocaleTimeString(),
    };

    const updatedMessages = [...activeSession.messages, userMsg];
    const updatedSession = { ...activeSession, messages: updatedMessages, updatedAt: new Date().toISOString() };

    setSessions((prev) => prev.map((s) => (s.id === updatedSession.id ? updatedSession : s)));

    // Send prompt to Jcode client engine
    if (clientRef.current) {
      clientRef.current.sendPrompt(text, daemonStatus.activeModel);
    }

    // Persist session to API
    fetch('/api/sessions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'update', session: updatedSession }),
    }).catch(() => {});
  };

  const handleWakeEngine = async () => {
    setIsWakingDaemon(true);
    try {
      await fetch('/api/daemon', { method: 'POST' });
      if (clientRef.current) {
        clientRef.current.connect();
      }
    } catch {
      // Handled gracefully in client fallback
    } finally {
      setTimeout(() => setIsWakingDaemon(false), 1500);
    }
  };

  const handleCreateSession = async () => {
    try {
      const res = await fetch('/api/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'create', title: 'New Jcode Session' }),
      });
      const data = await res.json();
      if (data.session) {
        setSessions(data.sessions);
        setActiveSessionId(data.session.id);
      }
    } catch {
      const fallbackSession: Session = {
        id: `session-${Date.now()}`,
        title: 'New Jcode Session',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        activeModel: daemonStatus.activeModel,
        messages: [
          {
            id: `msg-${Date.now()}`,
            role: 'assistant',
            content: 'Ready to assist with Jcode agent swarm actions.',
            timestamp: new Date().toLocaleTimeString(),
          },
        ],
      };
      setSessions([fallbackSession, ...sessions]);
      setActiveSessionId(fallbackSession.id);
    }
  };

  const handleClearSessions = async () => {
    try {
      await fetch('/api/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'clear' }),
      });
      setSessions([]);
      setActiveSessionId(null);
    } catch {
      setSessions([]);
      setActiveSessionId(null);
    }
  };

  const handleSaveMCPConfig = (newConfig: MCPConfig) => {
    setMCPConfig(newConfig);
    fetch('/api/mcp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newConfig),
    }).catch(() => {});
  };

  const handleSaveLLMConfig = (newConfig: LLMConfig) => {
    setLLMConfig(newConfig);
    setDaemonStatus((prev) => ({ ...prev, activeModel: newConfig.activeModel }));
    fetch('/api/models', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newConfig),
    }).catch(() => {});
  };

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-slate-950 font-sans">
      {/* Header Bar */}
      <Header
        status={daemonStatus}
        activeModel={daemonStatus.activeModel}
        onModelChange={(model) => setDaemonStatus((prev) => ({ ...prev, activeModel: model }))}
        onWakeEngine={handleWakeEngine}
        isWaking={isWakingDaemon}
      />

      {/* Main Body Workspace */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Left Sidebar */}
        <Sidebar
          sessions={sessions}
          activeSessionId={activeSessionId}
          onSelectSession={(id) => setActiveSessionId(id)}
          onCreateSession={handleCreateSession}
          onClearSessions={handleClearSessions}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          onOpenMCPModal={() => setIsMCPModalOpen(true)}
          onOpenSettingsModal={() => setIsSettingsModalOpen(true)}
        />

        {/* Central Chat Stream Feed */}
        <ChatFeed
          messages={activeSession ? activeSession.messages : []}
          onSendMessage={handleSendMessage}
          onViewPatch={(patch) => {
            setActivePatch(patch);
            setActiveTab('diff');
          }}
        />

        {/* Dynamic Right Secondary Panel */}
        {activeTab === 'telemetry' && (
          <TelemetryPanel
            events={telemetryEvents}
            onClearEvents={() => setTelemetryEvents([])}
          />
        )}

        {activeTab === 'diff' && (
          <div className="w-80 lg:w-96 border-l border-slate-800 flex flex-col h-full shrink-0">
            <DiffViewer
              patch={activePatch}
              onApplyPatch={(patch) => {
                setActivePatch({ ...patch, status: 'applied' });
              }}
              onRejectPatch={(patch) => {
                setActivePatch({ ...patch, status: 'rejected' });
              }}
              onClose={() => setActiveTab('telemetry')}
            />
          </div>
        )}

        {activeTab === 'explorer' && (
          <div className="w-80 lg:w-96 border-l border-slate-800 flex flex-col h-full shrink-0">
            <FileExplorer />
          </div>
        )}
      </div>

      {/* Config Modals */}
      <MCPModal
        isOpen={isMCPModalOpen}
        onClose={() => setIsMCPModalOpen(false)}
        config={mcpConfig}
        onSave={handleSaveMCPConfig}
      />

      <SettingsModal
        isOpen={isSettingsModalOpen}
        onClose={() => setIsSettingsModalOpen(false)}
        config={llmConfig}
        onSave={handleSaveLLMConfig}
      />
    </div>
  );
}
