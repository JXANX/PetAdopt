import { api, session } from './api.js';
import { $, field, h, onSubmit } from './dom.js';
import { renderHeader } from './layout.js';

const root = $('cuenta');
const submit = (text) => h('button', { class: 'button', type: 'submit' }, text);

function goBack() {
  const back = new URLSearchParams(location.search).get('volver') ?? '/';
  // Solo rutas de este sitio: evita que un enlace ajeno redirija a otro lado.
  const target = new URL(back, location.origin);
  location.href = target.origin === location.origin ? target.href : '/';
}

const contactFields = (user = {}) => [
  field('Correo', { name: 'email', type: 'email', autocomplete: 'email', required: true, value: user.email }),
  field('Teléfono', { name: 'phone', type: 'tel', autocomplete: 'tel', maxlength: 30, value: user.phone },
    { hint: 'Opcional. El refugio lo usa para coordinar la entrega.' }),
];

function showLogin() {
  const form = h('form', {},
    field('Usuario', { name: 'username', autocomplete: 'username', required: true }),
    field('Contraseña', { name: 'password', type: 'password', autocomplete: 'current-password', required: true }),
    submit('Entrar'));
  onSubmit(form, async (data) => {
    session.save(await api.post('/login', Object.fromEntries(data)));
    goBack();
  });
  root.replaceChildren(h('h1', {}, 'Entrar'), form,
    h('p', {}, '¿Primera vez aquí? ', h('button', { class: 'link', type: 'button', onclick: showRegister }, 'Crea tu cuenta')));
}

function showRegister() {
  const form = h('form', {},
    field('Usuario', { name: 'username', autocomplete: 'username', required: true, minlength: 3, maxlength: 40 }),
    ...contactFields(),
    field('Contraseña', { name: 'password', type: 'password', autocomplete: 'new-password', required: true, minlength: 8 },
      { hint: 'Mínimo 8 caracteres.' }),
    submit('Crear cuenta'));
  onSubmit(form, async (data) => {
    session.save(await api.post('/register', Object.fromEntries(data)));
    goBack();
  });
  root.replaceChildren(h('h1', {}, 'Crea tu cuenta'), form,
    h('p', {}, '¿Ya tienes una? ', h('button', { class: 'link', type: 'button', onclick: showLogin }, 'Entra')));
}

async function showProfile() {
  const user = await api.get('/me');
  const form = h('form', {}, ...contactFields(user), submit('Guardar cambios'));
  onSubmit(form, async (data) => {
    const updated = await api.put('/me', Object.fromEntries(data));
    session.save({ ...session.current, user: updated });
    return 'Datos guardados.';
  });
  root.replaceChildren(h('h1', {}, user.username), form,
    h('button', { class: 'link', type: 'button', onclick: () => { session.clear(); location.href = '/'; } }, 'Cerrar sesión'));
}

renderHeader();
if (session.current) {
  showProfile().catch((error) => root.replaceChildren(h('p', { class: 'form-status is-error' }, error.message)));
} else {
  showLogin();
}
