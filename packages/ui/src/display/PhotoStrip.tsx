import React, { type ReactNode } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type AccessibilityActionEvent,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { FONT_SIZES, RADIUS, SPACING } from '@msarinc/theme-core';
import { focusRingStyle } from '../primitives/useFocusRing';
import { useDisplayTheme } from './shared';

export interface PhotoStripItem {
  key: string;
  uri: string;
  /** Default: photoLabel(index, total). */
  accessibilityLabel?: string;
}

export interface PhotoStripProps {
  photos: PhotoStripItem[];
  /** Shows the add tile at the end when set. */
  onAdd?: () => void;
  /** Text under the plus sign on the add tile, and its accessibility label. */
  addLabel: string;
  /** Long-pressing a thumbnail, or the screen reader action, calls this; confirm in the app if needed. */
  onRemove?: (key: string) => void;
  /** Screen reader action name for removing, e.g. "Remove photo". Required for onRemove to be reachable. */
  removeLabel?: string;
  /** Hint read on thumbnails, e.g. "Long press to remove". */
  thumbnailHint?: string;
  onPressPhoto?: (key: string) => void;
  /** Accessibility label of a thumbnail without its own, e.g. (i, n) => `Photo ${i + 1} of ${n}`. */
  photoLabel: (index: number, total: number) => string;
  /** Hides the add tile once photos.length reaches it. */
  maxPhotos?: number;
  /** Thumbnail side in dp (never below minTouchSize). Default: 88. */
  thumbnailSize?: number;
  /** Replaces the drawn plus sign. */
  addIcon?: ReactNode;
  disabled?: boolean;
  minHitSize?: number;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

function PlusGlyph({ color, size }: { color: string; size: number }) {
  const bar: ViewStyle = { position: 'absolute', backgroundColor: color, borderRadius: 2 };
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <View style={[bar, { width: size, height: 3 }]} />
      <View style={[bar, { width: 3, height: size }]} />
    </View>
  );
}

/** Horizontal row of thumbnails followed by an add tile. Image sources and every label come from the app. */
export default function PhotoStrip({
  photos,
  onAdd,
  addLabel,
  onRemove,
  removeLabel,
  thumbnailHint,
  onPressPhoto,
  photoLabel,
  maxPhotos,
  thumbnailSize = 88,
  addIcon,
  disabled = false,
  minHitSize,
  style,
  testID,
}: PhotoStripProps) {
  const { colors, tones, borderWidth, min, focus } = useDisplayTheme(minHitSize);
  const side = Math.max(thumbnailSize, min);
  const showAdd = !!onAdd && (maxPhotos === undefined || photos.length < maxPhotos);
  const removable = !!onRemove && !disabled;
  const tile: ViewStyle = { width: side, height: side, borderRadius: RADIUS.sm, borderWidth, borderColor: colors.border };

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={style}
      contentContainerStyle={styles.content}
      testID={testID}
    >
      {photos.map((photo, i) => {
        const actions = [
          ...(onPressPhoto ? [{ name: 'activate' as const }] : []),
          ...(removable && removeLabel ? [{ name: 'remove', label: removeLabel }] : []),
        ];
        const handleAction = (e: AccessibilityActionEvent) => {
          if (e.nativeEvent.actionName === 'remove') onRemove?.(photo.key);
          else if (e.nativeEvent.actionName === 'activate') onPressPhoto?.(photo.key);
        };
        return (
          <Pressable
            key={photo.key}
            accessibilityRole={onPressPhoto ? 'button' : 'image'}
            accessibilityLabel={photo.accessibilityLabel ?? photoLabel(i, photos.length)}
            accessibilityHint={removable ? thumbnailHint : undefined}
            accessibilityActions={actions}
            onAccessibilityAction={handleAction}
            accessibilityState={{ disabled }}
            disabled={disabled || (!onPressPhoto && !removable)}
            onPress={onPressPhoto ? () => onPressPhoto(photo.key) : undefined}
            onLongPress={removable ? () => onRemove?.(photo.key) : undefined}
            testID={testID ? `${testID}-photo-${photo.key}` : undefined}
            style={(state) => [
              tile,
              styles.thumb,
              { backgroundColor: tones.surfaceAlt },
              state.pressed && styles.pressed,
              focusRingStyle(state, focus),
            ]}
          >
            <Image source={{ uri: photo.uri }} style={styles.image} resizeMode="cover" accessibilityIgnoresInvertColors />
          </Pressable>
        );
      })}
      {showAdd ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={addLabel}
          accessibilityState={{ disabled }}
          disabled={disabled}
          onPress={onAdd}
          testID={testID ? `${testID}-add` : undefined}
          style={(state) => [
            tile,
            styles.add,
            { borderColor: colors.primary, backgroundColor: state.pressed ? tones.surfaceAlt : colors.surface },
            disabled && styles.disabled,
            focusRingStyle(state, focus),
          ]}
        >
          {addIcon ?? <PlusGlyph color={colors.primary} size={Math.round(side * 0.3)} />}
          <Text style={[styles.addLabel, { color: colors.primary }]} numberOfLines={2}>
            {addLabel}
          </Text>
        </Pressable>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { gap: SPACING.sm, paddingVertical: SPACING.xs },
  thumb: { overflow: 'hidden' },
  image: { width: '100%', height: '100%' },
  add: { alignItems: 'center', justifyContent: 'center', gap: SPACING.xs, borderStyle: 'dashed', padding: SPACING.xs },
  addLabel: { fontSize: FONT_SIZES.small, fontWeight: '600', textAlign: 'center' },
  pressed: { opacity: 0.7 },
  disabled: { opacity: 0.45 },
});
