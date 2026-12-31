# msarinc-common

Shared theme, localization and UI building blocks for Expo / React Native apps. The UI runs on
native and on the web through `react-native-web`, so there is no separate DOM package.

## Packages

| Package | Path | Contents |
| --- | --- | --- |
| `@msarinc/theme-core` | `packages/core` | Palettes (`light`, `dark`, `lights-out`, opt-in `high-contrast` and `night`), design tokens (`SPACING`, `RADIUS`, `FONT_SIZES`, `TOUCH`) and a storage-agnostic theme store. No React dependency. |
| `@msarinc/ui` | `packages/ui` | `ThemeProvider`, `BaseThemeProvider`, `ThemeToggle`, `Touchable`, `Button`, `IconButton`, `LanguageSelector`, `FontSizeToggle`, `HeaderNavButtons`, `HeaderMenu`, `AboutScreen`, a base style kit (`createBaseStyles`), form controls, data display components, dialogs, sheets, menus, popovers, tooltips, toasts, progress indicators, `SplitView`, `useHotkeys` and field components (`HoldButton`, `StatGrid`, `PhotoStrip`, `StepperField`, `AttentionOverlay`). `@msarinc/ui/svg` adds `LineChart` and `QrCode` on `react-native-svg`. |
| `@msarinc/i18n-common` | `packages/i18n` | Translation strings shared by every app (`tr`, `en`), exported as plain resources. |
| `@msarinc/firebase` | `packages/firebase` | Firebase setup, Google sign-in (`AuthProvider`, `useAuth`) and Firestore helpers. |
| `@msarinc/supabase` | `packages/supabase` | Supabase client, sign-in (Google, e-mail link, PKCE on web and native: `authClientOptions`, `signInWithGoogle`, `sendEmailSignInLink`, `listenForSignInLinks`) and Storage helpers (`uploadImage`, `deleteImage`). |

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

### Field themes

`EXTRA_THEMES` holds two opt-in themes: `high-contrast` (black on white, at least 7:1, thick
borders, for sunlight) and `night` (red on black only, to keep dark-adapted eyes). They are never
offered unless the app asks for them:

```tsx
import { Contrast, MoonStar } from 'lucide-react-native';
import { EXTRA_THEMES, ThemeProvider, ThemeToggle } from '@msarinc/ui';

<ThemeProvider extraThemes={EXTRA_THEMES}>...</ThemeProvider>

<ThemeToggle
  extraOptions={[
    { name: 'high-contrast', label: t('common:theme.high_contrast'), Icon: Contrast },
    { name: 'night', label: t('common:theme.night'), Icon: MoonStar },
  ]}
/>
```

While an extra theme is active, `theme` and `preference` report its base theme (`light` or
`lights-out`), so `Record<ThemeName, ...>` lookups keep working. The real name is in
`activeTheme` / `activePreference`, and `scheme` (`light` / `dark`) is what to use for the status
bar. `semantic` adds `success`, `warning`, `info`, `focus`, `surfaceAlt`, `onPrimary` and
`onDanger`; palettes without these get defaults from `resolveSemanticColors`. A missing
`onPrimary` / `onDanger` is `white` when that reaches 4.5:1 on the fill, otherwise black or white,
whichever contrasts more (`readableTextColor` and `contrastRatio` from `@msarinc/theme-core`).
In `night` every colour is pure red; text, muted text and `primary` reach WCAG AA (4.5:1) on all
its surfaces and borders reach 3:1.

`ThemeToggle` and `LanguageSelector` keep their 32px options unless `buttonSize` is given; pass
`buttonSize={48}` where the toggle has to work with gloves.

`ThemeProvider` also takes `storage` (any `ThemeStorageAdapter`, e.g. MMKV; a synchronous `get()`
is read before the first render), `storageKey` (default `theme`) and `minTouchSize` (default 48).

### Buttons and touch targets

`Touchable` (a `Pressable`), `Button` and `IconButton` are at least `minTouchSize` wide and high,
show pressed feedback and draw a focus ring for keyboard users on the web. `Button` takes `kind`
(`primary`, `secondary`, `danger`, `ghost`), `size` (`lg` is at least `TOUCH.primary`, 56), `busy`
and `icon`. `IconButton` needs an `accessibilityLabel`. Icons are plain React nodes: a text glyph
or an element from any icon set.

