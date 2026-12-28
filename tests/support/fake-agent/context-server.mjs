// A stand-in for WingFoil's MCP server (task-135), so that a misbehaviour of the fake agent is
// tested without WingFoil: over stdin and stdout, one JSON-RPC message a line, it answers
// `initialize` and gives a short text for the session resource it is asked.
import process from 'node:process';
import { createInterface } from 'node:readline';

createInterface({ input: process.stdin }).on('line', (line) => {
  const { id, method, params } = JSON.parse(line);
  if (id === undefined) return;
  const [, role, element] = /session\/([^/]+)\/([^/]+)\//.exec(params?.uri ?? '') ?? [];
  const answers = {
    initialize: { protocolVersion: params?.protocolVersion, capabilities: { resources: {} },
      serverInfo: { name: 'context-server', version: '1' } },
    'resources/read': { contents: [{ uri: params?.uri, mimeType: 'text/markdown',
      text: `# Session context\n\nRole: ${role}\n\nElement: ${element}\n` }] },
  };
  const result = answers[method];
  process.stdout.write(`${JSON.stringify({ jsonrpc: '2.0', id, ...(result === undefined
    ? { error: { code: -32601, message: `no method ${method}` } } : { result }) })}\n`);
});
