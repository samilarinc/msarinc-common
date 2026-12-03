import { useRef } from 'react';
import { Platform } from 'react-native';

type KeyEvent = { key?: string; nativeEvent?: { key?: string }; preventDefault?: () => void };

export interface WebKeyProps {
  ref?: (node: unknown) => void;
  tabIndex?: 0 | -1;
  onKeyDown?: (e: KeyEvent) => void;
}

const keyOf = (e: KeyEvent) => e.key ?? e.nativeEvent?.key;
const isSpace = (key: string | undefined) => key === ' ' || key === 'Spacebar';

/** react-native-web only lets Space press role=button elements; checkboxes, switches and radios need it too. */
export function webSpaceKey(onPress: () => void, disabled?: boolean): WebKeyProps {
  if (Platform.OS !== 'web') return {};
  return {
    onKeyDown: (e) => {
      if (disabled || !isSpace(keyOf(e))) return;
      e.preventDefault?.();
      onPress();
    },
  };
}

const NEXT = ['ArrowRight', 'ArrowDown'];
const PREV = ['ArrowLeft', 'ArrowUp'];

/**
 * Web keyboard model of a radio group or tab list: a single Tab stop on the selected option, arrows and
 * Home/End move focus and select, Space selects. Spread the returned props onto each option's Pressable.
 */
export function useRovingGroup({
  count,
  selectedIndex,
  isDisabled,
  onSelect,
}: {
  count: number;
  selectedIndex: number;
  isDisabled?: (index: number) => boolean;
  onSelect: (index: number) => void;
}): (index: number) => WebKeyProps {
  const nodes = useRef<unknown[]>([]);
  if (Platform.OS !== 'web') return () => ({});

  const enabled = (i: number) => i >= 0 && i < count && !isDisabled?.(i);
  const find = (from: number, step: 1 | -1) => {
    for (let n = 1; n <= count; n++) {
      const i = (((from + step * n) % count) + count) % count;
      if (enabled(i)) return i;
    }
    return -1;
  };
  const first = find(-1, 1);
  const last = find(count, -1);
  const tabStop = enabled(selectedIndex) ? selectedIndex : first;

  return (index) => ({
    ref: (node) => {
      nodes.current[index] = node;
    },
    tabIndex: index === tabStop ? 0 : -1,
    onKeyDown: (e) => {
      const key = keyOf(e);
      if (isSpace(key)) {
        e.preventDefault?.();
        if (enabled(index)) onSelect(index);
        return;
      }
      let target = -1;
      if (key && NEXT.includes(key)) target = find(index, 1);
      else if (key && PREV.includes(key)) target = find(index, -1);
      else if (key === 'Home') target = first;
      else if (key === 'End') target = last;
      else return;
      e.preventDefault?.();
      if (target < 0 || target === index) return;
      (nodes.current[target] as { focus?: () => void } | undefined)?.focus?.();
      onSelect(target);
    },
  });
}
