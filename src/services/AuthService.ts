import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { UniqueConstraintError } from 'sequelize';
import { env } from '../config/env';
import { conflict, notFound, unauthorized } from '../errors';
import { User } from '../models/User';
import { UserRepository } from '../repositories/UserRepository';
import type { ProfileInput, RegisterInput } from '../schemas';

const HASH_ROUNDS = 10;
// Se compara contra este hash cuando el usuario no existe, para que la respuesta
// tarde lo mismo y no revele qué nombres están registrados.
const UNKNOWN_USER_HASH = bcrypt.hashSync('usuario-inexistente', HASH_ROUNDS);

export const hashPassword = (password: string) => bcrypt.hash(password, HASH_ROUNDS);

const toPublic = ({ id, username, email, phone, role }: User) => ({ id, username, email, phone, role });

export class AuthService {
  constructor(private readonly users = new UserRepository()) {}

  async register({ password, ...profile }: RegisterInput) {
    try {
      const user = await this.users.create({
        ...profile,
        role: 'user',
        passwordHash: await hashPassword(password),
      });
      return this.openSession(user);
    } catch (error) {
      if (error instanceof UniqueConstraintError) throw conflict('Ese nombre de usuario ya está en uso.');
      throw error;
    }
  }

  async login(username: string, password: string) {
    const user = await this.users.findByUsername(username);
    const matches = await bcrypt.compare(password, user?.passwordHash ?? UNKNOWN_USER_HASH);
    if (!user || !matches) throw unauthorized('El usuario o la contraseña no coinciden.');
    return this.openSession(user);
  }

  async getProfile(id: number) {
    return toPublic(await this.findUser(id));
  }

  async updateProfile(id: number, data: ProfileInput) {
    const user = await this.findUser(id);
    return toPublic(await user.update(data));
  }

  private async findUser(id: number) {
    const user = await this.users.findById(id);
    if (!user) throw notFound('La cuenta ya no existe.');
    return user;
  }

  private openSession(user: User) {
    const token = jwt.sign({ role: user.role }, env.JWT_SECRET, {
      subject: String(user.id),
      expiresIn: '2h',
    });
    return { token, user: toPublic(user) };
  }
}
