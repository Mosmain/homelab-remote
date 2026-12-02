/// <reference types="node" />
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { demo } from '../src/vpn/demo.ts';
import { connect } from '../src/vpn/http.ts';
import { parseSnapshot } from '../src/vpn/model.ts';

test('recover from a failed node, refresh and restore automatic selection', async () => {
  const api = demo();
  assert.equal((await api.status()).delay, 0);
  await api.execute({type: 'direct'});
  assert.equal((await api.status()).mode, 'direct_manual');
  assert.equal((await api.status()).node, 'DIRECT');
  await api.execute({type: 'select', name: 'Frankfurt'});
  assert.equal((await api.status()).delay, 68);
  await api.execute({type: 'refresh'});
  assert.ok((await api.status()).servers.every(server => server.ping > 0));
  await api.execute({type: 'auto'});
  assert.equal((await api.status()).node, 'Helsinki');
});

test('refuse cleartext or embedded credentials', () => {
  for (const origin of ['http://gateway.example', 'https://user@gateway.example']) {
    assert.throws(() => connect({origin, token: 'test'}));
  }
});

test('validate status before rendering', async () => {
  const valid = await demo().status();
  assert.deepEqual(parseSnapshot(valid), valid);
  assert.throws(() => parseSnapshot({...valid, servers: [null]}));
});
