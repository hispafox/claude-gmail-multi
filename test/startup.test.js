import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import Module from 'node:module';
import { fileURLToPath } from 'node:url';

const ENTRY = fileURLToPath(new URL('../dist/index.js', import.meta.url));

test('loads only the Gmail client, not every Google API', async () => {
  await import('../dist/gmail.js');
  await import('../dist/auth.js');
  const loaded = Object.keys(Module._cache).map((f) => f.replaceAll('\\', '/'));
  assert.ok(loaded.some((f) => f.includes('/node_modules/@googleapis/gmail/')));
  assert.deepEqual(loaded.filter((f) => f.includes('/node_modules/googleapis/')), []);
});

test('builds an OAuth2 client and a Gmail client that work together', async () => {
  const { auth, gmail } = await import('@googleapis/gmail');
  const client = new auth.OAuth2({ clientId: 'id', clientSecret: 'secret' });
  client.setCredentials({ access_token: 'token' });
  const api = gmail({ version: 'v1', auth: client });
  for (const resource of ['threads', 'messages', 'drafts', 'labels']) assert.ok(api.users[resource]);
  assert.equal(typeof client.on, 'function'); // accounts.ts persists refreshed tokens through this event
});

test('the server answers initialize and lists its tools', async () => {
  const server = spawn(process.execPath, [ENTRY], { stdio: ['pipe', 'pipe', 'ignore'] });
  try {
    const send = (msg) => server.stdin.write(JSON.stringify({ jsonrpc: '2.0', ...msg }) + '\n');
    const replies = new Map();
    let buffer = '';
    server.stdout.on('data', (chunk) => {
      buffer += chunk;
      const lines = buffer.split('\n');
      buffer = lines.pop();
      for (const line of lines.filter(Boolean)) {
        const msg = JSON.parse(line);
        replies.set(msg.id, msg);
        server.emit(`reply-${msg.id}`);
      }
    });
    const reply = async (id) => {
      if (!replies.has(id)) await once(server, `reply-${id}`);
      return replies.get(id).result;
    };

    send({
      id: 1,
      method: 'initialize',
      params: { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'test', version: '1' } },
    });
    assert.equal((await reply(1)).serverInfo.name, 'gmail-multi');
    send({ method: 'notifications/initialized' });
    send({ id: 2, method: 'tools/list', params: {} });
    const names = (await reply(2)).tools.map((t) => t.name);
    for (const name of ['list_accounts', 'search_threads', 'get_thread', 'create_draft', 'add_account']) {
      assert.ok(names.includes(name), `missing tool ${name}`);
    }
  } finally {
    server.kill();
  }
});
