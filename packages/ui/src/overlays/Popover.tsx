import React, { useEffect, useState, type ReactNode } from 'react';
import { Modal, StyleSheet, View, useWindowDimensions, type LayoutChangeEvent } from 'react-native';
import { RADIUS } from '@msarinc/theme-core';
import { SHADOW } from '../createBaseStyles';
import { useOverlayTheme, webFixedFill, webModalLabel } from './shared';

export type PopoverPlacement = 'bottom-start' | 'bottom-end' | 'top-start' | 'top-end';

export interface PopoverProps {
  open: boolean;
  /** Called on an outside press, Android back and Escape on the web. */
  onClose: () => void;
  /** The element the popover is placed next to. */
  anchorRef: React.RefObject<View | null>;
  /** Default: 'bottom-start'. Flips to the other side when it does not fit. */
  placement?: PopoverPlacement;
  children: ReactNode;
  accessibilityLabel?: string;
  testID?: string;
}

type Rect = { x: number; y: number; width: number; height: number };

const GAP = 4;
const EDGE = 8;

export function placePopover(
  anchor: Rect,
  content: { width: number; height: number },
  viewport: { width: number; height: number },
  placement: PopoverPlacement,
): { top: number; left: number } {
  const [vertical, horizontal] = placement.split('-') as ['top' | 'bottom', 'start' | 'end'];
  const below = anchor.y + anchor.height + GAP;
  const above = anchor.y - GAP - content.height;
  const fitsBelow = below + content.height <= viewport.height - EDGE;
  const fitsAbove = above >= EDGE;
  let top = vertical === 'bottom' ? (fitsBelow || !fitsAbove ? below : above) : fitsAbove || !fitsBelow ? above : below;
  top = Math.max(EDGE, Math.min(top, viewport.height - EDGE - content.height));
  let left = horizontal === 'start' ? anchor.x : anchor.x + anchor.width - content.width;
  left = Math.max(EDGE, Math.min(left, viewport.width - EDGE - content.width));
  return { top, left };
}

/** A floating panel next to an anchor element, inside a transparent Modal that closes on an outside press. */
export function Popover({
  open,
  onClose,
  anchorRef,
  placement = 'bottom-start',
  children,
  accessibilityLabel,
  testID,
}: PopoverProps) {
  const { colors, borderWidth } = useOverlayTheme();
  const viewport = useWindowDimensions();
  const [anchor, setAnchor] = useState<Rect | null>(null);
  const [content, setContent] = useState<{ width: number; height: number } | null>(null);

  useEffect(() => {
    if (!open) {
      setAnchor(null);
      setContent(null);
      return;
    }
    const node = anchorRef.current;
    if (!node) {
      setAnchor({ x: viewport.width / 2, y: viewport.height / 2, width: 0, height: 0 });
      return;
    }
    node.measureInWindow((x, y, width, height) => setAnchor({ x, y, width, height }));
  }, [open, anchorRef, viewport.width, viewport.height]);

  const position =
    anchor && content ? placePopover(anchor, content, viewport, placement) : { top: 0, left: 0 };

  const onLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    if (!content || content.width !== width || content.height !== height) setContent({ width, height });
  };

  return (
    <Modal
      visible={open}
      transparent
      animationType="none"
      onRequestClose={onClose}
      statusBarTranslucent
      supportedOrientations={['portrait', 'landscape']}
      {...webModalLabel(accessibilityLabel)}
    >
      <View style={styles.root}>
        {/* A responder View, not a Pressable: the web focus trap would give a focusable backdrop the initial focus. */}
        <View
          style={StyleSheet.absoluteFill}
          onStartShouldSetResponder={() => true}
          onResponderRelease={onClose}
          accessible={false}
          importantForAccessibility="no"
        />
        <View
          testID={testID}
          accessibilityViewIsModal
          accessibilityLabel={accessibilityLabel}
          onLayout={onLayout}
          style={[
            styles.panel,
            {
              top: position.top,
              left: position.left,
              maxWidth: viewport.width - 2 * EDGE,
              maxHeight: viewport.height - 2 * EDGE,
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderWidth,
              // Hidden until both the anchor and the panel are measured, so it never flashes at 0,0.
              opacity: anchor && content ? 1 : 0,
            },
          ]}
        >
          {children}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, ...webFixedFill },
  panel: { position: 'absolute', borderRadius: RADIUS.md, overflow: 'hidden', ...SHADOW.md },
});