```tsx
<Button kind="primary" size="lg" label={t('common:common.save')} busy={saving} onPress={save} />
<IconButton icon="+" accessibilityLabel={t('zoom_in')} onPress={zoomIn} />
```

### Lean entry

`@msarinc/ui/lean` leaves out everything that needs AsyncStorage, `lucide-react-native` or
`react-dom` (`ThemeProvider`, `ThemeToggle`, `HeaderNavButtons`, `HeaderMenu`, `AboutScreen`), so
apps without those packages can use the rest, including the field components below. Use `BaseThemeProvider` there; it keeps the
preference in memory unless `storage` is given. Both entries share one theme context.

`lucide-react-native`, `@react-native-async-storage/async-storage`, `react-dom` and
`react-native-svg` are optional peer dependencies, so npm 7+ no longer installs them on its own. An
app that imports the main `@msarinc/ui` entry must list `lucide-react-native` and
`@react-native-async-storage/async-storage` in its own `dependencies` (and `react-dom` when it runs
on the web), plus `react-native-svg` (`npx expo install react-native-svg`) when it renders `QrCode`.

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

### Form controls

`@msarinc/ui` has themed form controls that need no extra native module or icon package:
`TextField`, `SearchField`, `NumberField`, `DateTimeField`, `Switch`, `SwitchRow`, `Checkbox`,
`ChoiceList`, `SegmentedControl`, `Tabs`, `ChipGroup`, `ToggleButtonGroup`, `ColorSwatchPicker` and
`FilePickerButton`.

```tsx
<NumberField label={t('spacing')} value={spacing} onChange={setSpacing} min={5} step={5} unit="m"
  locale="tr-TR" invalidLabel={t('invalidNumber')} />
<DateTimeField label={t('start')} value={start} onChange={setStart} locale="tr-TR"
  nowLabel={t('now')} invalidLabel={t('invalidDate')} />
<ChipGroup mode="multi" value={statuses} onChange={setStatuses} options={statusOptions} />
```

- Every touch target is at least 48px. Lower it per component with `minHitSize`.
- Labels double as accessibility labels, and roles and states (`switch`, `checkbox`, `radio`,
  `tab`) are set on native and web. Errors are announced through a live region.
- On the web, Space toggles checkboxes and switches; radio groups (`ChoiceList`,
  `SegmentedControl`, single `ChipGroup`) and `Tabs` are a single Tab stop whose options are
  chosen with the arrow keys, Home and End. Keyboard focus draws a ring in `semantic.focus`.
- The focusable input of a text field is the full `minTouchSize` high, border included.
- `NumberField` accepts both `,` and `.` as the decimal separator and shows the one used by
  `locale`. `DateTimeField` parses typed text: `tr-TR` uses `dd.MM.yyyy HH:mm`, a leading
  four-digit year is always read as ISO, and `mode` can be `date`, `time` or `datetime`.
- `Switch` is drawn with Views rather than the RN `Switch`, so no white thumb appears in dark
  themes. Inputs take their placeholder, selection and cursor colours from the palette.
- `Tabs` renders only the tab bar; render the selected tab's content yourself.
- `ToggleButtonGroup` is a toolbar of toggle buttons (`aria-pressed` on the web); `multiple={false}`
  keeps at most one pressed. Pressed buttons are filled and bold, released ones outlined. An item's
  `label` is its accessibility label and is shown as text when it has no `icon` or `showLabel` is set.
- `ColorSwatchPicker` is a radio group of round swatches; the default `COLOR_SWATCHES` are the
  Okabe–Ito colours plus black, grey and white. The selected swatch gets a thick ring and a check in
  black or white, whichever is readable on it.
- `FilePickerButton` opens a hidden `<input type="file">` on the web (`accept`, `multiple`) and
  hands `onFiles` a list of `PickedFile` (`name`, `size`, `type`, `arrayBuffer()`, the web `File` in
  `native`). `dropZone` adds a drag-and-drop area on the web. On native it calls the app's
  `pickNative` (e.g. built on `expo-document-picker`) and is disabled without one.
