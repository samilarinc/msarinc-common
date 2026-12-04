import { useEffect, useRef } from 'react';
import { Platform } from 'react-native';

/** The parts of a DOM KeyboardEvent the hotkey helpers read. */
export interface KeyboardEventLike {
  key: string;
  ctrlKey: boolean;
  metaKey: boolean;
  altKey: boolean;
  shiftKey: boolean;
  target?: unknown;
  preventDefault?: () => void;
}

export interface HotkeyBinding {
  /** E.g. 's', 'Escape', '1', '/', 'mod+k', 'shift+?'. 'mod' is Ctrl, or Cmd on Apple platforms; either is accepted. */
  keys: string;
  handler: (e: KeyboardEventLike) => void;
  /** Also fire while focus is in an input, textarea, select or contenteditable element. Default: false. */
  allowInInputs?: boolean;
  /** Default: true. */
  preventDefault?: boolean;
}

export interface UseHotkeysOptions {
  /** Default: true. */
  enabled?: boolean;
}

type ModifierEvent = Pick<KeyboardEventLike, 'key' | 'ctrlKey' | 'metaKey' | 'altKey' | 'shiftKey'>;

const KEY_ALIASES: Record<string, string> = {
  esc: 'escape',
  space: ' ',
  spacebar: ' ',
  plus: '+',
  up: 'arrowup',
  down: 'arrowdown',
  left: 'arrowleft',
  right: 'arrowright',
  del: 'delete',
  return: 'enter',
};

function parse(keys: string) {
  // 'mod++' and 'shift++' mean the plus key, so an empty part after a '+' is the key itself.
  const parts = keys.toLowerCase().split('+');
  const raw = parts[parts.length - 1] === '' && parts.length > 1 ? '+' : parts[parts.length - 1];
  const mods = new Set(parts.slice(0, raw === '+' ? -2 : -1).map((m) => m.trim()));
  const key = KEY_ALIASES[raw] ?? raw;
  return {
    key,
    mod: mods.has('mod'),
    ctrl: mods.has('ctrl') || mods.has('control'),
    meta: mods.has('meta') || mods.has('cmd') || mods.has('command'),
    alt: mods.has('alt') || mods.has('option'),
    shift: mods.has('shift'),
  };
}

// Shifted symbols ('?', '!', ...) already encode Shift in e.key, so Shift only has to match for letters
// and named keys when the binding does not mention it.
const isSymbol = (key: string) => key.length === 1 && !/[a-z0-9 ]/i.test(key);

/** True when `e` is the key combination described by `keys` (see HotkeyBinding.keys). Letters are case-insensitive. */
export function matchHotkey(keys: string, e: ModifierEvent): boolean {
  if (!e.key) return false;
  const want = parse(keys);
  const pressed = e.key.toLowerCase();
  if (pressed !== want.key) return false;
  if (want.mod) {
    if (!(e.ctrlKey || e.metaKey)) return false;
  } else if (!!e.ctrlKey !== want.ctrl || !!e.metaKey !== want.meta) {
    return false;
  }
  if (!!e.altKey !== want.alt) return false;
  if (want.shift) return !!e.shiftKey;
  return isSymbol(want.key) || !e.shiftKey;
}

type Target = { tagName?: string; isContentEditable?: boolean } | null | undefined;

function isEditable(target: unknown): boolean {
  const t = target as Target;
  if (!t) return false;
  const tag = t.tagName?.toLowerCase();
  return tag === 'input' || tag === 'textarea' || tag === 'select' || !!t.isContentEditable;
}

type KeyTarget = {
  addEventListener(type: 'keydown', listener: (e: KeyboardEventLike) => void): void;
  removeEventListener(type: 'keydown', listener: (e: KeyboardEventLike) => void): void;
};

/**
 * Global keyboard shortcuts on the web, with a single keydown listener on window. The first matching
 * binding wins. Shortcuts are ignored while focus is in a text field unless `allowInInputs`. No-op on native.
 */
export function useHotkeys(bindings: HotkeyBinding[], opts?: UseHotkeysOptions): void {
  const enabled = opts?.enabled ?? true;
  const ref = useRef(bindings);
  ref.current = bindings;

  useEffect(() => {
    if (Platform.OS !== 'web' || !enabled) return;
    // This package is built without the DOM lib.
    const win = (globalThis as { window?: KeyTarget }).window;
    if (!win) return;
    const listener = (e: KeyboardEventLike) => {
      const editable = isEditable(e.target);
      for (const binding of ref.current) {
        if (editable && !binding.allowInInputs) continue;
        if (!matchHotkey(binding.keys, e)) continue;
        if (binding.preventDefault !== false) e.preventDefault?.();
        binding.handler(e);
        return;
      }
    };
    win.addEventListener('keydown', listener);
    return () => win.removeEventListener('keydown', listener);
  }, [enabled]);
}
