module.exports = ({ config }) => {
  const personal = process.env.HOMELAB_VARIANT === 'home';
  return {
    ...config,
    name: personal ? config.name : 'Homelab Remote',
    android: {
      ...config.android,
      package: personal ? config.android.package : 'local.homelab.remote.demo',
      versionCode: Number(process.env.ANDROID_VERSION_CODE || 1),
    },
  };
};
