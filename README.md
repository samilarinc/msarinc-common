# msarinc-common

Shared theme, localization and UI building blocks for Expo / React Native apps. The UI runs on
native and on the web through `react-native-web`, so there is no separate DOM package.

## Packages

| Package | Path | Contents |
| --- | --- | --- |
| `@msarinc/theme-core` | `packages/core` | Palettes (`light`, `dark`, `lights-out`), design tokens (`SPACING`, `RADIUS`, `FONT_SIZES`) and a storage-agnostic theme store. No React dependency. |
| `@msarinc/ui` | `packages/ui` | `ThemeProvider`, `ThemeToggle`, `LanguageSelector`, `FontSizeToggle`, `HeaderNavButtons`, `HeaderMenu`, `AboutScreen` and a base style kit (`createBaseStyles`). |
| `@msarinc/i18n-common` | `packages/i18n` | Translation strings shared by every app (`tr`, `en`), exported as plain resources. |
| `@msarinc/firebase` | `packages/firebase` | Firebase setup, Google sign-in (`AuthProvider`, `useAuth`) and Firestore helpers. |
| `@msarinc/supabase` | `packages/supabase` | Supabase Storage helpers (`uploadImage`, `deleteImage`). |

`apps/demo` is an Expo app for trying the packages on a device or in the browser.

## Using it in an app

Add the repository as a git submodule and reference the packages you need:

```bash
git submodule add https://github.com/samilarinc/msarinc-common.git
```

```json
{
  "dependencies": {
    "@msarinc/theme-core": "file:msarinc-common/packages/core",
    "@msarinc/ui": "file:msarinc-common/packages/ui",
    "@msarinc/i18n-common": "file:msarinc-common/packages/i18n"
  }
}
```

The packages are consumed from their `dist/` output, so build them once after cloning or updating
the submodule:

```bash
cd msarinc-common && npm install && npm run build
```

The submodule has its own `node_modules`. Block its copies of `react` and `react-native` in the
app's `metro.config.js` so only one instance gets bundled:

```js
const exclusionList = require('metro-config/src/defaults/exclusionList');

config.resolver.blockList = exclusionList([
  /msarinc-common\/.*node_modules\/react\/.*/,
  /msarinc-common\/.*node_modules\/react-native\/.*/,
]);
```

### Theme

```tsx
import { ThemeProvider, ThemeToggle, useTheme } from '@msarinc/ui';

export default function App() {
  return (
    <ThemeProvider>
      <Screen />
    </ThemeProvider>
  );
}

function Screen() {
  const { colors, theme, setTheme } = useTheme();
  return <ThemeToggle />;
}
```

The selected preference is persisted with AsyncStorage. Apps with their own brand colors can pass
`palettes` to `ThemeProvider`. Toggles such as `ThemeToggle` and `LanguageSelector` switch to a
compact single button below 640px; set `compact` or `breakpoint` to override this.

`useTheme()` returns `theme` (the theme in effect: `light`, `dark` or `lights-out`), `preference`
(what the user picked, which may also be `system`) and `setTheme(preference)`.

To follow the device's light/dark setting, pass `defaultTheme="system"` to `ThemeProvider` and
`includeSystem` to `ThemeToggle` (label via `labels.system`). On native, keyboards and system
dialogs follow the app theme; on web, `theme-color`, the page background and `color-scheme` are
kept in sync. `waitUntilHydrated` delays rendering until the saved preference is read, which avoids
a flash of the wrong theme at startup.

### Localization

`@msarinc/i18n-common` does not create an i18next instance. Register its resources as a second
namespace in the app's own setup:

```ts
import { commonResources } from '@msarinc/i18n-common';

i18n.init({
  resources: {
    tr: { translation: appTr, common: commonResources.tr },
    en: { translation: appEn, common: commonResources.en },
  },
});
```

Components such as `AboutScreen` contain no text of their own; pass already translated strings
through their props.

### Firebase

```ts
import { initFirebase, loadFirebaseConfigFromEnv } from '@msarinc/firebase';

initFirebase(loadFirebaseConfigFromEnv());
```

The config is read from the app's `EXPO_PUBLIC_FIREBASE_*` environment variables, and the Google
client ids from `EXPO_PUBLIC_GOOGLE_*`. Wrap the app in `AuthProvider` and use `useAuth()` for
`user`, `signInWithGoogle` and `signOutUser`.

### Overlays and feedback

Themed replacements for `Alert.alert`, which does nothing on the web and ignores the app theme on
native. Place `OverlayProvider` once inside `ThemeProvider`; it hosts `useConfirm` dialogs and
`useToast` toasts.

```tsx
import { OverlayProvider, useConfirm, useToast } from '@msarinc/ui';

const confirm = useConfirm();
const toast = useToast();

if (await confirm({ title: t('delete_q'), confirmLabel: t('delete'), cancelLabel: t('cancel'), destructive: true })) {
  remove();
  toast.show({ message: t('deleted'), tone: 'success' });
}
```

| Component | Purpose |
| --- | --- |
| `Dialog`, `ConfirmDialog` | Modal with title, message or children and large actions. Escape and the backdrop call `onRequestClose` unless `dismissable={false}`. |
| `Sheet` | Bottom sheet below 640px, centred panel above (`side="auto"`); `side="bottom"` always slides up. Built on `Modal` and `Animated` only. |
| `ActionSheet` | List of actions in a `Sheet`; the picked action runs after the sheet has closed, so it may open another dialog. |
| `Select` | Field that opens a `Sheet` of options, with an optional accent and case insensitive filter (`searchable`). |
| `useToast`, `Banner` | Transient and inline messages. `danger` is announced assertively, other tones politely. |
| `ProgressBar`, `Spinner` | Determinate (`value` 0..1) or indeterminate progress, and a palette coloured `ActivityIndicator`. |

Like the other components they contain no text of their own, so labels such as `closeLabel` and
`cancelLabel` are required props. Touch targets are at least 48px; lower it with `minHitSize`.

## Development

```bash
npm install
npm run dev         # watch-build core, i18n and ui, and start the demo app
npm run build       # build every package
npm run typecheck   # type-check every package
```

With `npm run dev` running, press `w` in the Expo CLI to open the demo in a browser, or `a` / `i`
for an Android emulator / iOS simulator.

`npm run check:keys -w @msarinc/i18n-common` verifies that `tr.json` and `en.json` have the same keys.
