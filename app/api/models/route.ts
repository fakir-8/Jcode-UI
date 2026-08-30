import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { LLMConfig } from '@/lib/types';

const JCODE_DIR = path.join(process.cwd(), '.jcode');
const SETTINGS_FILE = path.join(JCODE_DIR, 'settings.json');

const DEFAULT_LLM_CONFIG: LLMConfig = {
  activeProvider: 'deepseek',
  activeModel: 'deepseek-coder-v2',
  deepseekApiKey: 'sk-deepseek-demo-key-12345',
  claudeApiKey: '',
  geminiApiKey: '',
  ollamaEndpoint: 'http://localhost:11434',
};

function ensureJcodeDirExists() {
  if (!fs.existsSync(JCODE_DIR)) {
    fs.mkdirSync(JCODE_DIR, { recursive: true });
  }
}

function readLLMConfig(): LLMConfig {
  ensureJcodeDirExists();
  if (!fs.existsSync(SETTINGS_FILE)) {
    fs.writeFileSync(SETTINGS_FILE, JSON.stringify(DEFAULT_LLM_CONFIG, null, 2), 'utf-8');
    return DEFAULT_LLM_CONFIG;
  }
  try {
    const raw = fs.readFileSync(SETTINGS_FILE, 'utf-8');
    return JSON.parse(raw);
  } catch {
    return DEFAULT_LLM_CONFIG;
  }
}

function writeLLMConfig(config: LLMConfig) {
  ensureJcodeDirExists();
  fs.writeFileSync(SETTINGS_FILE, JSON.stringify(config, null, 2), 'utf-8');
}

export async function GET() {
  const config = readLLMConfig();
  return NextResponse.json({ config });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const current = readLLMConfig();
    const updated: LLMConfig = { ...current, ...body };
    writeLLMConfig(updated);
    return NextResponse.json({ success: true, config: updated });
  } catch (error: any) {
    return NextResponse.json({ error: error?.message || 'Failed to update LLM settings' }, { status: 500 });
  }
}