- The controls contain no text of their own; pass translated labels through props.

### Data display

`ListRow`, `Section`, `Card`, `Badge`, `EmptyState`, `ScreenHeader`, `DataTable`, `Timeline`, `QrCode` and the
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
fit and turns into stacked cards below `compactBreakpoint` (640). On the web the wide layout carries
`table`, `row`, `columnheader` (with `aria-sort`) and `cell` roles. `Section` uppercases its title
with `toLocaleUpperCase(locale)`. `ScreenHeader` has no navigation or safe-area dependency; wire
`onBack` and insets in the app.

`printPage()` opens the browser's print dialog (no-op on native). Content inside `NoPrint` is left
out of the printout, `PrintOnly` content appears only there, and `PRINT_PAGE_STYLE` sets A4 margins
and a white page. For another page, `setPrintPageStyle({ size: 'A3', orientation: 'landscape' })`
installs an overriding `@page` rule (`margin` defaults to `12mm`, `null` removes it again), and
`printPage(opts)` does the same right before printing. `printPageStyle(opts)` returns the CSS text.

`AboutScreen` also accepts `header`, `footer` (e.g. the version), `scrollEnabled`, `contentStyle`,
and per section `footnote` and two kinds of entries: `links` are URL pill buttons side by side,
`items` are stacked title/subtitle rows (selectable text, e.g. a data source with its licence) that
can take an `onPress`. `profile` is optional.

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
| `Popover` | Panel placed next to `anchorRef` (`placement` `bottom-start` by default, flipped and kept inside the window). Closes on an outside press, Android back and Escape. |
| `Menu` | Action list in a `Popover`; `trigger` renders the opener and gets `onPress`, `ref` and `expanded`. Arrow keys, Home and End move between items on the web. Items with `checked` defined are checkboxes and leave the menu open. |
| `Tooltip` | Label for the wrapped control: on hover and keyboard focus on the web (also over disabled controls, Escape hides it), on long press on native. The label is also the wrapper's `accessibilityHint`. |

```tsx
<Menu
  accessibilityLabel={t('mapOptions')}
  trigger={({ onPress, ref }) => (
    <View ref={ref} collapsable={false}>
      <Button label={t('options')} onPress={onPress} />
    </View>
  )}
  items={[
    { key: 'grid', label: t('showGrid'), checked: showGrid, onSelect: toggleGrid },
    { key: 'clear', label: t('clear'), destructive: true, onSelect: clear },
  ]}
/>
```

Like the other components they contain no text of their own, so labels such as `closeLabel` and
`cancelLabel` are required props. Touch targets are at least 48px; lower it with `minHitSize`.

### Layout and shortcuts

`SplitView` puts a flexible `primary` pane and a fixed-width `secondary` pane (`side="end"` or
`"start"`) in a row, with a handle between them. Drag the handle, or focus it on the web and use the
arrow keys (16px, 64px with Shift), Home / End (`minSize` / `maxSize`) and Enter or Space to collapse
and reopen the secondary pane. Dragging it well below `minSize` collapses it too. `size` and
`collapsed` can be controlled (`onSizeChange`, `onCollapsedChange`) or left to the component
(`defaultSize` 400, between `minSize` 280 and `maxSize` 720). `handleLabel` names the handle.

```tsx
<SplitView primary={<Map />} secondary={<Panel />} size={width} onSizeChange={setWidth}
  collapsed={collapsed} onCollapsedChange={setCollapsed} handleLabel={t('resizePanel')} />
```

`useHotkeys(bindings, { enabled })` adds one `keydown` listener on the web (a no-op on native).
`keys` is e.g. `'s'`, `'Escape'`, `'/'`, `'mod+k'` (Ctrl or Cmd) or `'shift+?'`; letters are case
insensitive. Shortcuts are ignored while focus is in an input, textarea, select or contenteditable
element unless `allowInInputs`, and call `preventDefault` unless `preventDefault: false`.
`matchHotkey(keys, event)` is the pure matcher behind it.

```tsx
useHotkeys([
  { keys: 'mod+k', handler: openSearch },
  { keys: 'Escape', handler: closePanel, allowInInputs: true },
]);
```

