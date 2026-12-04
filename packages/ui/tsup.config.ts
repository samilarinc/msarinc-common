import { defineConfig } from 'tsup';

export default defineConfig({
  // Both entries share one chunk with the theme context, so lean and main can be mixed.
  entry: ['src/index.ts', 'src/lean.ts'],
  format: ['esm'],
  splitting: true,
  dts: true,
  sourcemap: true,
  clean: true,
  external: [
    'react',
    'react-dom',
    'react-native',
    '@react-native-async-storage/async-storage',
    'lucide-react-native',
    'react-native-svg',
    'qrcode',
  ],
  esbuildOptions(options) {
    options.jsx = 'automatic';
  },
});
