// The server side of the renderer. A component is a Lucy factory compiled
// for the ssr target, so the machine it makes has render().
import { slotContext } from './slots.js';

function create(Component, props) {
  return Component({ context: { ...props } });
}

function check(Component, props) {
  // Other renderers' components are functions too: a Lucy factory is the
  // one that makes something with render(). Making a machine doesn't start
  // it, so nothing runs.
  if(typeof Component !== 'function') {
    return false;
  }
  try {
    return typeof create(Component, props)?.render === 'function';
  } catch {
    return false;
  }
}

function renderToStaticMarkup(Component, props, slots, metadata) {
  // Slots are context keys, children and each named slot's name, with the
  // HTML Astro rendered for them, which set:html in the view writes.
  const tag = metadata?.hydrate ? 'astro-slot' : 'astro-static-slot';
  const context = slotContext(props, slots, tag, metadata?.displayName);
  // The machine is started, so the view is that of its initial state, and
  // stopped once rendered, so it leaves no timers or children running.
  const machine = Component({ context }).start();
  try {
    return { html: machine.render() };
  } finally {
    machine.stop();
  }
}

export default {
  name: '@lucy/astro',
  check,
  renderToStaticMarkup,
  supportsAstroStaticSlot: true
};
