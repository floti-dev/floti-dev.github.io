/* The agents on the home page's strip, in its order. Moving one between
 * supported and not is the `supported` value here and nothing else. Each mark
 * is a file in src/assets/agents that says where it came from. */
import antigravity from './assets/agents/antigravity.svg?raw';
import claudeCode from './assets/agents/claude-code.svg?raw';
import codex from './assets/agents/codex.svg?raw';
import cursor from './assets/agents/cursor.svg?raw';
import opencode from './assets/agents/opencode.svg?raw';
import pi from './assets/agents/pi.svg?raw';

export const agents = {
  'claude-code': { name: 'Claude Code', mark: claudeCode, supported: true },
  codex: { name: 'Codex', mark: codex, supported: true },
  antigravity: { name: 'Antigravity', mark: antigravity, supported: true },
  pi: { name: 'Pi', mark: pi, supported: true },
  opencode: { name: 'OpenCode', mark: opencode, supported: false },
  cursor: { name: 'Cursor', mark: cursor, supported: false },
} as const;

export type AgentId = keyof typeof agents;
