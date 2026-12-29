// The renderer's slots without a build: each slot is a context key, and a
// prop with a slot's key is an error, on the server and in the browser.
import assert from 'node:assert/strict';
import server from '../src/server.js';
import client from '../src/client.js';
import clientHydrate from '../src/client-hydrate.js';

// A stand-in for a Lucy factory: its render() shows the context it got.
const contexts = [];
const Component = ({ context }) => {
  contexts.push(context);
  const machine = { start: () => machine, stop() {}, render: () => JSON.stringify(context), dom: [] };
  return machine;
};
const element = { replaceChildren() {}, addEventListener() {} };

// The default slot is children and a named slot is its name, in Astro's
// slot element: <astro-slot> in an island, <astro-static-slot> otherwise.
let { html } = server.renderToStaticMarkup(Component, { title: 'Hi' }, { default: '<p>a</p>', footer: '<b>f</b>' }, { hydrate: 'load' });
assert.deepEqual(JSON.parse(html), { title: 'Hi', children: '<astro-slot><p>a</p></astro-slot>', footer: '<astro-slot name="footer"><b>f</b></astro-slot>' });
({ html } = server.renderToStaticMarkup(Component, {}, { default: 'a' }, {}));
assert.deepEqual(JSON.parse(html), { children: '<astro-static-slot>a</astro-static-slot>' });
({ html } = server.renderToStaticMarkup(Component, { title: 'Hi' }, {}, {}));
assert.deepEqual(JSON.parse(html), { title: 'Hi' }, 'no slots, no keys');

// The browser gets the HTML inside each <astro-slot> and wraps it again,
// so its context is the server's.
client(element)(Component, { title: 'Hi' }, { default: '<p>a</p>' }, { client: 'load' });
clientHydrate(element)(Component, { title: 'Hi' }, { footer: '<b>f</b>' }, { client: 'load' });
assert.deepEqual(contexts.slice(-2), [
  { title: 'Hi', children: '<astro-slot><p>a</p></astro-slot>' },
  { title: 'Hi', footer: '<astro-slot name="footer"><b>f</b></astro-slot>' }
]);

// A prop with a slot's name is an error that says so.
assert.throws(
  () => server.renderToStaticMarkup(Component, { children: 'x' }, { default: '<p>a</p>' }, { displayName: 'Menu' }),
  { message: '@lucy/astro: <Menu> has a prop named "children" and children of its own (its default slot), which would both be the context key "children". Rename the prop.' }
);
assert.throws(
  () => server.renderToStaticMarkup(Component, { footer: 'x' }, { footer: '<b>f</b>' }, { displayName: 'Menu', hydrate: 'load' }),
  { message: '@lucy/astro: <Menu> has a prop named "footer" and a slot named "footer" (slot="footer"), which would both be the context key "footer". Rename one of them.' }
);
assert.throws(() => client(element)(Component, { footer: 'x' }, { footer: '' }, {}), /prop named "footer" and a slot named "footer"/);
assert.throws(() => clientHydrate(element)(Component, { children: 1 }, { default: '' }, {}), /prop named "children"/);

console.log('ok - slots are context keys, and a prop with a slot\'s name is an error');
