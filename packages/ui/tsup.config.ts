import { defineConfig } from 'tsup';

export default defineConfig({
  // The entries share one chunk with the theme context, so lean, main and svg can be mixed.
  entry: { index: 'src/index.ts', lean: 'src/lean.ts', 'svg/index': 'src/svg/index.ts' },
  format: ['esm'],
  splitting: true,
  dts: true,
  sourcemap: true,
  clean: true,
  external: ['react', 'react-dom', 'react-native', '@react-native-async-storage/async-storage', 'lucide-react-native', 'react-native-svg', 'qrcode-generator'],
  esbuildOptions(options) {
    options.jsx = 'automatic';
  },
});
