import React, { useEffect, type ReactNode } from 'react';
import { Platform, View, type StyleProp, type ViewProps, type ViewStyle } from 'react-native';

export interface PrintPageOptions {
  /** CSS page size: 'A4', 'A3', 'A5', 'letter' or any other @page size value. Default: 'A4'. */
  size?: 'A4' | 'A3' | 'A5' | 'letter' | (string & {});
  /** Default: the browser's, usually portrait. */
  orientation?: 'portrait' | 'landscape';
  /** CSS margin. Default: '12mm'. */
  margin?: string;
}

/** The @page rule and print colour rules for the given page; a white page in every theme. */
export function printPageStyle({ size = 'A4', orientation, margin = '12mm' }: PrintPageOptions = {}): string {
  const pageSize = orientation ? `${size} ${orientation}` : size;
  return `@page { size: ${pageSize}; margin: ${margin}; }
@media print {
  html, body, #root { background: #fff !important; }
  * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
}`;
}

/** A4 page margins and a white page when printing. Injected with the NoPrint / PrintOnly rules. */
export const PRINT_PAGE_STYLE = printPageStyle();

const STYLE_ID = 'msarinc-print-style';

const PRINT_RULES = `${PRINT_PAGE_STYLE}
@media print { [data-print="hide"] { display: none !important; } }
@media not print { [data-print="only"] { display: none !important; } }`;

const PAGE_STYLE_ID = 'msarinc-print-page';

type StyleElement = { id: string; textContent: string; remove(): void };
type Doc = {
  getElementById(id: string): StyleElement | null;
  createElement(tag: string): StyleElement;
  head: { appendChild(node: unknown): void };
};

// This package is built without the DOM lib.
const getDocument = () => (globalThis as { document?: Doc }).document;

function ensurePrintStyles() {
  if (Platform.OS !== 'web') return;
  const doc = getDocument();
  if (!doc || doc.getElementById(STYLE_ID)) return;
  const el = doc.createElement('style');
  el.id = STYLE_ID;
  el.textContent = PRINT_RULES;
  doc.head.appendChild(el);
}

/**
 * Web: installs, or replaces, a page style that overrides PRINT_PAGE_STYLE, e.g. `{ size: 'A3', orientation:
 * 'landscape' }`; `null` removes it again. Does nothing on native.
 */
export function setPrintPageStyle(opts: PrintPageOptions | null): void {
  if (Platform.OS !== 'web') return;
  const doc = getDocument();
  if (!doc) return;
  // The base rules go first, so this later @page rule wins.
  ensurePrintStyles();
  const existing = doc.getElementById(PAGE_STYLE_ID);
  if (!opts) {
    existing?.remove();
    return;
  }
  const el = existing ?? doc.createElement('style');
  el.id = PAGE_STYLE_ID;
  el.textContent = printPageStyle(opts);
  if (!existing) doc.head.appendChild(el);
}

const isPageOptions = (value: unknown): value is PrintPageOptions =>
  !!value && typeof value === 'object' && ('size' in value || 'orientation' in value || 'margin' in value);

/** Opens the browser's print dialog, first applying `opts` with setPrintPageStyle when given; does nothing on native. */
export function printPage(opts?: PrintPageOptions): void {
  if (Platform.OS !== 'web') return;
  ensurePrintStyles();
  // Also used as `onPress={printPage}`, where the argument is a press event and must not reset the page style.
  if (isPageOptions(opts)) setPrintPageStyle(opts);
  (globalThis as { print?: () => void }).print?.();
}

export interface PrintWrapperProps {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

function PrintWrapper({ mode, children, style, testID }: PrintWrapperProps & { mode: 'hide' | 'only' }) {
  useEffect(ensurePrintStyles, []);
  const web = Platform.OS === 'web';
  // react-native-web turns dataSet into data-* attributes; the RN typings do not declare it.
  const dataProps = (web ? { dataSet: { print: mode } } : {}) as ViewProps;
  if (!web && mode === 'only') return null;
  return (
    <View {...dataProps} style={style} testID={testID}>
      {children}
    </View>
  );
}

/** Hidden when the page is printed. */
export function NoPrint(props: PrintWrapperProps) {
  return <PrintWrapper mode="hide" {...props} />;
}

/** Rendered only when the page is printed (web); never shown on native. */
export function PrintOnly(props: PrintWrapperProps) {
  return <PrintWrapper mode="only" {...props} />;
}
