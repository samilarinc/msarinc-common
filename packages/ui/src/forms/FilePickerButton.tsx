import React, { useEffect, useRef, useState } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { FONT_SIZES, RADIUS, SPACING } from '@msarinc/theme-core';
import { useTheme } from '../BaseThemeProvider';
import { Button, type ButtonKind } from '../primitives/Button';

export interface PickedFile {
  name: string;
  size: number;
  /** MIME type; may be empty when the platform does not know it. */
  type: string;
  arrayBuffer: () => Promise<ArrayBuffer>;
  /** The web File object, or whatever the native picker returned. */
  native?: unknown;
}

export interface FilePickerButtonProps {
  label: string;
  onFiles: (files: PickedFile[]) => void;
  /** The input's accept attribute on the web, e.g. '.gpx,.kml,application/json'. */
  accept?: string;
  multiple?: boolean;
  disabled?: boolean;
  /** Web: also render a drag-and-drop area around the button. */
  dropZone?: boolean;
  /** Text of the drop area. */
  dropLabel?: string;
  /** Native: the app's own picker, e.g. built on expo-document-picker. Without it the button is disabled on native. */
  pickNative?: () => Promise<PickedFile[]>;
  /** Default: 'secondary'. */
  kind?: ButtonKind;
  testID?: string;
}

type WebFile = { name: string; size: number; type: string; arrayBuffer(): Promise<ArrayBuffer> };
type FileListLike = { length: number; [index: number]: WebFile };
type InputElement = {
  type: string;
  accept: string;
  multiple: boolean;
  files: FileListLike | null;
  style: { display: string };
  addEventListener(type: string, listener: () => void): void;
  click(): void;
  remove(): void;
};
type Doc = { createElement(tag: 'input'): InputElement; body: { appendChild(node: unknown): void } };
type DragEventLike = { preventDefault(): void; dataTransfer?: { files?: FileListLike; dropEffect?: string } | null };
type DropTarget = {
  addEventListener(type: string, listener: (e: DragEventLike) => void): void;
  removeEventListener(type: string, listener: (e: DragEventLike) => void): void;
};

const fromWebFiles = (list: FileListLike | null | undefined): PickedFile[] => {
  const files: PickedFile[] = [];
  for (let i = 0; i < (list?.length ?? 0); i++) {
    const file = list![i];
    files.push({ name: file.name, size: file.size, type: file.type, arrayBuffer: () => file.arrayBuffer(), native: file });
  }
  return files;
};

/** Opens the platform file picker: a hidden file input on the web, `pickNative` on native. */
export function FilePickerButton({
  label,
  onFiles,
  accept,
  multiple = false,
  disabled = false,
  dropZone = false,
  dropLabel,
  pickNative,
  kind = 'secondary',
  testID,
}: FilePickerButtonProps) {
  const { colors, semantic, borderWidth } = useTheme();
  const web = Platform.OS === 'web';
  const inactive = disabled || (!web && !pickNative);
  const zone = useRef<View>(null);
  const [over, setOver] = useState(false);
  const latest = useRef({ onFiles, multiple, disabled });
  latest.current = { onFiles, multiple, disabled };

  const pick = async () => {
    if (inactive) return;
    if (!web) {
      const files = await pickNative!();
      if (files.length) onFiles(multiple ? files : files.slice(0, 1));
      return;
    }
    // This package is built without the DOM lib.
    const doc = (globalThis as { document?: Doc }).document;
    if (!doc) return;
    const input = doc.createElement('input');
    input.type = 'file';
    if (accept) input.accept = accept;
    input.multiple = multiple;
    input.style.display = 'none';
    // Safari only opens the picker of an input that is in the document.
    doc.body.appendChild(input);
    const done = () => {
      const files = fromWebFiles(input.files);
      input.remove();
      if (files.length) latest.current.onFiles(files);
    };
    input.addEventListener('change', done);
    input.addEventListener('cancel', () => input.remove());
    input.click();
  };

  useEffect(() => {
    if (!web || !dropZone) return;
    const node = zone.current as unknown as DropTarget | null;
    if (!node?.addEventListener) return;
    // dragenter/dragleave also fire for children, so the highlight follows a counter.
    let depth = 0;
    const enter = (e: DragEventLike) => {
      e.preventDefault();
      depth += 1;
      if (!latest.current.disabled) setOver(true);
    };
    const overHandler = (e: DragEventLike) => {
      e.preventDefault();
      if (e.dataTransfer) e.dataTransfer.dropEffect = latest.current.disabled ? 'none' : 'copy';
    };
    const leave = () => {
      depth = Math.max(0, depth - 1);
      if (depth === 0) setOver(false);
    };
    const drop = (e: DragEventLike) => {
      e.preventDefault();
      depth = 0;
      setOver(false);
      const { disabled: off, multiple: many, onFiles: emit } = latest.current;
      const files = fromWebFiles(e.dataTransfer?.files);
      if (off || !files.length) return;
      emit(many ? files : files.slice(0, 1));
    };
    node.addEventListener('dragenter', enter);
    node.addEventListener('dragover', overHandler);
    node.addEventListener('dragleave', leave);
    node.addEventListener('drop', drop);
    return () => {
      node.removeEventListener('dragenter', enter);
      node.removeEventListener('dragover', overHandler);
      node.removeEventListener('dragleave', leave);
      node.removeEventListener('drop', drop);
    };
  }, [web, dropZone]);

  const button = (
    <Button label={label} kind={kind} disabled={inactive} onPress={() => void pick()} testID={testID} />
  );
  if (!web || !dropZone) return button;

  return (
    <View
      ref={zone}
      testID={testID ? `${testID}-drop` : undefined}
      style={[
        styles.zone,
        {
          borderColor: over ? colors.primary : colors.border,
          borderWidth: Math.max(2, borderWidth),
          backgroundColor: over ? semantic.surfaceAlt : 'transparent',
        },
        disabled && styles.disabled,
      ]}
    >
      {dropLabel ? <Text style={[styles.dropLabel, { color: over ? colors.text : colors.textMuted }]}>{dropLabel}</Text> : null}
      {button}
    </View>
  );
}

const styles = StyleSheet.create({
  zone: {
    borderStyle: 'dashed',
    borderRadius: RADIUS.md,
    padding: SPACING.lg,
    gap: SPACING.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dropLabel: { fontSize: FONT_SIZES.medium, textAlign: 'center' },
  disabled: { opacity: 0.5 },
});
