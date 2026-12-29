const SVG_NS = 'http://www.w3.org/2000/svg';

function apply(node, props, children) {
  for (const [key, value] of Object.entries(props ?? {})) {
    if (value === undefined || value === null || value === false) continue;
    if (key.startsWith('on')) node.addEventListener(key.slice(2), value);
    else node.setAttribute(key, value === true ? '' : value);
  }
  // Los textos entran como nodos de texto, nunca como HTML.
  node.append(...children.flat().filter((c) => c !== null && c !== undefined && c !== false));
  return node;
}

export const h = (tag, props, ...children) => apply(document.createElement(tag), props, children);
export const svg = (tag, props, ...children) =>
  apply(document.createElementNS(SVG_NS, tag), props, children);
export const $ = (id) => document.getElementById(id);

export function field(label, props, { tag = 'input', hint, children = [] } = {}) {
  const id = `campo-${props.name}`;
  return h('div', { class: 'field' },
    h('label', { for: id }, label),
    h(tag, { id, ...props, 'aria-describedby': hint && `${id}-ayuda` }, ...children),
    hint && h('p', { id: `${id}-ayuda`, class: 'hint' }, hint));
}

/** Conecta un formulario: bloquea el botón mientras envía y muestra el error junto a él. */
export function onSubmit(form, handler) {
  const status = h('p', { class: 'form-status', role: 'status' });
  form.append(status);
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const button = form.querySelector('[type=submit]');
    button.disabled = true;
    status.className = 'form-status';
    status.textContent = '';
    try {
      const message = await handler(new FormData(form));
      if (message) status.textContent = message;
    } catch (error) {
      status.classList.add('is-error');
      status.textContent = error.message;
    } finally {
      button.disabled = false;
    }
  });
}
