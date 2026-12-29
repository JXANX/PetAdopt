import { loginSchema, profileSchema, registerSchema } from '../schemas';
import { AuthService } from '../services/AuthService';
import { asyncHandler } from './asyncHandler';

const auth = new AuthService();

export const register = asyncHandler(async (req, res) => {
  res.status(201).json(await auth.register(registerSchema.parse(req.body)));
});

export const login = asyncHandler(async (req, res) => {
  const { username, password } = loginSchema.parse(req.body);
  res.json(await auth.login(username, password));
});

export const getProfile = asyncHandler(async (req, res) => {
  res.json(await auth.getProfile(req.user.id));
});

export const updateProfile = asyncHandler(async (req, res) => {
  res.json(await auth.updateProfile(req.user.id, profileSchema.parse(req.body)));
});
