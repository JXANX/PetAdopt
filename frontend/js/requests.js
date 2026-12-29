import { api, askForLogin, session } from './api.js';
import { $, h } from './dom.js';
import { dateText, DECISION } from './format.js';
import { notice, renderHeader } from './layout.js';
import { portrait } from './portrait.js';

function decisionButtons(request) {
  const error = h('p', { class: 'form-status is-error', role: 'status' });
  const decide = (status) => async (event) => {
    const buttons = event.currentTarget.parentElement.querySelectorAll('button');
    buttons.forEach((button) => (button.disabled = true));
    try {
      await api.patch(`/adoptions/${request.id}`, { status });
      await load();
    } catch (reason) {
      error.textContent = reason.message;
      buttons.forEach((button) => (button.disabled = false));
    }
  };
  return h('div', { class: 'decision' },
    h('button', { class: 'button', type: 'button', onclick: decide('approved') }, `Entregar a ${request.Pet.name}`),
    h('button', { class: 'button is-quiet', type: 'button', onclick: decide('rejected') }, 'No aprobar'),
    error);
}

function row(request) {
  const { User: person, Pet: pet } = request;
  return h('article', { class: 'request' },
    portrait(pet),
    h('div', {},
      h('h2', {}, person ? `${person.username} quiere adoptar a ${pet.name}` : pet.name),
      h('p', { class: 'pet-facts' }, dateText(request.requestDate),
        person && ` · ${[person.email, person.phone].filter(Boolean).join(' · ')}`),
      h('blockquote', {}, request.message),
      session.isAdmin && request.status === 'pending'
        ? decisionButtons(request)
        : h('p', { class: `decision-text is-${request.status}` }, DECISION[request.status],
          request.responseDate && `, ${dateText(request.responseDate)}`)));
}

async function load() {
  const requests = await api.get(session.isAdmin ? '/adoptions' : '/adoptions/mine');
  // Lo que espera respuesta va primero; el resto conserva el orden por fecha.
  requests.sort((a, b) => (b.status === 'pending') - (a.status === 'pending'));
  $('solicitudes').replaceChildren(...(requests.length
    ? requests.map(row)
    : [notice('Todavía no hay solicitudes', session.isAdmin
      ? 'Cuando alguien pida un animal, aparecerá aquí.'
      : 'Elige un animal y cuéntale al refugio por qué.', h('a', { class: 'button', href: '/' }, 'Ver animales'))]));
}

renderHeader();
if (!session.current) {
  askForLogin();
} else {
  $('titulo').textContent = session.isAdmin ? 'Solicitudes' : 'Mis solicitudes';
  load().catch((error) => $('solicitudes').replaceChildren(notice('No pudimos cargar las solicitudes', error.message)));
}
