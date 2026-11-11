# The React Native & Expo App Template

A starter for React Native apps on iOS, Android, and the web. For a full-stack web starter, see [fate.technology](https://fate.technology/).

<img src="https://github.com/user-attachments/assets/91a4b790-fde8-46f9-8052-1f678b319fbf" width="49%" />
<img src="https://github.com/user-attachments/assets/e93b1a95-cd44-4df8-9b6d-8ae797810375" width="49%" />

## Technologies

- [Expo SDK 58](https://expo.dev/changelog/sdk-58), React Native 0.88, and [Expo Router](https://docs.expo.dev/router/introduction/).
- [Uniwind](https://www.uniwind.dev) and [Tailwind CSS](https://tailwindcss.com/) for styling, with SVG imports and a bottom sheet wrapper.
- [fbtee](https://github.com/nkzw-tech/fbtee) for translations and [Oxc React Compiler](https://oxc.rs/docs/guide/usage/transformer/react-compiler.html) for client code in Metro.
- [Vite+](https://viteplus.dev/) for package management, formatting, linting, and tests.

## Getting Started

Start here: [Create a new app using this template](https://github.com/new?template_name=expo-app-template&template_owner=nkzw-tech).

### Prerequisites

Use Node.js 24.11 or later on the 24.x line, or Node.js 26, and [install Vite+](https://viteplus.dev/guide/). For a native development build, follow the [Expo environment setup](https://docs.expo.dev/get-started/set-up-your-environment/) for your platform.

### Installing Dependencies

Run:

```bash
vp install && vp run dev:setup
```

### Running the app

```bash
vp run ios
vp run android
vp run web
```

Choose the command for your platform. The native commands create a development build. After installing it, run `vp run dev` to start Metro for subsequent sessions.

The login screen demonstrates Expo Router's protected routes with a local demo session. Connect it to your authentication service when you build your app.

Run `vp run test:all` for linting, typechecking, and tests. Run `vp exec expo export --platform all` to build the iOS, Android, and web bundles.

### Fate demo

The optional **Fate** tab links to [fate.technology](https://fate.technology/) and the [example setup](https://github.com/nkzw-tech/fate/blob/main/CONTRIBUTING.md#initial-setup). To load posts, set up and seed the example database in the [Fate repository](https://github.com/nkzw-tech/fate), then run `vp run dev` there. In Expo, tap **Login** and open **Fate**.

The demo uses the Prisma example's HTTP endpoint at `http://127.0.0.1:9020/fate` for iOS Simulator and local web, and `http://10.0.2.2:9020/fate` for the Android Emulator. To test on a physical device on the same network, set `EXPO_PUBLIC_FATE_URL=http://<computer-lan-ip>:9020/fate` in `.env.local` and restart Expo.

The template includes a generated client at `src/fate/client.generated.ts`, so Expo can start without the Fate checkout or a running server. To refresh it, run `vp run prepare:fate` with a configured Fate checkout at `../fate`. To generate against your own server, run `vp run prepare:fate -- ./path/to/server.ts`. The module should export its native Fate server, root views, and entity types. Update the tab's post selection and `EXPO_PUBLIC_FATE_URL` to match your API.

To remove the demo, delete `src/app/(app)/(tabs)/fate.tsx` and its `Tabs.Screen` entry in the adjacent `_layout.tsx`. You can also remove the generated client, `scripts/prepare-fate.ts`, the `prepare:fate` command, and the demo's dependencies.

## Contributing

Feel free to open issues, initiate discussions and send PRs to improve the template.
