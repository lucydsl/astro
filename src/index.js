import lucyVite from '@lucy/vite';

/**
 * Lucy machines with views as Astro components. Each machine with a view
 * is exported as a component named after it, with its context as its
 * props:
 *
 *   ---
 *   import { Greeter } from '../machines/greeter.lucy';
 *   ---
 *   <Greeter name="Ada" client:load />
 *
 * On the server the machine is compiled for the ssr target, started with
 * the props as its context, and its render() is the component's HTML. In
 * the browser it is compiled for the DOM, started with the same props, and
 * its view takes the place of the server's HTML.
 *
 * Slots are context keys: the default slot is children, and a named slot
 * the key of its name, which the view places with set:html.
 *
 * With hydrate: true, the browser's machine takes over the server's HTML
 * instead, keeping its nodes. Both sides are then compiled for it, and
 * client:only can't be used, as there is no HTML to take over.
 *
 * @param options {import('@lucy/vite').LucyOptions}
 * @returns {import('astro').AstroIntegration}
 */
export default function lucy(options = {}) {
  return {
    name: '@lucy/astro',
    hooks: {
      'astro:config:setup'({ addRenderer, updateConfig }) {
        addRenderer({
          name: '@lucy/astro',
          serverEntrypoint: '@lucy/astro/server.js',
          clientEntrypoint: options.hydrate ? '@lucy/astro/client-hydrate.js' : '@lucy/astro/client.js'
        });
        updateConfig({
          // Each machine with a view is exported as a component, Greeter
          // for createGreeter, with its context as its props.
          vite: { plugins: [lucyVite({ ...options, components: true })] }
        });
      }
    }
  };
}
