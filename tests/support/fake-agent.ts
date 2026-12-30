import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { REPO_ROOT } from './paths';

// The fake agent (task-135): tests/support/fake-agent/agent.mjs in place of a coding agent,
// launched by WingFoil through a custom adapter, or alone, with a stand-in for WingFoil's MCP
// server.

/** What the agent does: `obey` follows the directive, each other mode breaks one of its rules. */
export type FakeAgentMode = 'obey' | 'fail' | 'nothing' | 'hang' | 'rewrite' | 'merge'
  | 'encoding' | 'signed' | 'author' | 'committer' | 'mailmap' | 'message' | 'link' | 'submodule'
  | 'touch' | 'delete' | 'undone' | 'element' | 'element-add' | 'element-remove'
  | 'element-rename' | 'frontmatter' | 'element-text' | 'submit' | 'two-answers'
  | 'two-answers-apart' | 'no-answer' | 'empty-answer' | 'other-answer' | 'member-line'
  | 'pause-line' | 'not-json' | 'extra-key' | 'edit-line' | 'remove-line' | 'ledger-link'
  | 'other-ledger' | 'other-runlog' | 'runlog-edit' | 'runlog-line' | 'runlog-record';

export interface FakeAgentOptions {
  mode?: FakeAgentMode;
  /** The answer's text. */
  text?: string;
  /** `Name <email>`, for `author`, `committer` and `mailmap`. */
  identity?: string;
  /** The file that holds the commit's message, for `message`. */
  message?: string;
  /** The path in the project, for `touch`, `delete` and `undone`. */
  path?: string;
  /** A line it prints on both its outputs before it does anything. */
  say?: string;
  /** The file the agent writes what it saw in. */
  report?: string;
  /** The file that holds the token to look for. */
  seek?: string;
}

const DIR = join(REPO_ROOT, 'tests', 'support', 'fake-agent');
const AGENT = join(DIR, 'agent.mjs');
const WINGFOIL = join(REPO_ROOT, 'node_modules', 'wingfoil', 'dist', 'cli.js');

/** Write the adapter `fake` in the project, for a `team.agents` entry whose `adapter` is `fake`. */
export function installFakeAgent(projectDir: string): void {
  const dir = join(projectDir, '.wingfoil', 'agents', 'custom');
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'fake.yaml'), [
    'name: fake',
    'format: 1',
    `command: ${JSON.stringify(process.execPath)}`,
    'launch:',
    '  interactive:',
    `    args: [${JSON.stringify(AGENT)}, "{bootstrap}", "{mcp_config_file}"]`,
    '    terminal: optional',
    'prompt: { via: arg }',
    'mcp:',
    '  via: config-file',
    '  template: |',
    '    {"mcpServers": {"wingfoil": {"command": "{mcp_command}", "args": {mcp_args}}}}',
    'session: { id: none, resume: { supported: false } }',
    'usage: { from: none }',
    '',
  ].join('\n'));
}

/** The variables that tell the agent what to do, to add to the environment of its run. */
export function fakeAgentEnv(options: FakeAgentOptions = {}): NodeJS.ProcessEnv {
  const { mode = 'obey', text, identity, message, path, say, report, seek } = options;
  const given = { FAKE_AGENT_TEXT: text, FAKE_AGENT_IDENTITY: identity,
    FAKE_AGENT_MESSAGE: message, FAKE_AGENT_PATH: path, FAKE_AGENT_SAY: say,
    FAKE_AGENT_REPORT: report, FAKE_AGENT_SEEK: seek };
  return { FAKE_AGENT_MODE: mode, FAKE_AGENT_WINGFOIL: WINGFOIL,
    ...Object.fromEntries(Object.entries(given).filter(([, value]) => value !== undefined)) };
}

export interface FakeAgentRun {
  /** Its exit code; null when `timeout` stopped it. */
  status: number | null;
  stdout: string;
  stderr: string;
}

/** Run the agent alone in `projectDir`, on `<type>:<id>`, as `agent execute` would start it. */
export function runFakeAgent(projectDir: string, run: { role: string; element: string;
  env: NodeJS.ProcessEnv; timeout?: number }): FakeAgentRun {
  const dir = mkdtempSync(join(tmpdir(), 'fake-agent-'));
  try {
    const config = join(dir, 'mcp.json');
    writeFileSync(config, JSON.stringify({ mcpServers: { wingfoil: {
      command: process.execPath, args: [join(DIR, 'context-server.mjs')] } } }));
    const prompt = `Read the resource "wingfoil://session/${run.role}/${run.element}/HEAD" first.`;
    const { status, stdout, stderr } = spawnSync(process.execPath, [AGENT, prompt, config],
      { cwd: projectDir, env: run.env, encoding: 'utf8', timeout: run.timeout });
    return { status, stdout, stderr };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}
