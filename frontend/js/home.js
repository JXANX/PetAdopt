import { api } from './api.js';
import { $, h } from './dom.js';
import { ageText, kindText, STATUS } from './format.js';
import { notice, renderHeader } from './layout.js';
import { drawing, portrait } from './portrait.js';

const FILTERS = [['', 'Todos'], ['perro', 'Perros'], ['gato', 'Gatos'], ['otro', 'Otros']];
const NUMBERS = ['Nadie', 'Uno', 'Dos', 'Tres', 'Cuatro', 'Cinco', 'Seis', 'Siete', 'Ocho', 'Nueve', 'Diez'];
let pets = [];

function card(pet) {
  return h('a', { class: `pet is-${pet.status}`, href: `/mascota?id=${pet.id}` },
    portrait(pet),
    h('h2', {}, pet.name),
    h('p', { class: 'pet-facts' }, `${kindText(pet)}, ${ageText(pet.age).toLowerCase()}`),
    h('p', { class: 'status' }, STATUS[pet.status]));
}

function renderList(species) {
  const shown = pets.filter((pet) => !species || pet.species === species);
  $('lista').replaceChildren(...(shown.length
    ? shown.map(card)
    : [notice('Aquí no hay nadie todavía', 'Prueba con otra especie.')]));
}

function renderFilters() {
  $('filtros').replaceChildren(...FILTERS.map(([value, label], index) =>
    h('button', {
      type: 'button',
      'aria-pressed': String(index === 0),
      onclick: (event) => {
        for (const button of $('filtros').children) button.setAttribute('aria-pressed', String(button === event.currentTarget));
        renderList(value);
      },
    }, label)));
}

function renderHero() {
  const waiting = pets.filter((pet) => pet.status === 'available');
  const count = NUMBERS[waiting.length] ?? waiting.length;
  $('titular').textContent = `${count} ${waiting.length < 2 ? 'busca' : 'buscan'} casa`;
  $('fila').replaceChildren(...waiting.slice(0, 7).map(drawing));
}

renderHeader();
renderFilters();
try {
  pets = await api.get('/pets');
  renderHero();
  renderList('');
} catch (error) {
  $('lista').replaceChildren(notice('No pudimos cargar a los animales', error.message));
}
