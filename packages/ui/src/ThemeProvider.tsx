import React from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { ThemeStorageAdapter } from '@msarinc/theme-core';
import { BaseThemeProvider, useTheme, type ThemeContextValue, type ThemeProviderProps } from './BaseThemeProvider';

export { useTheme };
export type { ThemeContextValue, ThemeProviderProps };

const createAsyncStorageAdapter = (key: string): ThemeStorageAdapter<string> => ({
  get: () => AsyncStorage.getItem(key),
  set: (preference) => AsyncStorage.setItem(key, preference),
});

/** BaseThemeProvider that keeps the preference in AsyncStorage unless `storage` is given. */
export const ThemeProvider: React.FC<ThemeProviderProps> = ({ storage, storageKey = 'theme', ...props }) => {
  // BaseThemeProvider reads storage once, on mount.
  return <BaseThemeProvider {...props} storage={storage ?? createAsyncStorageAdapter(storageKey)} />;
};
