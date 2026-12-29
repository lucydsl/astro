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

### Slots

A component's slots are context keys: the default slot (its children) is `children`, as Astro calls it, and a named slot is the key of its name, so `slot="footer"` is `footer`. The view places one with `set:html`. Here a menu opens and closes around HTML the page renders:

__menu.lucy__

```lucy
machine menu {
  initial state closed {
    toggle => assign(open, true) => opened
  }

  state opened {
    toggle => assign(open, false) => closed
  }

  view {
    <button type="button" on:click={toggle}>Menu</button>
    <nav hidden={!open} set:html={children}></nav>
    <footer set:html={footer}></footer>
  }
}
```

```astro
---
import { Menu } from '../machines/menu.lucy';
import Sidebar from '../components/Sidebar.astro';
---
<Menu client:load>
  <Sidebar />
  <p slot="footer">Last updated today.</p>
</Menu>
```

- On the server each slot's HTML is in the context the machine starts with, and `render()` writes it where the view says. In the browser the machine gets the same HTML in its context. With hydration it keeps the server's nodes; without, `set:html` puts the HTML back. Islands in a slot work either way, starting once the machine has.
- A machine that doesn't use a slot's key ignores the slot.
- A prop with a slot's name, such as `children` along with children, or `footer` with a `slot="footer"`, is an error that says so, rather than one quietly winning.
- `set:html` doesn't escape what it's given. A slot's HTML comes from Astro, rendered from the page as any other markup is (its `{expressions}` escaped), so it's no more trusted than the page itself.
- In an island each slot is inside Astro's `<astro-slot>` element (`display: contents`), as for every framework, so a selector such as `nav > ul` won't reach into it: use `nav ul` or a class. Without a `client:` directive the HTML is as it is.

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

## Develop

```shell
npm install
npm test   # checks the renderer's slots, then builds test/fixture with and without hydration, and checks each with jsdom
```

## License

BSD-2-Clause
