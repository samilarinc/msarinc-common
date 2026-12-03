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
  const ringStyle: ViewStyle | undefined = visible
    ? { outlineColor: color, outlineStyle: 'solid', outlineWidth: 2, outlineOffset: 2 }
    : undefined;
  return { handlers, ringStyle };
}
