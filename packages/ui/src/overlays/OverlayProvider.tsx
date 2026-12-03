import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import ConfirmDialog from './ConfirmDialog';
import { ToastProvider, type ToastProviderProps } from './Toast';

export interface ConfirmOptions {
  title: string;
  message?: string;
  confirmLabel: string;
  cancelLabel: string;
  destructive?: boolean;
}

export type ConfirmFn = (options: ConfirmOptions) => Promise<boolean>;

export interface OverlayProviderProps {
  children: React.ReactNode;
  /** Default: 'bottom'. */
  toastPlacement?: ToastProviderProps['placement'];
  /** Distance of toasts from the screen edge. Default: 16. */
  toastOffset?: number;
  minHitSize?: number;
}

type PendingConfirm = { options: ConfirmOptions; resolve: (confirmed: boolean) => void };

const ConfirmContext = createContext<ConfirmFn | undefined>(undefined);

/** Hosts useConfirm dialogs and useToast toasts. Place it once, inside ThemeProvider. */
export function OverlayProvider({ children, toastPlacement, toastOffset, minHitSize }: OverlayProviderProps) {
  const [queue, setQueue] = useState<PendingConfirm[]>([]);
  const queueRef = useRef(queue);
  queueRef.current = queue;

  const confirm = useCallback<ConfirmFn>(
    (options) => new Promise<boolean>((resolve) => setQueue((prev) => [...prev, { options, resolve }])),
    [],
  );

  useEffect(() => () => queueRef.current.forEach((pending) => pending.resolve(false)), []);

  const current = queue[0];
  const settle = (confirmed: boolean) => {
    if (!current) return;
    current.resolve(confirmed);
    setQueue((prev) => prev.filter((pending) => pending !== current));
  };
  // Keeps the text in place while the dialog fades out.
  const shown = useRef<ConfirmOptions | undefined>(undefined);
  if (current) shown.current = current.options;
  const options = shown.current;

  return (
    <ToastProvider placement={toastPlacement} offset={toastOffset} minHitSize={minHitSize}>
      <ConfirmContext.Provider value={confirm}>
        {children}
        <ConfirmDialog
          visible={!!current}
          title={options?.title ?? ''}
          message={options?.message}
          confirmLabel={options?.confirmLabel ?? ''}
          cancelLabel={options?.cancelLabel ?? ''}
          destructive={options?.destructive}
          onConfirm={() => settle(true)}
          onCancel={() => settle(false)}
          minHitSize={minHitSize}
        />
      </ConfirmContext.Provider>
    </ToastProvider>
  );
}

/** Returns a function that shows a themed confirm dialog and resolves to true when confirmed. */
export function useConfirm(): ConfirmFn {
  const ctx = useContext(ConfirmContext);
  if (!ctx) throw new Error('useConfirm must be used within an OverlayProvider');
  return ctx;
}
