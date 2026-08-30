import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { DEFAULT_MCP_CONFIG } from '@/lib/mcp-manager';
import { MCPConfig } from '@/lib/types';

const JCODE_DIR = path.join(process.cwd(), '.jcode');
const MCP_FILE = path.join(JCODE_DIR, 'mcp.json');

function ensureJcodeDirExists() {
  if (!fs.existsSync(JCODE_DIR)) {
    fs.mkdirSync(JCODE_DIR, { recursive: true });
  }
}

function readMCPConfig(): MCPConfig {
  ensureJcodeDirExists();
  if (!fs.existsSync(MCP_FILE)) {
    fs.writeFileSync(MCP_FILE, JSON.stringify(DEFAULT_MCP_CONFIG, null, 2), 'utf-8');
    return DEFAULT_MCP_CONFIG;
  }
  try {
    const raw = fs.readFileSync(MCP_FILE, 'utf-8');
    return JSON.parse(raw);
  } catch {
    return DEFAULT_MCP_CONFIG;
  }
}

function writeMCPConfig(config: MCPConfig) {
  ensureJcodeDirExists();
  fs.writeFileSync(MCP_FILE, JSON.stringify(config, null, 2), 'utf-8');
}

export async function GET() {
  const config = readMCPConfig();
  return NextResponse.json({ config });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as MCPConfig;
    writeMCPConfig(body);
    return NextResponse.json({ success: true, config: body });
  } catch (error: any) {
    return NextResponse.json({ error: error?.message || 'Failed to update MCP configuration' }, { status: 500 });
  }
}
