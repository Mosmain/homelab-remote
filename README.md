# Homelab Remote

A React Native remote for a self-hosted VPN gateway, built with TypeScript, Expo and native Expo UI components on Android and iOS. The interface is in Russian.

## Try it on Android

Download [homelab-remote.apk](https://github.com/Mosmain/homelab-remote/releases/latest/download/homelab-remote.apk) on an ARM64 Android phone. Install it over the existing home app to retain your device credentials.

On your home Wi-Fi, open the bot’s private chat, choose **Привязать устройство** and select a role. In the app, tap **Сканировать QR**, scan the invitation and confirm the device name. If Telegram is on the same phone, use **Скопировать приглашение** and paste the link in the app. Each invitation expires after five minutes and can be used once. For a standalone tour, choose **Открыть демо**.

## Develop locally

Use Node 22.22 and pnpm 10.13.1.

```sh
pnpm install --frozen-lockfile
pnpm typecheck
pnpm test
pnpm start --localhost --port 8093
```

Open http://localhost:8093 for the app or http://localhost:8093/?components for the component catalog. The catalog renders the actual controls and lets you explore their states in isolation.

## Connect a gateway

The client exchanges a one-time invitation for a device credential through `POST /v1/pair`. It reads VPN state from `GET /v1/vpn`. A device with control permissions can select a server, refresh subscriptions or restore automatic routing. Device credentials are stored in the platform keychain or keystore using Expo SecureStore.

The default HTTPS endpoint is configured in `gateway.cjs`. Its public DER CA certificate is shipped with the app and scoped to the gateway host. Publishing this certificate allows clients to verify the server. Device credentials are issued during pairing. For another installation, change the gateway origin and the public certificate, then regenerate the native projects with Expo prebuild.

## Releases

GitHub Actions typechecks, tests and builds an ARM64 APK on pull requests and pushes to main. A successful main build signs and publishes one APK from the protected `android-release` environment. The workflow verifies the package ID, version code, signing certificate and bundled gateway CA before publication.
