import React, { useEffect, useMemo } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';
import { relativeLuminance } from '@msarinc/theme-core';
import { useTheme } from '../BaseThemeProvider';
import { qrMatrix, type QrErrorCorrectionLevel } from './qr';

export interface QrCodeProps {
  value: string;
  /** Side in dp, quiet zone included. Default: 200. */
  size?: number;
  /** Default: 'M'. */
  level?: QrErrorCorrectionLevel;
  /** Light border in modules around the code; scanners expect 4. Default: 4. */
  quietZone?: number;
  accessibilityLabel: string;
  /** Called when value does not fit a QR code at this level; an empty square is drawn instead. */
  onError?: (error: Error) => void;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

/**
 * QR code drawn with react-native-svg. Modules are always darker than the background so scanners can
 * read it: the theme's text and surface colours, swapped in dark themes.
 */
export function QrCode({ value, size = 200, level = 'M', quietZone = 4, accessibilityLabel, onError, style, testID }: QrCodeProps) {
  const { colors } = useTheme();
  const textLight = (relativeLuminance(colors.text) ?? 0) > (relativeLuminance(colors.surface) ?? 1);
  const dark = textLight ? colors.surface : colors.text;
  const light = textLight ? colors.text : colors.surface;

  const result = useMemo(() => {
    try {
      return { matrix: qrMatrix(value, level) };
    } catch (error) {
      return { error: error instanceof Error ? error : new Error(String(error)) };
    }
  }, [value, level]);

  useEffect(() => {
    if (result.error) onError?.(result.error);
  }, [result]);

  const matrix = result.matrix ?? [];
  const zone = Math.max(0, Math.round(quietZone));
  const span = matrix.length + zone * 2 || 1;
  const path = useMemo(() => {
    // One rectangle per horizontal run of dark modules keeps the path short and avoids seams inside a run.
    let d = '';
    matrix.forEach((row, y) => {
      let x = 0;
      while (x < row.length) {
        if (!row[x]) {
          x += 1;
          continue;
        }
        const start = x;
        while (x < row.length && row[x]) x += 1;
        d += `M${start + zone} ${y + zone}h${x - start}v1h${start - x}z`;
      }
    });
    return d;
  }, [matrix, zone]);

  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={accessibilityLabel}
      style={[{ width: size, height: size }, style]}
      testID={testID}
    >
      <Svg width={size} height={size} viewBox={`0 0 ${span} ${span}`}>
        <Rect x={0} y={0} width={span} height={span} fill={light} />
        {path ? <Path d={path} fill={dark} /> : null}
      </Svg>
    </View>
  );
}
