// Bundles a TypeScript tool with esbuild-compatible Vite and runs it in Node: node tools/run.mjs tools/shots.ts [args]
import { build } from 'vite';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const [entry, ...args] = process.argv.slice(2);
const outDir = mkdtempSync(join(tmpdir(), 'mall-action-'));
await build({ configFile: false, logLevel: 'error', build: { ssr: resolve(entry), outDir, target: 'node20', rollupOptions: { output: { entryFileNames: 'tool.mjs' } } } });
process.argv = [process.argv[0], entry, ...args];
await import(pathToFileURL(join(outDir, 'tool.mjs')).href);
