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

Use Node.js 24.3 or later on the 24.x line, or Node.js 26, and [install Vite+](https://viteplus.dev/guide/). For a native development build, follow the [Expo environment setup](https://docs.expo.dev/get-started/set-up-your-environment/) for your platform.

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

## Contributing

Feel free to open issues, initiate discussions and send PRs to improve the template.
