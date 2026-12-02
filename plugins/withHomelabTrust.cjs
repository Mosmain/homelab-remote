const fs = require('node:fs/promises');
const path = require('node:path');
const { IOSConfig, withAndroidManifest, withDangerousMod, withXcodeProject } = require('expo/config-plugins');

module.exports = function withHomelabTrust(config) {
  const origin = process.env.EXPO_PUBLIC_GATEWAY_ORIGIN;
  if (!origin || !require('node:fs').existsSync(path.join(__dirname, '../certificates/homelab-mobile-ca.cer'))) return config;
  const gateway = new URL(origin);
  if (gateway.protocol !== 'https:' || gateway.origin !== origin) throw new Error('Expected an HTTPS origin');
  config.ios.infoPlist.HomelabGatewayOrigin = origin;
  config = withXcodeProject(config, mod => {
    const project = mod.modResults;
    IOSConfig.XcodeUtils.ensureGroupRecursively(project, 'Resources');
    IOSConfig.XcodeUtils.addResourceFileToGroup({
      filepath: '../certificates/homelab-mobile-ca.cer', groupName: 'Resources', project, isBuildFile: true,
    });
    return mod;
  });
  config = withAndroidManifest(config, mod => {
    mod.modResults.manifest.application[0].$['android:networkSecurityConfig'] = '@xml/homelab_network_security';
    return mod;
  });
  return withDangerousMod(config, ['android', async mod => {
    const res = path.join(mod.modRequest.platformProjectRoot, 'app/src/main/res');
    await fs.mkdir(path.join(res, 'raw'), { recursive: true });
    await fs.mkdir(path.join(res, 'xml'), { recursive: true });
    await fs.copyFile(path.join(mod.modRequest.projectRoot, 'certificates/homelab-mobile-ca.cer'),
      path.join(res, 'raw/homelab_ca.cer'));
    await fs.writeFile(path.join(res, 'xml/homelab_network_security.xml'), `<network-security-config>
  <domain-config cleartextTrafficPermitted="false">
    <domain includeSubdomains="false">${gateway.hostname}</domain>
    <trust-anchors><certificates src="@raw/homelab_ca" /></trust-anchors>
  </domain-config>
</network-security-config>
`);
    return mod;
  }]);
};
