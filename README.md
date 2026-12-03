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

### Data display

`ListRow`, `Section`, `Card`, `Badge`, `EmptyState`, `ScreenHeader`, `DataTable`, `Timeline` and the
print helpers. They take every text and icon through props (icons as `ReactNode`), and rows, headers
and buttons are at least 48px high (`minHitSize` per component, or `minTouchSize` on the provider).

```tsx
<Section title={t('settings')} locale="tr">
  <ListRow title={t('units')} value="UTM" chevron onPress={openUnits} />
  <ListRow title={t('gnss')} value={<Badge label="3D" tone="success" dot size="sm" />} />
</Section>

<DataTable
  data={sectors}
  keyExtractor={(s) => s.id}
  columns={[
    { key: 'name', title: t('name'), flex: 2, sortValue: (s) => s.name },
    { key: 'pod', title: 'POD', numeric: true, render: (s) => `${s.pod}%`, sortValue: (s) => s.pod },
  ]}
  sort={sort}
  onSortChange={setSort}
  labels={{ sortBy: (col) => t('sortBy', { col }), sortedAsc: t('asc'), sortedDesc: t('desc') }}
/>
```

`DataTable` is a virtualised `FlatList` that scrolls sideways when the columns' `minWidth`s do not
fit and turns into stacked cards below `compactBreakpoint` (640). `Section` uppercases its title
with `toLocaleUpperCase(locale)`. `ScreenHeader` has no navigation or safe-area dependency; wire
`onBack` and insets in the app.

`printPage()` opens the browser's print dialog (no-op on native). Content inside `NoPrint` is left
out of the printout, `PrintOnly` content appears only there, and `PRINT_PAGE_STYLE` sets A4 margins
and a white page.

`AboutScreen` also accepts `header`, `footer` (e.g. the version), `scrollEnabled`, and per section
`items` (selectable rows such as data sources and licences) and `footnote`; `profile` is optional.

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