### Field components

Large, glove-friendly controls for outdoor use. Like the rest they contain no text of their own,
take colours only from the palette (so the `night` theme stays red-only), and every touch target is
at least `minTouchSize` (48); primary actions are at least 56.

#### HoldButton

Press and hold until the bar is full to confirm; releasing early cancels and calls nothing.

```tsx
<HoldButton
  label={t('finish')}
  kind="danger"
  durationMs={2000}
  accessibilityHint={t('hold_hint')}
  armedAnnouncement={t('activate_again')}
  onHoldStart={() => Vibration.vibrate(20)}
  onHoldCancel={() => Vibration.cancel()}
  onConfirm={finish}
/>
<HoldButton label={t('sos')} icon="!" hideLabel shape="round" size={72} kind="danger" onConfirm={sos} />
```

Props: `label`, `onConfirm`, `durationMs` (2000), `onHoldStart`, `onHoldCancel`, `onProgress(0..1)`,
`onArm`, `armedAnnouncement`, `armedValueText` (accessibility value while armed, default
`armedAnnouncement`), `confirmWindowMs` (4000), `kind` (`primary`, `secondary`, `danger`),
`size` (`md`, `lg` (default) or a height in dp), `shape` (`rect`, `round`), `icon`, `hideLabel`,
`accessibilityHint`, `accessibilityLabel`, `disabled`, `fullWidth`, `style`, `testID`.

Screen readers cannot hold, so the button exposes an `activate` accessibility action: the first
activation arms it (announces `armedAnnouncement`, draws a focus-coloured border), a second one within
`confirmWindowMs` confirms. Only RN `Animated` is used. The logic is the pure `holdReducer(state,
event, { durationMs, confirmWindowMs })` state machine (`HOLD_IDLE` start state, events `pressIn`,
`pressOut`, `tick`, `activate`, `reset`), with `holdProgress(elapsedMs, durationMs)` (0..1) and
`holdProgressDone(elapsedMs, durationMs)`, all exported for tests.

#### StatGrid and StatTile

```tsx
<StatGrid columns={3}>
  <StatTile value="2.4" unit="km" label={t('distance')} />
  <StatTile value="01:12" label={t('elapsed')} caption={t('since', { time })} />
  <StatTile value={78} unit="%" label={t('battery')} tone="warning" onPress={openBattery} />
</StatGrid>
```

`StatGrid` takes 2 to 4 `columns` (default 2) and a `gap`; the last row keeps the column width.
`StatTile` takes `value`, `label`, `unit`, `caption`, `tone`, `valueSize` (32) and an optional
`onPress`; screen readers hear "label, value unit, caption" unless `accessibilityLabel` is given.

#### PhotoStrip

```tsx
<PhotoStrip
  photos={photos} // { key, uri, accessibilityLabel? }[]
  onAdd={pickPhoto}
  addLabel={t('add_photo')}
  onRemove={(key) => removePhoto(key)}
  removeLabel={t('remove_photo')}
  thumbnailHint={t('long_press_to_remove')}
  photoLabel={(i, n) => t('photo_n_of_m', { n: i + 1, m: n })}
  maxPhotos={5}
/>
```

A horizontal row of thumbnails (`thumbnailSize`, default 88) and an add tile. Long-pressing a
thumbnail calls `onRemove(key)`; screen readers get a `remove` action named `removeLabel`.
`onPressPhoto(key)`, `addIcon` and `disabled` are optional.

#### StepperField

```tsx
<StepperField label={t('spacing')} value={spacing} onChange={setSpacing} min={5} max={100} step={5}
  unit="m" presets={[10, 20, 50]} decrementLabel={t('decrease')} incrementLabel={t('increase')} />
```

Large −/+ buttons (56 with the default `size="lg"`), a big value and optional preset chips
(`presets` as numbers or `{ value, label }`, `presetsLabel`). The value stays on the step grid
counted from `min` and inside `[min, max]`; presets are clamped only. The value is `adjustable` for
screen readers. `formatValue`, `helper` and `disabled` are optional. The pure helpers are
`clampStep(value, step, min?, max?)` (snap to the nearest grid value and clamp) and
`stepValue(value, direction, step, min?, max?)` (the next grid value up or down).

