// A component's slots as context keys: the default slot is `children`, as
// Astro calls it, and a named slot (slot="footer") is the key of its name.
// The machine places one with set:html ({children} in
// `<nav set:html={children}></nav>`); a machine that doesn't use the key
// ignores it.
//
// Each slot's HTML is put in Astro's slot element, <astro-slot> in an
// island and <astro-static-slot> otherwise, as other renderers do. Astro
// takes the static one out of the page. In an island it marks where the
// slot is (display: contents), so Astro doesn't send it a second time in a
// <template>, and in the browser the island hands it to the client, which
// wraps it the same way, so the context matches the server's.

function escape(text) {
  return text.replace(/[&<>'"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' })[c]);
}

export function slotKey(name) {
  return name === 'default' ? 'children' : name;
}

/**
 * The machine's starting context: the props, and each slot under its key.
 * A prop with a slot's key is an error, so neither wins quietly.
 * @param props {Record<string, unknown>}
 * @param slots {Record<string, string> | undefined} each slot's HTML, by name
 * @param tag {'astro-slot' | 'astro-static-slot'}
 * @param component {string | undefined} its name, for the error
 */
export function slotContext(props, slots, tag, component) {
  const context = { ...props };
  for(const [name, html] of Object.entries(slots ?? {})) {
    const key = slotKey(name);
    if(Object.hasOwn(props, key)) {
      const who = component ? `<${component}>` : 'A Lucy component';
      throw new Error(name === 'default'
        ? `@lucy/astro: ${who} has a prop named "children" and children of its own (its default slot), which would both be the context key "children". Rename the prop.`
        : `@lucy/astro: ${who} has a prop named "${key}" and a slot named "${name}" (slot="${name}"), which would both be the context key "${key}". Rename one of them.`);
    }
    const attrs = name === 'default' ? '' : ` name="${escape(name)}"`;
    context[key] = `<${tag}${attrs}>${html}</${tag}>`;
  }
  return context;
}
