import assert from 'node:assert/strict';
import { after, before, beforeEach, test } from 'node:test';
import type { Express } from 'express';
import request from 'supertest';
import { startEmbeddedDatabase } from '../src/db/embedded';

const ADMIN = { username: 'refugio', password: 'clave-del-refugio' };
const MESSAGE = 'Tenemos patio cerrado y tiempo para pasearlo.';

let app: Express;
let adminToken: string;
let userToken: string;
let stop: () => Promise<void>;
let addPet: () => Promise<number>;

const bearer = (token: string) => ({ Authorization: `Bearer ${token}` });
const signUp = (username: string, extra = {}) =>
  request(app)
    .post('/api/register')
    .send({ username, password: 'una-clave-larga', email: `${username}@example.com`, ...extra });
const adopt = (token: string, petId: number) =>
  request(app).post('/api/adoptions').set(bearer(token)).send({ petId, message: MESSAGE });
const petStatus = async (id: number) => (await request(app).get(`/api/pets/${id}`)).body.status;

before(async () => {
  // En CI se usa el PostgreSQL del flujo; en local, uno en memoria.
  const stopDatabase = process.env.TEST_DATABASE_URL ? undefined : await startEmbeddedDatabase(54330);
  if (process.env.TEST_DATABASE_URL) process.env.DATABASE_URL = process.env.TEST_DATABASE_URL;

  const { sequelize } = await import('../src/config/database');
  const { createApp } = await import('../src/app');
  const { seed } = await import('../src/db/seed');
  const { Pet } = await import('../src/models/Pet');

  await sequelize.sync({ force: true });
  await seed(ADMIN);
  app = createApp();
  adminToken = (await request(app).post('/api/login').send(ADMIN)).body.token;
  userToken = (await signUp('ana')).body.token;
  addPet = async () =>
    (await Pet.create({ name: 'Toby', species: 'perro', age: 2, breed: null, description: null })).id;
  stop = async () => {
    await sequelize.close();
    await stopDatabase?.();
  };
});

after(() => stop());

let petId: number;
beforeEach(async () => {
  petId = await addPet();
});

test('la contraseña se guarda cifrada y nunca sale en la respuesta', async () => {
  const response = await signUp('bruno');
  assert.equal(response.status, 201);
  assert.ok(!JSON.stringify(response.body).includes('una-clave-larga'));

  const { User } = await import('../src/models/User');
  const saved = await User.findOne({ where: { username: 'bruno' } });
  assert.match(saved!.passwordHash, /^\$2[aby]\$/);
});

test('nadie puede registrarse como administrador', async () => {
  const { body } = await signUp('carla', { role: 'admin' });
  assert.equal(body.user.role, 'user');
});

test('no se repiten nombres de usuario', async () => {
  assert.equal((await signUp('ana')).status, 409);
});

test('el login no distingue entre usuario inexistente y clave errada', async () => {
  const wrong = await request(app).post('/api/login').send({ username: 'ana', password: 'otra-clave' });
  const unknown = await request(app).post('/api/login').send({ username: 'nadie', password: 'otra-clave' });
  assert.equal(wrong.status, 401);
  assert.deepEqual(wrong.body, unknown.body);
});

test('solo el refugio administra mascotas y decide solicitudes', async () => {
  const pet = { name: 'Intruso', species: 'gato', age: 1 };
  assert.equal((await request(app).post('/api/pets').send(pet)).status, 401);
  assert.equal((await request(app).post('/api/pets').set(bearer(userToken)).send(pet)).status, 403);
  assert.equal((await request(app).delete(`/api/pets/${petId}`).set(bearer(userToken))).status, 403);
  assert.equal((await request(app).get('/api/adoptions').set(bearer(userToken))).status, 403);
  const { body } = await adopt(userToken, petId);
  const decision = request(app).patch(`/api/adoptions/${body.id}`).set(bearer(userToken));
  assert.equal((await decision.send({ status: 'approved' })).status, 403);
});

test('de dos solicitudes simultáneas solo entra una', async () => {
  const other = (await signUp('diego')).body.token;
  const results = await Promise.all([adopt(userToken, petId), adopt(other, petId)]);
  assert.deepEqual(results.map((r) => r.status).sort(), [201, 409]);
  assert.equal(await petStatus(petId), 'pending');
});

test('rechazar libera a la mascota y aprobar la entrega', async () => {
  const decide = (id: number, status: string) =>
    request(app).patch(`/api/adoptions/${id}`).set(bearer(adminToken)).send({ status });

  const first = await adopt(userToken, petId);
  assert.equal((await decide(first.body.id, 'rejected')).status, 200);
  assert.equal(await petStatus(petId), 'available');

  const second = await adopt(userToken, petId);
  assert.equal((await decide(second.body.id, 'approved')).status, 200);
  assert.equal(await petStatus(petId), 'adopted');

  // Volver sobre la primera decisión no puede sacar a la mascota de su casa.
  assert.equal((await decide(first.body.id, 'rejected')).status, 409);
  assert.equal(await petStatus(petId), 'adopted');
});

test('cada persona ve solo sus solicitudes', async () => {
  await adopt(userToken, petId);
  const outsider = (await signUp('elena')).body.token;
  const mine = await request(app).get('/api/adoptions/mine').set(bearer(outsider));
  assert.deepEqual(mine.body, []);
});

test('una mascota con historial no se elimina', async () => {
  await adopt(userToken, petId);
  assert.equal((await request(app).delete(`/api/pets/${petId}`).set(bearer(adminToken))).status, 409);
  const clean = await addPet();
  assert.equal((await request(app).delete(`/api/pets/${clean}`).set(bearer(adminToken))).status, 204);
});

test('los datos inválidos responden 400 con el motivo', async () => {
  const bad = await request(app).post('/api/pets').set(bearer(adminToken)).send({ name: '', species: 'dragón', age: -1 });
  assert.equal(bad.status, 400);
  assert.deepEqual(Object.keys(bad.body.fields).sort(), ['age', 'name', 'species']);
  assert.equal((await request(app).get('/api/pets/abc')).status, 400);
  assert.equal((await request(app).get('/api/pets/999999')).status, 404);
});

test('solo se aceptan fotos', async () => {
  const response = await request(app)
    .post('/api/pets')
    .set(bearer(adminToken))
    .field('name', 'Foto').field('species', 'gato').field('age', 1)
    .attach('photo', Buffer.from('<script>'), { filename: 'x.html', contentType: 'text/html' });
  assert.equal(response.status, 400);
});

test('el perfil se actualiza de verdad', async () => {
  await request(app).put('/api/me').set(bearer(userToken)).send({ email: 'nuevo@example.com', phone: '300 000 0000' });
  const { body } = await request(app).get('/api/me').set(bearer(userToken));
  assert.equal(body.email, 'nuevo@example.com');
  assert.equal(body.phone, '300 000 0000');
});
