// The client side of the renderer, with hydrate: true. A component is a
// Lucy factory compiled for hydration: the machine takes the island's
// children, the HTML the server rendered, as its view.
export default element => (Component, props, slots, { client }) => {
  if(client === 'only') {
    throw new Error('@lucy/astro: client:only has no server HTML to hydrate. Use another client: directive, or hydrate: false.');
  }
  const machine = Component({ context: { ...props }, hydrate: element }).start();
  element.addEventListener('astro:unmount', () => machine.stop(), { once: true });
};
