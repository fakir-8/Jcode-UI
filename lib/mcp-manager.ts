import { MCPConfig } from './types';

export const DEFAULT_MCP_CONFIG: MCPConfig = {
  supabase: {
    enabled: true,
    url: 'https://xyzcompany.supabase.co',
    anonKey: 'ey...public_anon_key',
    serviceRoleKey: 'ey...service_role_key',
    maxQueryTimeoutMs: 5000,
  },
  playwright: {
    enabled: true,
    headless: true,
    browser: 'chromium',
    viewportWidth: 1280,
    viewportHeight: 720,
    screenshotOnFailure: true,
  },
};

export class MCPManager {
  private config: MCPConfig;

  constructor(initialConfig?: Partial<MCPConfig>) {
    this.config = {
      supabase: { ...DEFAULT_MCP_CONFIG.supabase, ...(initialConfig?.supabase || {}) },
      playwright: { ...DEFAULT_MCP_CONFIG.playwright, ...(initialConfig?.playwright || {}) },
    };
  }

  public getConfig(): MCPConfig {
    return { ...this.config };
  }

  public updateSupabaseConfig(supabase: Partial<MCPConfig['supabase']>): MCPConfig {
    this.config.supabase = { ...this.config.supabase, ...supabase };
    return this.getConfig();
  }

  public updatePlaywrightConfig(playwright: Partial<MCPConfig['playwright']>): MCPConfig {
    this.config.playwright = { ...this.config.playwright, ...playwright };
    return this.getConfig();
  }

  public validateConfig(): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (this.config.supabase.enabled) {
      if (!this.config.supabase.url || !this.config.supabase.url.startsWith('http')) {
        errors.push('Supabase URL must be a valid HTTP/HTTPS URL.');
      }
      if (!this.config.supabase.anonKey) {
        errors.push('Supabase Anon Key is required when Supabase MCP is enabled.');
      }
    }

    if (this.config.playwright.enabled) {
      if (!['chromium', 'firefox', 'webkit'].includes(this.config.playwright.browser)) {
        errors.push('Playwright browser must be one of: chromium, firefox, webkit.');
      }
      if (this.config.playwright.viewportWidth < 320 || this.config.playwright.viewportHeight < 240) {
        errors.push('Playwright viewport dimensions must be at least 320x240.');
      }
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }

  public serialize(): string {
    return JSON.stringify(this.config, null, 2);
  }

  public static parse(jsonString: string): MCPManager {
    try {
      const parsed = JSON.parse(jsonString);
      return new MCPManager(parsed);
    } catch {
      return new MCPManager(DEFAULT_MCP_CONFIG);
    }
  }
}
