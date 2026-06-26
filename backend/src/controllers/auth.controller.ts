import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { asyncHandler } from '../middleware/errorHandler';
import { AuthService } from '../services/auth.service';
import {
  forgotPasswordSchema,
  loginSchema,
  refreshTokenSchema,
  registerSchema,
  resetPasswordSchema,
} from '../validators/auth.validator';

export const login = asyncHandler(async (req: AuthRequest, res: Response) => {
  const input = loginSchema.parse(req.body);
  const result = await AuthService.login(
    input,
    req.ip,
    req.headers['user-agent']
  );
  res.json({ success: true, data: result });
});

export const register = asyncHandler(async (req: AuthRequest, res: Response) => {
  const input = registerSchema.parse(req.body);
  const result = await AuthService.register(input);
  res.status(201).json({ success: true, data: result });
});

export const forgotPassword = asyncHandler(async (req: AuthRequest, res: Response) => {
  const input = forgotPasswordSchema.parse(req.body);
  const result = await AuthService.forgotPassword(input);
  res.json({ success: true, ...result });
});

export const resetPassword = asyncHandler(async (req: AuthRequest, res: Response) => {
  const input = resetPasswordSchema.parse(req.body);
  const result = await AuthService.resetPassword(input);
  res.json({ success: true, ...result });
});

export const refresh = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { refreshToken } = refreshTokenSchema.parse(req.body);
  const result = await AuthService.refresh(refreshToken);
  res.json({ success: true, data: result });
});

export const getMe = asyncHandler(async (req: AuthRequest, res: Response) => {
  const user = await AuthService.getMe(req.user!.id);
  res.json({ success: true, data: user });
});

export const logout = asyncHandler(async (req: AuthRequest, res: Response) => {
  const result = await AuthService.logout(req.user!.id, req.ip);
  res.json({ success: true, ...result });
});
