# Homelab Remote

A React Native remote for a self-hosted VPN gateway, built with TypeScript, Expo and native Expo UI components on Android and iOS. The interface is in Russian.

## Try it on Android

Download **homelab-remote-demo.apk** from [Releases](https://github.com/Mosmain/homelab-remote/releases/latest), open it on an ARM64 Android phone and tap **Открыть демо**. Pick a server, switch to a direct connection and restore automatic selection. The demo runs entirely on the device.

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

For a gateway with a private CA, set `EXPO_PUBLIC_GATEWAY_ORIGIN` to its HTTPS origin and place the **public DER certificate** at `certificates/homelab-mobile-ca.cer`. Set `EXPO_PUBLIC_CUSTOM_CA=1` for the iOS native transport. Run Expo prebuild to regenerate native projects. The Android demo has its own application ID and installs alongside a personal build.

## Releases

GitHub Actions typechecks, tests and compiles an ARM64 APK on each pull request and push to main. Successful main builds publish a separately signed demo APK. Private gateway configuration and personal signing credentials are supplied by the operator of a personal build.
