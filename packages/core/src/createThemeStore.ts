import { ThemePreference, isThemePreference } from './palettes';

export interface ThemeStorageAdapter<P extends string = ThemePreference> {
  get(): P | null | Promise<P | null>;
  set(preference: P): void | Promise<void>;
}

export interface ThemeStoreOptions<P extends string = ThemePreference> {
  storage: ThemeStorageAdapter<P>;
  defaultPreference?: P;
  onChange: (preference: P) => void;
  /** Decides which stored values are kept on hydrate. Default: isThemePreference. */
  isValid?: (value: unknown) => value is P;
}

export interface ThemeStore<P extends string = ThemePreference> {
  getPreference(): P;
  setPreference(preference: P): void | Promise<void>;
  hydrate(): void | Promise<void>;
}

// The store only knows the preference: turning 'system' into a concrete theme needs the
// device's color scheme, which is the UI layer's job (see resolveTheme).
export function createThemeStore<P extends string = ThemePreference>(options: ThemeStoreOptions<P>): ThemeStore<P> {
  const { storage, onChange } = options;
  const isValid = options.isValid ?? (isThemePreference as (value: unknown) => value is P);
  let current: P = options.defaultPreference ?? ('light' as P);

  const apply = (saved: unknown) => {
    if (isValid(saved)) {
      current = saved;
      onChange(current);
    }
  };

  const setPreference = (preference: P) => {
    current = preference;
    onChange(current);
    return storage.set(preference);
  };

  const hydrate = () => {
    const result = storage.get();
    if (result instanceof Promise) return result.then(apply);
    apply(result);
  };

  return { getPreference: () => current, setPreference, hydrate };
}
