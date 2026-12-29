import { photoSrc } from './api.js';
import { h, svg } from './dom.js';

/* Retratos de papel recortado. Cada animal sale igual siempre: el pelaje viene de
   su raza y, si no la reconocemos, de su número de ficha. */

const COATS = [
  { match: /golden|labrador/i, base: '#dfa348', dark: '#b97a2a', light: '#f3cf8b', ears: 'floppy' },
  { match: /siam/i, base: '#ecdcc3', dark: '#5b463f', light: '#f7eedd', mask: true, eye: '#3f8fc4' },
  { match: /pastor/i, base: '#b9783f', dark: '#3a2c2b', light: '#d9a469', ears: 'pointed', mask: true },
  { match: /franc|bulldog/i, base: '#8d93a3', dark: '#5f6577', light: '#e9ebf0', ears: 'bat', patch: '#e9ebf0' },
  { match: /naranja/i, base: '#e88b3a', dark: '#c0641c', light: '#fbdcb4', stripes: true },
  { match: /carey/i, base: '#4a3836', dark: '#33262a', light: '#e3a35c', patch: '#d9833b' },
  { match: /conejo/i, base: '#f8f6f1', dark: '#d9d2c8', light: '#ffffff', eye: '#7c3d46' },
];
const MIXED = [
  { base: '#3d4157', dark: '#2a2d40', light: '#f1efe9', ears: 'floppy', patch: '#f1efe9' },
  { base: '#a8643a', dark: '#7d4524', light: '#efd3b1', ears: 'floppy' },
  { base: '#d9c3a3', dark: '#a98a62', light: '#f6ead6', ears: 'pointed', stripes: true },
];
const GROUNDS = ['sky', 'ball', 'coral', 'mint'];
const INK = '#1b2440';

const coatOf = (pet) =>
  COATS.find((coat) => coat.match.test(pet.breed ?? '')) ?? MIXED[pet.id % MIXED.length];

export const groundOf = (pet) => GROUNDS[pet.id % GROUNDS.length];

const mirrored = (draw) => [draw(), svg('g', { transform: 'matrix(-1 0 0 1 200 0)' }, draw())];
const shape = (d, fill) => svg('path', { d, fill });

function ears(pet, coat) {
  if (pet.species === 'otro') {
    return mirrored(() => svg('g', {},
      shape('M78 66C52 44 44 4 60 -8c18 -4 34 34 34 68z', coat.base),
      shape('M78 54C64 38 58 14 64 6c10 0 20 26 21 46z', '#eab3ad')));
  }
  if (pet.species === 'gato') {
    return mirrored(() => svg('g', {},
      shape('M48 84L44 22l50 34z', coat.mask ? coat.dark : coat.base),
      shape('M57 68L54 38l25 18z', '#eab3ad')));
  }
  const paths = {
    floppy: 'M62 46C34 40 20 66 24 100c2 20 20 26 30 12 8 -12 14 -32 20 -52z',
    pointed: 'M52 78L42 14l48 32z',
    bat: 'M56 74C36 54 34 24 48 18c18 -2 34 18 40 36z',
  };
  return mirrored(() => shape(paths[coat.ears], coat.dark));
}

function face(pet, coat) {
  const eye = coat.eye ?? INK;
  const parts = [shape('M100 40c38 0 56 26 56 58 0 34 -24 54 -56 54s-56 -20 -56 -54c0 -32 18 -58 56 -58z', coat.base)];
  if (coat.patch) parts.push(shape('M104 40c36 1 52 27 52 57 -14 14 -40 8 -47 -12 -5 -15 -8 -30 -5 -45z', coat.patch));
  if (coat.mask) parts.push(shape('M100 72c22 0 34 20 34 42 0 24 -14 38 -34 38s-34 -14 -34 -38c0 -22 12 -42 34 -42z', coat.dark));
  if (coat.stripes) parts.push(svg('path', {
    d: 'M100 42v20M86 44l3 15M114 44l-3 15M46 96l14 3M154 96l-14 3', stroke: coat.dark, 'stroke-width': 6, 'stroke-linecap': 'round',
  }));

  if (pet.species === 'perro') {
    parts.push(shape('M100 98c20 0 32 12 32 28s-14 26 -32 26 -32 -10 -32 -26 12 -28 32 -28z', coat.light));
    parts.push(shape('M100 102c10 0 15 4 15 9s-8 12 -15 12 -15 -7 -15 -12 5 -9 15 -9z', INK));
  } else {
    parts.push(shape('M100 108c16 0 24 8 24 20s-10 22 -24 22 -24 -10 -24 -22 8 -20 24 -20z', coat.light));
    parts.push(shape('M92 111h16l-8 9z', pet.species === 'gato' ? INK : '#d98a86'));
  }
  parts.push(svg('path', {
    d: 'M100 120v8M100 128c-3 7 -13 7 -16 1M100 128c3 7 13 7 16 1', stroke: INK, 'stroke-width': 3.5, 'stroke-linecap': 'round', fill: 'none',
  }));
  parts.push(svg('g', { class: 'eyes' }, ...[76, 124].map((cx) => svg('g', {},
    svg('circle', { cx, cy: 94, r: 9, fill: coat.mask || coat.patch || coat.base === '#4a3836' ? '#fff' : 'none' }),
    svg('circle', { cx, cy: 94, r: 6.5, fill: eye }),
    svg('circle', { cx: cx + 2.2, cy: 91.6, r: 1.8, fill: '#fff' })))));
  return parts;
}

export function drawing(pet) {
  const coat = coatOf(pet);
  return svg('svg', { viewBox: '0 -14 200 214', class: `drawing is-${pet.status}`, 'aria-hidden': 'true' },
    shape('M34 200c0 -34 26 -54 66 -54s66 20 66 54z', coat.base),
    svg('g', { class: 'head' }, ...ears(pet, coat), ...face(pet, coat)),
    svg('path', { d: 'M58 158c22 14 62 14 84 0l5 13c-26 17 -68 17 -94 0z', class: 'collar' }),
    svg('circle', { cx: 100, cy: 184, r: 10, class: 'tag' }));
}

export function portrait(pet) {
  return h('div', { class: `portrait on-${groundOf(pet)}` },
    pet.photoUrl
      ? h('img', { src: photoSrc(pet), alt: `Foto de ${pet.name}`, loading: 'lazy' })
      : drawing(pet));
}
