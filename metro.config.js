const { getDefaultConfig } = require('expo/metro-config');
const { X509Certificate } = require('node:crypto');
const { existsSync, readFileSync } = require('node:fs');
const https = require('node:https');
const path = require('node:path');

const config = getDefaultConfig(__dirname);
const gateway = process.env.EXPO_PUBLIC_GATEWAY_ORIGIN ? new URL(process.env.EXPO_PUBLIC_GATEWAY_ORIGIN) : null;
const cert = path.join(__dirname, 'certificates/homelab-mobile-ca.cer');
const ca = existsSync(cert) ? new X509Certificate(readFileSync(cert)).toString() : undefined;
const prefix = '/__homelab';
const routes = {
  GET: /^\/v1\/(vpn|access)$/,
  POST: /^\/v1\/(pair|access|vpn\/(auto|direct|select|refresh))$/,
  DELETE: /^\/v1\/access\/\d+$/,
};
const loopback = new Set(['::1', '127.0.0.1', '::ffff:127.0.0.1']);

function proxy(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (!gateway || gateway.protocol !== 'https:') { res.writeHead(503).end(); return; }
  const { host, origin } = req.headers;
  const site = req.headers['sec-fetch-site'];
  if (!loopback.has(req.socket.remoteAddress) || !/^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(host)
      || (origin && origin !== 'http://' + host) || (site && site !== 'same-origin')
      || req.headers['x-homelab-preview'] !== '1') {
    res.writeHead(403).end();
    return;
  }
  const endpoint = req.url.slice(prefix.length);
  if (!Object.hasOwn(routes, req.method) || !routes[req.method].test(endpoint)) {
    res.writeHead(404).end();
    return;
  }
  const headers = {};
  for (const key of ['authorization', 'content-type']) {
    if (req.headers[key]) headers[key] = req.headers[key];
  }
  const upstream = https.request({
    hostname: gateway.hostname, port: gateway.port || 443, ca, method: req.method, headers, path: endpoint,
  }, response => {
    res.writeHead(response.statusCode, { 'Content-Type': response.headers['content-type'] || 'text/plain' });
    response.on('error', () => res.destroy());
    response.pipe(res);
  });
  upstream.setTimeout(125000, () => upstream.destroy(new Error('timeout')));
  upstream.on('error', () => {
    if (!res.headersSent) res.writeHead(502, { 'X-Homelab-Preview-Error': 'upstream' }).end();
    else res.destroy();
  });
  res.on('close', () => upstream.destroy());
  req.pipe(upstream);
}

const enhance = config.server.enhanceMiddleware;
config.server.enhanceMiddleware = (middleware, server) => {
  const metro = enhance ? enhance(middleware, server) : middleware;
  return (req, res, next) => req.url.startsWith(prefix + '/') ? proxy(req, res) : metro(req, res, next);
};
module.exports = config;
