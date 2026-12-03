import React, { useEffect, type ReactNode } from 'react';
import { Platform, View, type StyleProp, type ViewProps, type ViewStyle } from 'react-native';

/** A4 page margins and a white page when printing. Injected with the NoPrint / PrintOnly rules. */
export const PRINT_PAGE_STYLE = `@page { size: A4; margin: 12mm; }
@media print {
  html, body, #root { background: #fff !important; }
  * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
}`;

const STYLE_ID = 'msarinc-print-style';

const PRINT_RULES = `${PRINT_PAGE_STYLE}
@media print { [data-print="hide"] { display: none !important; } }
@media not print { [data-print="only"] { display: none !important; } }`;

type Doc = {
  getElementById(id: string): unknown;
  createElement(tag: string): { id: string; textContent: string };
  head: { appendChild(node: unknown): void };
};

function ensurePrintStyles() {
  if (Platform.OS !== 'web') return;
  // This package is built without the DOM lib.
  const doc = (globalThis as { document?: Doc }).document;
  if (!doc || doc.getElementById(STYLE_ID)) return;
  const el = doc.createElement('style');
  el.id = STYLE_ID;
  el.textContent = PRINT_RULES;
  doc.head.appendChild(el);
}

/** Opens the browser's print dialog; does nothing on native. */
export function printPage(): void {
  if (Platform.OS !== 'web') return;
  ensurePrintStyles();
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
