export const STATUS = { available: 'Disponible', pending: 'En proceso', adopted: 'Ya tiene casa' };
export const DECISION = { pending: 'En espera', approved: 'Aprobada', rejected: 'No aprobada' };
const SPECIES = { perro: 'Perro', gato: 'Gato', otro: 'Otro' };

export const ageText = (age) => (age === 0 ? 'Menos de 1 año' : age === 1 ? '1 año' : `${age} años`);
export const kindText = (pet) => pet.breed || `${SPECIES[pet.species]} sin raza definida`;
export const dateText = (iso) =>
  new Intl.DateTimeFormat('es-CO', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(iso));
