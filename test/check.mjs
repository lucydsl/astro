// Checks a build of the fixture site: the server's HTML for each machine, and that
// in the browser a machine's view takes over its island. jsdom doesn't run
// Astro's module scripts, so the test does what an island does: imports
// the component and the renderer and calls the renderer on the island.
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { JSDOM } from 'jsdom';

// The build to check: dist, with hydration, or dist-replace, without.
const name = process.argv[2] ?? 'dist';
const hydrating = name === 'dist';
const dist = new URL(`./fixture/${name}/`, import.meta.url);
const html = await readFile(new URL('index.html', dist), 'utf8');
const dom = new JSDOM(html, { url: 'http://localhost/' });
const { window } = dom;
const { document } = window;
Object.assign(globalThis, { window, document, Node: window.Node, Event: window.Event, FormData: window.FormData });

// Server only: escaped, and no island, so no JavaScript.
const plain = document.querySelector('#static');
assert.equal(plain.querySelector('.greeting').textContent, 'Name: Ada <Lovelace>');
assert.equal(plain.querySelector('input').getAttribute('value'), 'Ada <Lovelace>');
assert.equal(plain.querySelector('astro-island'), null);

// The server rendered each island with its props.
const island = id => document.querySelector(`#${id} astro-island`);
assert.equal(island('greeter').querySelector('.greeting').textContent, 'Name: Ada');
assert.equal(island('form').querySelector('.preview').textContent, 'Draft: hello');
assert.ok(island('todos').querySelector('section.todos ul'));
assert.ok(island('todos').querySelector('.clear').hidden, 'nothing to clear');

// The browser's modules have no render(): the client gets the DOM target.
// With hydration the greeter, which nothing spawns, has no markup to parse,
// and without it there is no code for hydration.
for(const file of await readdir(new URL('_astro/', dist))) {
  const text = await readFile(new URL(`_astro/${file}`, dist), 'utf8');
  assert.doesNotMatch(text, /function \w+\(\)\{return`/, `${file} has no render()`);
  if(file.startsWith('greeter')) {
    assert.equal(/cloneNode|innerHTML/.test(text), !hydrating, `${file}: markup only without hydration`);
  }
  if(/^(greeter|form|todos)\./.test(file)) {
    assert.equal(/nodeType/.test(text), hydrating, `${file}: hydration code only with hydrate`);
  }
}

async function start(id) {
  const el = island(id);
  const component = await import(new URL('.' + el.getAttribute('component-url'), dist));
  const renderer = await import(new URL('.' + el.getAttribute('renderer-url'), dist));
  const props = Object.fromEntries(Object.entries(JSON.parse(el.getAttribute('props'))).map(([k, [, v]]) => [k, v]));
  await renderer.default(el)(component[el.getAttribute('component-export')], props, {}, {});
  return el;
}

// The greeter's view starts from the props. With hydration it is the
// server's span; without, a new one in its place.
const serverSpan = island('greeter').querySelector('.greeting');
const greeter = await start('greeter');
const span = greeter.querySelector('.greeting');
assert.equal(span === serverSpan, hydrating);
assert.equal(span.textContent, 'Name: Ada');
assert.equal(greeter.querySelectorAll('.greeting').length, 1, 'the server\'s HTML is gone');
const input = greeter.querySelector('input');
assert.equal(input.value, 'Ada');
input.value = 'Bo';
input.dispatchEvent(new window.Event('input'));
assert.equal(span.textContent, 'Name: Bo', 'the same span, changed in place');

// The todo list works once started.
const todos = await start('todos');
const form = todos.querySelector('form');
form.querySelector('input').value = 'milk';
form.dispatchEvent(new window.Event('submit', { cancelable: true }));
assert.deepEqual([...todos.querySelectorAll('.todo span')].map(s => s.textContent), ['milk']);
const clear = todos.querySelector('.clear');
assert.equal(clear.hidden, false, 'something to clear');
clear.dispatchEvent(new window.Event('click'));
assert.equal(todos.querySelectorAll('.todo').length, 0, 'clear takes out every item');
assert.equal(clear.hidden, true, 'nothing to clear again');

console.log('ok - server HTML, and the client takes over');
