// Checks the renderer's slots, then builds the fixture site with and
// without hydration, and checks each.
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const fixture = fileURLToPath(new URL('./fixture/', import.meta.url));
const check = fileURLToPath(new URL('./check.mjs', import.meta.url));
execFileSync(process.execPath, [fileURLToPath(new URL('./slots.mjs', import.meta.url))], { stdio: 'inherit' });
for(const [hydrate, dist] of [['1', 'dist'], ['0', 'dist-replace']]) {
  execFileSync('npx', ['astro', 'build'], { cwd: fixture, stdio: 'inherit', env: { ...process.env, LUCY_HYDRATE: hydrate } });
  execFileSync(process.execPath, [check, dist], { stdio: 'inherit' });
}
