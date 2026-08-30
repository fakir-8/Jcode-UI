import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { Session } from '@/lib/types';

const JCODE_DIR = path.join(process.cwd(), '.jcode');
const SESSIONS_FILE = path.join(JCODE_DIR, 'sessions.json');

function ensureJcodeDirExists() {
  if (!fs.existsSync(JCODE_DIR)) {
    fs.mkdirSync(JCODE_DIR, { recursive: true });
  }
}

const DEFAULT_SESSIONS: Session[] = [
  {
    id: 'session-default-1',
    title: 'Rust Async Harness Refactor',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    activeModel: 'deepseek-coder-v2',
    messages: [
      {
        id: 'msg-1',
        role: 'user',
        content: 'Refactor the WebSocket broadcast loop in Jcode engine to prevent channel lockup under heavy swarm telemetry.',
        timestamp: new Date(Date.now() - 3600000).toLocaleTimeString(),
      },
      {
        id: 'msg-2',
        role: 'thought',
        content: 'Analyzing tokio::sync::mpsc channel buffer limits and non-blocking try_send semantics.',
        timestamp: new Date(Date.now() - 3500000).toLocaleTimeString(),
      },
      {
        id: 'msg-3',
        role: 'assistant',
        content: 'I have updated the channel configuration to use `tokio::sync::broadcast` with a bounded ring buffer of 1024 slots. This ensures non-blocking telemetry propagation to connected UI clients.',
        timestamp: new Date(Date.now() - 3400000).toLocaleTimeString(),
      },
    ],
  },
];

function readSessions(): Session[] {
  ensureJcodeDirExists();
  if (!fs.existsSync(SESSIONS_FILE)) {
    fs.writeFileSync(SESSIONS_FILE, JSON.stringify(DEFAULT_SESSIONS, null, 2), 'utf-8');
    return DEFAULT_SESSIONS;
  }
  try {
    const raw = fs.readFileSync(SESSIONS_FILE, 'utf-8');
    return JSON.parse(raw);
  } catch {
    return DEFAULT_SESSIONS;
  }
}

function writeSessions(sessions: Session[]) {
  ensureJcodeDirExists();
  fs.writeFileSync(SESSIONS_FILE, JSON.stringify(sessions, null, 2), 'utf-8');
}

export async function GET() {
  const sessions = readSessions();
  return NextResponse.json({ sessions });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const sessions = readSessions();

    if (body.action === 'create') {
      const newSession: Session = {
        id: `session-${Date.now()}`,
        title: body.title || 'New Coding Session',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        activeModel: body.activeModel || 'deepseek-coder-v2',
        messages: body.messages || [
          {
            id: `msg-${Date.now()}`,
            role: 'assistant',
            content: 'Ready to assist with Jcode agent swarm actions.',
            timestamp: new Date().toLocaleTimeString(),
          },
        ],
      };
      sessions.unshift(newSession);
      writeSessions(sessions);
      return NextResponse.json({ success: true, session: newSession, sessions });
    }

    if (body.action === 'clear') {
      writeSessions([]);
      return NextResponse.json({ success: true, sessions: [] });
    }

    if (body.action === 'update') {
      const updatedSessions = sessions.map((s) => (s.id === body.session.id ? body.session : s));
      writeSessions(updatedSessions);
      return NextResponse.json({ success: true, sessions: updatedSessions });
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (error: any) {
    return NextResponse.json({ error: error?.message || 'Failed to update sessions' }, { status: 500 });
  }
}
