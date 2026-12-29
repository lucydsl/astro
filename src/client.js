// The client side of the renderer. A component is a Lucy factory compiled
// for the DOM. There is no hydration yet: the machine makes its own view,
// which replaces the server's HTML. Slots come in the context as they did
// on the server, so set:html puts their HTML back, and the islands in it
// start again.
import { slotContext } from './slots.js';

export default element => (Component, props, slots) => {
  const machine = Component({ context: slotContext(props, slots, 'astro-slot') }).start();
  element.replaceChildren(machine.dom);
  element.addEventListener('astro:unmount', () => machine.stop(), { once: true });
};
