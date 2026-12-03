import { useEffect, useState } from 'react';
import { Platform, type ViewStyle } from 'react-native';

// Browsers only show focus rings after keyboard use (:focus-visible); inline styles can't use that
// selector, so the last input modality is tracked instead. Listeners are added on first use, not on import.
let keyboardModality = false;
let listening = false;

function listenForModality() {
  const doc = (globalThis as { document?: any }).document;
  if (listening || !doc) return;
  listening = true;
  doc.addEventListener('keydown', () => (keyboardModality = true), true);
  doc.addEventListener('pointerdown', () => (keyboardModality = false), true);
}

// Outline props are missing from the TextStyle/ViewStyle typings of older React Native versions (e.g. 0.76).
const asStyle = (style: Record<string, string | number>) => style as unknown as ViewStyle;

export const webOutlineNone: ViewStyle = Platform.OS === 'web' ? asStyle({ outlineStyle: 'none' }) : {};

const ring = (color: string) => asStyle({ outlineColor: color, outlineStyle: 'solid', outlineWidth: 2, outlineOffset: 2 });

/**
 * Web-only style for a Pressable style callback: a ring in `color` while focused from the keyboard, and no
 * browser default ring otherwise. `state` is react-native-web's interaction state, which has `focused`.
 */
export function focusRingStyle(state: object, color: string): ViewStyle | undefined {
  if (Platform.OS !== 'web') return undefined;
  listenForModality();
  return (state as { focused?: boolean }).focused && keyboardModality ? ring(color) : webOutlineNone;
}

/** Web-only keyboard focus ring; spread `handlers` onto the pressable and add `ringStyle` to its style. */
export function useFocusRing(color: string) {
  const [visible, setVisible] = useState(false);
  const isWeb = Platform.OS === 'web';

  useEffect(() => {
    if (isWeb) listenForModality();
  }, [isWeb]);

  const handlers = isWeb
    ? { onFocus: () => setVisible(keyboardModality), onBlur: () => setVisible(false) }
    : {};
  const ringStyle: ViewStyle | undefined = visible ? ring(color) : undefined;
  return { handlers, ringStyle };
}
