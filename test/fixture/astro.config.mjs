import { defineConfig } from 'astro/config';
import lucy from '@lucy/astro';

// With hydration, into dist; LUCY_HYDRATE=0 builds without it, into
// dist-replace, where each machine's view replaces the server's HTML.
const hydrate = process.env.LUCY_HYDRATE !== '0';

export default defineConfig({
  outDir: hydrate ? './dist' : './dist-replace',
  logLevel: 'warn',
  integrations: [lucy({ dts: false, hydrate })]
});
