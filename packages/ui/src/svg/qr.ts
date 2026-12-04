import qrcode from 'qrcode-generator';

export type QrErrorCorrectionLevel = 'L' | 'M' | 'Q' | 'H';

// qrcode-generator keeps only the low byte of each UTF-16 unit, so the text is turned into a
// one-char-per-byte UTF-8 string first.
function utf8ByteString(text: string): string {
  let out = '';
  for (const char of text) {
    const code = char.codePointAt(0) ?? 0;
    if (code < 0x80) out += String.fromCharCode(code);
    else if (code < 0x800) out += String.fromCharCode(0xc0 | (code >> 6), 0x80 | (code & 0x3f));
    else if (code < 0x10000)
      out += String.fromCharCode(0xe0 | (code >> 12), 0x80 | ((code >> 6) & 0x3f), 0x80 | (code & 0x3f));
    else
      out += String.fromCharCode(
        0xf0 | (code >> 18),
        0x80 | ((code >> 12) & 0x3f),
        0x80 | ((code >> 6) & 0x3f),
        0x80 | (code & 0x3f),
      );
  }
  return out;
}

/**
 * QR modules of `value` (UTF-8, byte mode, smallest version that fits) as rows of booleans, true
 * for dark, without the quiet zone. Throws when the text does not fit a version 40 code at `level`.
 */
export function qrMatrix(value: string, level: QrErrorCorrectionLevel = 'M'): boolean[][] {
  const qr = qrcode(0, level);
  qr.addData(utf8ByteString(value), 'Byte');
  try {
    qr.make();
  } catch (error) {
    // The library throws plain strings.
    throw error instanceof Error ? error : new Error(String(error));
  }
  const n = qr.getModuleCount();
  return Array.from({ length: n }, (_, row) => Array.from({ length: n }, (_, col) => qr.isDark(row, col)));
}
