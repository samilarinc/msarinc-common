import React from 'react';
import Dialog from './Dialog';

export interface ConfirmDialogProps {
  visible: boolean;
  title: string;
  message?: string;
  confirmLabel: string;
  cancelLabel: string;
  /** Styles the confirm action as dangerous, e.g. for deletes. */
  destructive?: boolean;
  onConfirm: () => void;
  /** Also called on backdrop press, Android back and Escape. */
  onCancel: () => void;
  minHitSize?: number;
  testID?: string;
}

export default function ConfirmDialog({
  visible,
  title,
  message,
  confirmLabel,
  cancelLabel,
  destructive,
  onConfirm,
  onCancel,
  minHitSize,
  testID,
}: ConfirmDialogProps) {
  return (
    <Dialog
      visible={visible}
      title={title}
      message={message}
      onRequestClose={onCancel}
      minHitSize={minHitSize}
      testID={testID}
      actions={[
        { label: cancelLabel, kind: 'secondary', onPress: onCancel },
        { label: confirmLabel, kind: destructive ? 'danger' : 'primary', onPress: onConfirm },
      ]}
    />
  );
}
