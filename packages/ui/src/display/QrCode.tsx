import React, { useMemo } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';
import { create } from 'qrcode';

export type QrErrorCorrection = 'L' | 'M' | 'Q' | 'H';

export interface QrCodeProps {
  value: string;
  /** Width and height in px, quiet zone included. Default: 240. */
  size?: number;
  /** Default: 'M'. */
  errorCorrection?: QrErrorCorrection;
  /** Dark modules. Black on white by default whatever the theme, which scanners read best. */
  color?: string;
  background?: string;
  /** Light border around the code, in modules. Default: 4, the minimum the standard asks for. */
  quietZone?: number;
  accessibilityLabel: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

/** The QR code of `value` as rows of modules, true for dark. Throws when `value` does not fit in a QR code. */
export function qrMatrix(value: string, errorCorrection: QrErrorCorrection = 'M'): boolean[][] {
  const { modules } = create(value, { errorCorrectionLevel: errorCorrection });
  const n = modules.size;
  const rows: boolean[][] = [];
  for (let r = 0; r < n; r++) {
    const row: boolean[] = [];
    for (let c = 0; c < n; c++) row.push(modules.data[r * n + c] === 1);
    rows.push(row);
  }
  return rows;
}

// One path for all dark modules, with horizontal runs merged into a single rectangle each.
function modulesPath(matrix: boolean[][], offset: number): string {
  let d = '';
  matrix.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      if (!row[x]) {
        x++;
        continue;
      }
      const start = x;
      while (x < row.length && row[x]) x++;
      d += `M${start + offset} ${y + offset}h${x - start}v1h${start - x}z`;
    }
  });
  return d;
}

/** A QR code drawn with react-native-svg. An empty or too long `value` renders only the background. */
export function QrCode({
  value,
  size = 240,
  errorCorrection = 'M',
  color = '#000000',
  background = '#ffffff',
  quietZone = 4,
  accessibilityLabel,
  style,
  testID,
}: QrCodeProps) {
  const matrix = useMemo(() => {
    if (!value) return null;
    try {
      return qrMatrix(value, errorCorrection);
    } catch {
      return null;
    }
  }, [value, errorCorrection]);

  const modules = matrix?.length ?? 21;
  const total = modules + 2 * quietZone;
  const path = matrix ? modulesPath(matrix, quietZone) : '';

  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={accessibilityLabel}
      testID={testID}
      style={[{ width: size, height: size }, style]}
    >
      <Svg width={size} height={size} viewBox={`0 0 ${total} ${total}`}>
        <Rect x={0} y={0} width={total} height={total} fill={background} />
        {path ? <Path d={path} fill={color} /> : null}
      </Svg>
    </View>
  );
}
