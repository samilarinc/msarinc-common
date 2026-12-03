import React, { createContext, useContext, useEffect, useMemo, useRef, useState, ReactNode } from 'react';
import { Appearance, Platform, useColorScheme } from 'react-native';
import {
  DEFAULT_MIN_TOUCH_SIZE,
  PALETTES,
  ThemeName,
  ThemePreference,
  createThemeStore,
  isThemePreference,
  resolveSemanticColors,
  resolveTheme,
  type Palette,
  type SemanticColors,
  type ThemeDefinition,
  type ThemeStorageAdapter,
} from '@msarinc/theme-core';

export type ThemeContextValue = {
  /** The theme actually in effect; 'system' is already resolved, an extra theme reports its base. */
  theme: ThemeName;
  /** What the user picked, including 'system'; an extra theme reports its base. */
  preference: ThemePreference;
  colors: Palette;
  setTheme: (preference: ThemePreference | (string & {})) => void;
  /** Like theme, but an active extra theme reports its own name. */
  activeTheme: string;
  /** Like preference, but an active extra theme reports its own name. */
  activePreference: string;
  scheme: 'light' | 'dark';
  minTouchSize: number;
  semantic: SemanticColors;
  borderWidth: number;
};

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

export interface ThemeProviderProps {
  children: ReactNode;
  /** Used until a saved preference is found. Default: 'light'. */
  defaultTheme?: ThemePreference;
  /** The app's own brand palettes. Default: PALETTES from @msarinc/theme-core. */
  palettes?: Record<ThemeName, Palette>;
  /** Render nothing until the saved preference is read, so a saved dark theme never flashes light. */
  waitUntilHydrated?: boolean;
  /** Where the preference is kept. A synchronous get() is read before the first render. */
  storage?: ThemeStorageAdapter<string>;
  /** Key used by the default AsyncStorage adapter of ThemeProvider. Default: 'theme'. */
  storageKey?: string;
  /** Opt-in themes beyond the built-in ones, e.g. EXTRA_THEMES. */
  extraThemes?: Record<string, ThemeDefinition>;
  /** Minimum touch target of the library's newer components. Default: 48. */
  minTouchSize?: number;
}

const createMemoryStorage = (): ThemeStorageAdapter<string> => {
  let value: string | null = null;
  return {
    get: () => value,
    set: (preference) => {
      value = preference;
    },
  };
};

/** ThemeProvider without a storage dependency: the preference lives in memory unless `storage` is given. */
export const BaseThemeProvider: React.FC<ThemeProviderProps> = ({
  children,
  defaultTheme = 'light',
  palettes = PALETTES,
  waitUntilHydrated = false,
  storage,
  extraThemes,
  minTouchSize = DEFAULT_MIN_TOUCH_SIZE,
}) => {
  const systemScheme = useColorScheme();
  const extraRef = useRef(extraThemes);
  extraRef.current = extraThemes;
  const setPreferenceRef = useRef<(preference: string) => void>(() => {});

  const isValid = (value: unknown): value is string =>
    isThemePreference(value) || (typeof value === 'string' && !!extraRef.current?.[value]);

  // Created once; a synchronous storage (e.g. MMKV) is read here so the first render is already right.
  const [init] = useState(() => {
    const store = createThemeStore<string>({
      storage: storage ?? createMemoryStorage(),
      defaultPreference: defaultTheme,
      isValid,
      onChange: (preference) => setPreferenceRef.current(preference),
    });
    let pending: Promise<void> | undefined;
    try {
      const result = store.hydrate();
      if (result) pending = result;
    } catch {}
    return { store, initial: store.getPreference(), pending };
  });

  const [rawPreference, setRawPreference] = useState<string>(init.initial);
  setPreferenceRef.current = setRawPreference;
  const [ready, setReady] = useState(!init.pending);

  useEffect(() => {
    init.pending?.catch(() => {}).finally(() => setReady(true));
  }, [init]);

  const extra = isThemePreference(rawPreference) ? undefined : extraThemes?.[rawPreference];
  const preference: ThemePreference = extra
    ? extra.base
    : isThemePreference(rawPreference)
      ? rawPreference
      : 'light';
  const theme = resolveTheme(preference, systemScheme);
  const colors = extra ? extra.palette : palettes[theme];
  const scheme = theme === 'light' ? 'light' : 'dark';
  const activePreference = extra ? rawPreference : preference;
  const activeTheme = extra ? rawPreference : theme;
  const borderWidth = extra?.borderWidth ?? 1;

  // Keyboards, date pickers and system dialogs follow the app theme. With 'system' the override
  // is cleared so the device setting stays readable. 'unspecified' is missing from the RN 0.76
  // typings this package builds against, but the apps run newer RN versions that accept it.
  useEffect(() => {
    if (Platform.OS === 'web') return;
    Appearance.setColorScheme(preference === 'system' ? ('unspecified' as never) : scheme);
  }, [preference, scheme]);

  useEffect(() => {
    // This package is built without the DOM lib.
    const doc = (globalThis as { document?: any }).document;
    if (Platform.OS !== 'web' || !doc) return;
    doc.querySelector('meta[name="theme-color"]')?.setAttribute('content', colors.background);
    doc.body.style.backgroundColor = colors.background;
    doc.documentElement.style.colorScheme = scheme;
  }, [colors.background, scheme]);

  const value = useMemo<ThemeContextValue>(
    () => ({
      theme,
      preference,
      colors,
      setTheme: (next) => {
        if (isValid(next)) init.store.setPreference(next);
      },
      activeTheme,
      activePreference,
      scheme,
      minTouchSize,
      semantic: resolveSemanticColors(colors, theme),
      borderWidth,
    }),
    [theme, preference, colors, activeTheme, activePreference, scheme, minTouchSize, borderWidth, init],
  );

  if (waitUntilHydrated && !ready) return null;

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export const useTheme = (): ThemeContextValue => {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within a ThemeProvider');
  return ctx;
};
