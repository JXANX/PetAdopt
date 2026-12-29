import { session } from './api.js';
import { $, h } from './dom.js';

export function renderHeader() {
  const link = (href, text) =>
    h('a', { href, 'aria-current': location.pathname === href && 'page' }, text);
  const user = session.current?.user;
  $('cabecera').replaceChildren(
    h('a', { class: 'brand', href: '/' }, 'PetAdopt'),
    h('nav', { 'aria-label': 'Principal' },
      link('/', 'Animales'),
      user && link('/solicitudes', session.isAdmin ? 'Solicitudes' : 'Mis solicitudes'),
      session.isAdmin && link('/editar', 'Nueva ficha'),
      link('/cuenta', user ? user.username : 'Entrar')));
}

export const notice = (title, text, action) =>
  h('div', { class: 'notice' }, h('h2', {}, title), h('p', {}, text), action);
