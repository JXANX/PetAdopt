import type { CreationAttributes } from 'sequelize';
import type { Pet } from '../models/Pet';

export const samplePets: CreationAttributes<Pet>[] = [
  { name: 'Max', species: 'perro', breed: 'Golden retriever', age: 3, description: 'Trae la pelota aunque nadie la haya lanzado. Se lleva bien con otros perros y con niños.' },
  { name: 'Luna', species: 'gato', breed: 'Siamés', age: 2, description: 'Duerme al sol y opina de todo. Ideal para un apartamento tranquilo.' },
  { name: 'Thor', species: 'perro', breed: 'Pastor alemán', age: 4, description: 'Aprende rápido y necesita caminar todos los días. Busca una familia activa.' },
  { name: 'Canela', species: 'perro', breed: null, age: 7, description: 'Ya pasó la edad de morder zapatos. Prefiere las siestas largas y los paseos cortos.' },
  { name: 'Milo', species: 'gato', breed: 'Criollo naranja', age: 1, description: 'Abre cajones. Si tienes algo frágil, guárdalo alto; él también llega.' },
  { name: 'Copo', species: 'otro', breed: 'Conejo enano', age: 2, description: 'Come heno, pide zanahoria y vive mejor suelto que en jaula.' },
  { name: 'Nina', species: 'gato', breed: 'Carey', age: 9, description: 'Tímida la primera semana, sombra permanente después.' },
  { name: 'Rocky', species: 'perro', breed: 'Bulldog francés', age: 5, description: 'Ronca. Mucho. Todo lo demás son buenas noticias.' },
];
