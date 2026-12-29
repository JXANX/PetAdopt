import { api, askForLogin, session } from './api.js';
import { $, field, h, onSubmit } from './dom.js';
import { notice, renderHeader } from './layout.js';

const root = $('editor');
const id = new URLSearchParams(location.search).get('id');

function removal(pet) {
  const status = h('p', { class: 'form-status is-error', role: 'status' });
  const remove = async () => {
    if (!confirm(`¿Eliminar la ficha de ${pet.name}? No se puede deshacer.`)) return;
    try {
      await api.delete(`/pets/${pet.id}`);
      location.href = '/';
    } catch (error) {
      status.textContent = error.message;
    }
  };
  return h('div', {}, h('button', { class: 'link', type: 'button', onclick: remove }, 'Eliminar ficha'), status);
}

function render(pet) {
  const option = (value, text) => h('option', { value, selected: pet?.species === value }, text);
  const form = h('form', {},
    field('Nombre', { name: 'name', required: true, maxlength: 60, value: pet?.name }),
    h('div', { class: 'field-row' },
      field('Especie', { name: 'species' },
        { tag: 'select', children: [option('perro', 'Perro'), option('gato', 'Gato'), option('otro', 'Otro')] }),
      field('Edad en años', { name: 'age', type: 'number', min: 0, max: 40, required: true, value: pet?.age ?? 1 })),
    field('Raza', { name: 'breed', maxlength: 60, value: pet?.breed }, { hint: 'Déjala vacía si no la conoces.' }),
    field('Cómo es', { name: 'description', rows: 4, maxlength: 1000 },
      { tag: 'textarea', hint: 'Qué le gusta, con quién se lleva bien, qué necesita.', children: [pet?.description ?? ''] }),
    field('Foto', { name: 'photo', type: 'file', accept: 'image/jpeg,image/png,image/webp' },
      { hint: 'JPG, PNG o WebP de hasta 4 MB. Sin foto se muestra un dibujo.' }),
    h('button', { class: 'button', type: 'submit' }, pet ? 'Guardar cambios' : 'Publicar ficha'));
  onSubmit(form, async (data) => {
    if (!data.get('photo').size) data.delete('photo');
    const saved = pet ? await api.put(`/pets/${pet.id}`, data) : await api.post('/pets', data);
    location.href = `/mascota?id=${saved.id}`;
  });
  root.replaceChildren(h('h1', {}, pet ? `Editar a ${pet.name}` : 'Nueva ficha'), form, pet ? removal(pet) : '');
}

renderHeader();
if (!session.current) {
  askForLogin();
} else if (!session.isAdmin) {
  root.replaceChildren(notice('Esta página es del refugio', 'Tu cuenta no puede editar fichas.',
    h('a', { class: 'button', href: '/' }, 'Ver animales')));
} else {
  try {
    render(id ? await api.get(`/pets/${Number(id)}`) : null);
  } catch (error) {
    root.replaceChildren(notice('No encontramos esta ficha', error.message));
  }
}
