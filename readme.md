# @lucy/astro

An [Astro](https://astro.build/) integration for [Lucy](https://lucy.spooky.click/): machines with views as Astro components, rendered on the server and, with a `client:` directive, run in the browser.

## Install

```shell
npm install @lucy/astro
```

__astro.config.mjs__

```js
import { defineConfig } from 'astro/config';
import lucy from '@lucy/astro';

export default defineConfig({
  integrations: [lucy()]
});
```

It adds the Lucy Vite plugin, [`@lucy/vite`](https://github.com/lucydsl/vite-plugin), so `.lucy` files can be imported anywhere in the site. Its options (`dts`) are this integration's too.

## Usage

Each machine with a view is a component, named after it: `Greeter` for `machine greeter`. Its props are the context the machine starts with, typed from the Lucy file, with its `input`s required.

__greeter.lucy__

```lucy
use './dom.js' { inputValue }

machine greeter {
  initial state idle {
    input => assign(name, inputValue)
  }

  view {
    <span class="greeting">Name: {name}</span>
    <input type="text" value={name} on:input={input}>
  }
}
```

```astro
---
import { Greeter } from '../machines/greeter.lucy';
---
<Greeter name="Ada" />             <!-- HTML only: no JavaScript -->
<Greeter name="Ada" client:load /> <!-- and run in the browser -->
```

- On the server the machine is compiled for liblucy's `ssr` target, made with the props as its context, started, and its `render()` is the component's HTML. It's stopped once rendered.
- In the browser it's compiled for the DOM, made with the same props and started. Its view replaces the server's HTML.
- `createGreeter` is still exported, as it is anywhere else.

## Hydration

```js
lucy({ hydrate: true })
```

Both sides are compiled for hydration: the server's HTML marks where each key's text, list and part is, and the browser's machine takes over the island's nodes, keeping them, instead of making its own. A machine that hydrates has no markup to parse; without the option, neither side has any code for hydration.

- The browser's machine has to start with the context the server rendered it with: here, the same props.
- Lists and parts are made again as the machine starts, in the places the server's were.
- `client:only` can't be used: there's no server HTML to take over.

## Limits

- The server renders the machine as it is once started: in its initial state, or wherever immediate transitions take it. Nothing waits for an invoke.
- Props are plain data, as for any island. A machine's `:symbols` can't be given as props to one that runs in the browser.
- Slots (a component's children) are ignored.

## Develop

```shell
npm install
npm test   # builds test/fixture with and without hydration, and checks each with jsdom
```

## License

BSD-2-Clause
