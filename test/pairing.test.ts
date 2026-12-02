/// <reference types="node" />
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { verifyConnection } from '../src/connection/pairing.ts';
const origin = 'https://gateway.example';
import { demo } from '../src/vpn/demo.ts';

const code = 'x'.repeat(43);
const invite = origin + '/#pair=' + code;
const key = 'y'.repeat(43);

test('exchange a pasted Telegram link once, without using it as a bearer token', async t => {
  const fetch = t.mock.method(globalThis, 'fetch', async (url: string, options: RequestInit) => {
    assert.equal(url, origin + '/v1/pair');
    assert.equal(options.method, 'POST');
    assert.equal(new Headers(options.headers).has('Authorization'), false);
    assert.deepEqual(JSON.parse(String(options.body)), {code, label: 'Браузер'});
    return Response.json({token: key, role: 'view'});
  });
  const result = await verifyConnection({origin, token: invite}, 'Браузер');
  assert.deepEqual(result.profile, {origin, token: key, role: 'view'});
  await assert.rejects(verifyConnection({origin: 'https://other.invalid', token: invite}, 'Браузер'));
  assert.equal(fetch.mock.callCount(), 1);
});

test('only try a bare code as an invitation after an authentication rejection', async t => {
  const requests: string[] = [];
  let status = 200;
  const snapshot = await demo().status();
  t.mock.method(globalThis, 'fetch', async (url: string) => {
    requests.push(new URL(url).pathname);
    return url.endsWith('/pair') ? new Response(null, {status: 410}) : Response.json(snapshot, {status});
  });
  const profile = {origin, token: code};
  assert.deepEqual((await verifyConnection(profile, 'Браузер')).snapshot, snapshot);
  status = 502;
  await assert.rejects(verifyConnection(profile, 'Браузер'), /502/);
  status = 401;
  await assert.rejects(verifyConnection(profile, 'Браузер'), /Создайте новое приглашение/);
  assert.deepEqual(requests, ['/v1/vpn', '/v1/vpn', '/v1/vpn', '/v1/pair']);
});