#### AttentionOverlay

```tsx
<AttentionOverlay
  visible={overdue}
  title={t('check_in_now')}
  message={t('no_report_for', { minutes: 15 })}
  dismissable={false}
  blink
  actions={[{ label: t('i_am_ok'), onPress: checkIn }, { label: t('later'), onPress: snooze }]}
/>
```

A full-screen `Modal` with a coloured title band (`tone`: `danger` or `primary`), a frame, body
(`message` and `children`) and large full-width `actions` (`label`, `onPress`, `kind`, ...). With
`dismissable={false}` Android back and Escape do nothing. `blink` pulses the frame every
`blinkPeriodMs` (1000, never faster than 1400 to stay under 3 flashes per second) unless the OS reduce motion setting is on. The title is announced when the
overlay opens.

### Bug report form

`BugReportSheet` is a bug report / suggestion form in a `Sheet`: a required message, an optional name and e-mail,
a note on what goes with the report, then a sent state. It has no text and no backend of its own: pass translated
`labels` and an `onSubmit({ message, name, email })` that returns a promise; a rejection shows `labels.submitFailed`
and keeps what was typed. The fields cap at `BUG_REPORT_MAX_MESSAGE_LENGTH` (4000), `BUG_REPORT_MAX_NAME_LENGTH`
(100) and `BUG_REPORT_MAX_EMAIL_LENGTH` (200); keep the same limits in the backend rules.

`BugReportProvider` holds one sheet for the whole app. Its `onSubmit` also gets the `screen` last passed to
`setCurrentScreen`; `useBugReport()` gives `openBugReport`, `closeBugReport`, `isOpen`, `setCurrentScreen` and
`submittedCount` (goes up after each report, so a list of reports knows to reload). Opening on a phone shake stays
in the app: call `openBugReport` from its shake detector while `isOpen` is false.

```tsx
<BugReportProvider
  labels={{ title: t('bugReport.title'), message: t('bugReport.message'), /* ... */ }}
  initialName={user?.displayName}
  onSubmit={({ message, name, email, screen }) => submitBugReport({ message, name, email, screen })}
>
  <App />
</BugReportProvider>
```

### SVG entry

`@msarinc/ui/svg` holds the components that draw with `react-native-svg` (>= 15). It is an optional
peer dependency, so only apps that import this entry install it. The entry shares the theme context
with the main and lean entries.

```tsx
import { LineChart, QrCode } from '@msarinc/ui/svg';

<LineChart
  values={elevations}
  accessibilityLabel={t('elevation_summary')}
  yLabels={[{ value: 1000, label: '1000 m' }]}
  xLabels={[{ index: 0, label: '0 km' }, { index: elevations.length - 1, label: '6.5 km' }]}
  selectedIndex={index}
  onScrub={setIndex}
  onScrubEnd={() => setIndex(null)}
/>
<QrCode value={payload} size={240} level="Q" quietZone={4} accessibilityLabel={t('share_code')} />
```

`LineChart` draws evenly spaced `values` as an `area` (default) or `line` (`variant`), with
optional `minY`/`maxY`, axis labels, `tone`, `height` (180) and `strokeWidth`. Moving a finger over
it calls `onScrub(index)` with the nearest point whenever it changes; with `onScrub` set it is also
`adjustable` for screen readers, which read `accessibilityValueText(index)` (default: the number)
for the selected point. Only a mostly horizontal drag scrubs, so a parent `ScrollView` can still
scroll vertically. `scrubIndex(x, width, count)` and `chartRange(values, min?, max?)`
are the pure helpers behind it.

`QrCode` encodes `value` as UTF-8 with `qrcode-generator` at error correction `level` (`L`, `M`
(default), `Q`, `H`) and draws it `size` dp wide including a `quietZone` (4 modules). Modules are
always darker than the background: the theme's text and surface colours, swapped in dark themes.
Text too long for a QR code calls `onError` and draws an empty square. `qrMatrix(value, level)`
returns the modules as `boolean[][]` (true is dark, no quiet zone) and throws when the text does not fit.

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

## License

[GPL-3.0](LICENSE)
