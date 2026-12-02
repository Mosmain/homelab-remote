#!/usr/bin/env bash
set -euo pipefail
export JAVA_HOME="${JAVA_HOME_21_X64:-$JAVA_HOME}"
export PATH="$JAVA_HOME/bin:$PATH"
export CI=1 EXPO_NO_TELEMETRY=1
npm install --global pnpm@10.13.1
pnpm install --frozen-lockfile
pnpm typecheck
pnpm test
"$ANDROID_HOME/cmdline-tools/latest/bin/sdkmanager" --install 'platforms;android-37.0' 'build-tools;37.0.0' 'build-tools;36.0.0' 'ndk;27.1.12297006' 'cmake;3.22.1' platform-tools >/dev/null
export NODE_ENV=production
export ANDROID_VERSION_CODE=$((1000 + GITHUB_RUN_NUMBER))
pnpm exec expo prebuild --platform android --clean --no-install
# Expo's generated release variant normally uses the template debug key.
python3 - <<'PY'
from pathlib import Path
p = Path('android/app/build.gradle')
prefix, marker, release = p.read_text().partition('        release {')
if not marker or release.count('signingConfig signingConfigs.debug') != 1:
    raise SystemExit('Review signing configuration in the new Expo template')
p.write_text(prefix + marker + release.replace('signingConfig signingConfigs.debug', 'signingConfig null'))
PY
(cd android && ./gradlew --no-daemon --max-workers=2 :app:assembleRelease -PreactNativeArchitectures=arm64-v8a -Pexpo.useLegacyPackaging=true)
cp android/app/build/outputs/apk/release/app-release-unsigned.apk unsigned.apk
unzip -tqq unsigned.apk
unzip -Z1 unsigned.apk assets/index.android.bundle >/dev/null
if [[ "${HOMELAB_VARIANT:-demo}" == home ]]; then
  res=$("$ANDROID_HOME/build-tools/37.0.0/aapt2" dump resources unsigned.apk | awk '$NF=="raw/homelab_ca"{getline;print $3}')
  [[ "$res" == res/*.cer ]]
  unzip -p unsigned.apk "$res" | cmp - certificates/homelab-mobile-ca.cer
fi
