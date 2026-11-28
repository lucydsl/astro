// The client side of the renderer. A component is a Lucy factory compiled
// for the DOM. There is no hydration yet: the machine makes its own view,
// which replaces the server's HTML.
export default element => (Component, props) => {
  const machine = Component({ context: { ...props } }).start();
  element.replaceChildren(machine.dom);
  element.addEventListener('astro:unmount', () => machine.stop(), { once: true });
};
