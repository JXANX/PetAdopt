import { api, askForLogin, session } from './api.js';
import { $, field, h, onSubmit } from './dom.js';
import { ageText, kindText, STATUS } from './format.js';
import { notice, renderHeader } from './layout.js';
import { portrait } from './portrait.js';

const id = new URLSearchParams(location.search).get('id');

function adoption(pet) {
  if (session.isAdmin) {
    return h('a', { class: 'button', href: `/editar?id=${pet.id}` }, 'Editar ficha');
  }
  if (pet.status !== 'available') {
    return h('p', { class: 'aside' }, pet.status === 'pending'
      ? `Alguien ya pidió a ${pet.name}. Si no se concreta, volverá a estar disponible.`
      : `${pet.name} ya vive con su familia.`);
  }
  if (!session.current) {
    return h('button', { class: 'button', type: 'button', onclick: askForLogin }, `Entrar para adoptar a ${pet.name}`);
  }
  const form = h('form', { class: 'adopt' },
    field(`¿Por qué ${pet.name} estaría bien contigo?`,
      { name: 'message', rows: 5, required: true, minlength: 20, maxlength: 1000 },
      { tag: 'textarea', hint: 'Cuenta cómo es tu casa y quién estará con el animal durante el día.' }),
    h('button', { class: 'button', type: 'submit' }, 'Enviar solicitud'));
  onSubmit(form, async (data) => {
    await api.post('/adoptions', { petId: pet.id, message: data.get('message') });
    form.replaceWith(h('p', { class: 'aside' }, 'Solicitud enviada. ',
      h('a', { href: '/solicitudes' }, 'Mira en qué va')));
    const status = document.querySelector('.profile-text .status');
    status.className = 'status is-pending';
    status.textContent = STATUS.pending;
  });
  return form;
}

renderHeader();
try {
  const pet = await api.get(`/pets/${Number(id)}`);
  document.title = `${pet.name} | PetAdopt`;
  $('ficha').replaceChildren(portrait(pet),
    h('div', { class: 'profile-text' },
      h('p', { class: `status is-${pet.status}` }, STATUS[pet.status]),
      h('h1', {}, pet.name),
      h('p', { class: 'lead' }, `${kindText(pet)}, ${ageText(pet.age).toLowerCase()}`),
      pet.description && h('p', {}, pet.description),
      adoption(pet)));
} catch (error) {
  $('ficha').replaceChildren(notice('No encontramos esta ficha', error.message,
    h('a', { class: 'button', href: '/' }, 'Ver a los demás')));
}
