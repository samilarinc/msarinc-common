import React, { useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  ActivityIndicator,
  Animated,
  Easing,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { RADIUS } from '@msarinc/theme-core';
import { useNativeDriver, useOverlayTheme, type FeedbackTone } from './shared';

export interface ProgressBarProps {
  /** 0..1; leave undefined while the total is unknown to show an indeterminate bar. */
  value?: number;
  accessibilityLabel: string;
  /** Default: 'primary'. */
  tone?: FeedbackTone;
  /** Bar thickness. Default: 8. */
  height?: number;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

const INDETERMINATE_SHARE = 0.35;

function useReduceMotion() {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    let alive = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((enabled) => alive && setReduce(enabled))
      .catch(() => {});
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduce);
    return () => {
      alive = false;
      sub.remove();
    };
  }, []);
  return reduce;
}

export function ProgressBar({ value, accessibilityLabel, tone = 'primary', height = 8, style, testID }: ProgressBarProps) {
  const { colors } = useOverlayTheme();
  const indeterminate = value === undefined || Number.isNaN(value);
  const clamped = indeterminate ? 0 : Math.min(1, Math.max(0, value));
  const percent = Math.round(clamped * 100);
  const [trackWidth, setTrackWidth] = useState(0);
  const reduceMotion = useReduceMotion();
  const sweep = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!indeterminate || reduceMotion || trackWidth === 0) return;
    sweep.setValue(0);
    const loop = Animated.loop(
      Animated.timing(sweep, { toValue: 1, duration: 1200, easing: Easing.inOut(Easing.ease), useNativeDriver }),
    );
    loop.start();
    return () => loop.stop();
  }, [indeterminate, reduceMotion, trackWidth, sweep]);

  const fillColor = colors.tone[tone];
  const segment = trackWidth * INDETERMINATE_SHARE;

  return (
    <View
      testID={testID}
      accessibilityRole="progressbar"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={indeterminate ? undefined : { min: 0, max: 100, now: percent, text: `${percent}%` }}
      accessibilityState={{ busy: indeterminate || clamped < 1 }}
      // react-native-web 0.21 ignores accessibilityValue and accessibilityState.
      aria-valuemin={indeterminate ? undefined : 0}
      aria-valuemax={indeterminate ? undefined : 100}
      aria-valuenow={indeterminate ? undefined : percent}
      aria-busy={indeterminate || clamped < 1}
      onLayout={(e) => setTrackWidth(e.nativeEvent.layout.width)}
      style={[styles.track, { height, borderRadius: height / 2, backgroundColor: colors.surfaceAlt, borderColor: colors.textMuted, borderWidth: StyleSheet.hairlineWidth }, style]}
    >
      {indeterminate ? (
        <Animated.View
          style={[
            styles.fill,
            {
              width: segment || `${INDETERMINATE_SHARE * 100}%`,
              backgroundColor: fillColor,
              borderRadius: height / 2,
              transform: [
                {
                  translateX: reduceMotion
                    ? (trackWidth - segment) / 2
                    : sweep.interpolate({ inputRange: [0, 1], outputRange: [-segment, trackWidth] }),
                },
              ],
            },
          ]}
        />
      ) : (
        <View
          style={[
            styles.fill,
            { width: `${clamped * 100}%`, backgroundColor: fillColor, borderRadius: height / 2 },
          ]}
        />
      )}
    </View>
  );
}

export interface SpinnerProps {
  /** Default: 'large'. */
  size?: 'small' | 'large' | number;
  /** Announced by screen readers; leave out when a nearby text already says what is loading. */
  accessibilityLabel?: string;
  /** Default: 'primary'. */
  tone?: FeedbackTone;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

/** ActivityIndicator coloured from the palette, so it never shows the platform default colour. */
export function Spinner({ size = 'large', accessibilityLabel, tone = 'primary', style, testID }: SpinnerProps) {
  const { colors } = useOverlayTheme();
  const labelled = !!accessibilityLabel;
  return (
    <ActivityIndicator
      testID={testID}
      size={size}
      color={colors.tone[tone]}
      accessible={labelled}
      accessibilityRole={labelled ? 'progressbar' : undefined}
      accessibilityLabel={accessibilityLabel}
      accessibilityState={labelled ? { busy: true } : undefined}
      importantForAccessibility={labelled ? 'yes' : 'no-hide-descendants'}
      style={style}
    />
  );
}

const styles = StyleSheet.create({
  track: { width: '100%', overflow: 'hidden' },
  fill: { position: 'absolute', left: 0, top: 0, bottom: 0 },
});
