import type { AstroIntegration } from 'astro';
import type { LucyOptions } from '@lucy/vite';

export interface LucyAstroOptions extends Omit<LucyOptions, 'components'> {}

/**
 * Lucy machines with views as Astro components: each machine with a view
 * is exported as a component named after it (Greeter for createGreeter),
 * with its context as its props. With hydrate: true, the browser takes
 * over the server's HTML instead of making its own.
 */
export default function lucy(options?: LucyAstroOptions): AstroIntegration;
