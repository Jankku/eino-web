import { defineConfig } from 'vite';
import react, { reactCompilerPreset } from '@vitejs/plugin-react';
import babel from '@rolldown/plugin-babel';
import checker from 'vite-plugin-checker';
import compress from 'vite-plugin-compression';
import * as child from 'child_process';
import type { Plugin } from 'vite';

// quagga2's bundle finds the global object with `new Function('return this')()`.
// The CSP blocks that as eval and reports a violation on every scan, so swap it for globalThis.
const quaggaGlobalThis = (): Plugin => ({
  name: 'quagga-global-this',
  transform(code, id) {
    if (!id.includes('@ericblade/quagga2')) return null;
    return code.replaceAll(/(?:new )?Function\((["'`])return this\1\)\(\)/g, 'globalThis');
  },
});

const commitHash = child.execSync('git rev-parse --short HEAD').toString().trim();

export default defineConfig(() => ({
  define: {
    COMMIT_HASH: JSON.stringify(commitHash),
  },
  plugins: [
    quaggaGlobalThis(),
    react(),
    babel({ presets: [reactCompilerPreset()] }),
    checker({ typescript: { tsconfigPath: 'tsconfig.app.json' }, overlay: false }),
    compress({ algorithm: 'brotliCompress', verbose: false }),
  ],
  server: {
    open: true,
    port: 3000,
    strictPort: true,
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFilesAfterEnv: ['./vitest.setup.ts'],
    include: ['./src/**/*.test.*'],
  },
}));
