import jwt, { SignOptions } from 'jsonwebtoken';
import crypto from 'crypto';
import { Role } from '@prisma/client';
import { config } from '../config';

export interface TokenPayload {
  id: string;
  email: string;
  role: Role;
  name: string;
}

export interface ResetTokenPayload {
  id: string;
  purpose: 'password_reset';
}

const accessExpiresIn = (process.env.JWT_ACCESS_EXPIRES_IN || '15m') as SignOptions['expiresIn'];
const refreshExpiresIn = (process.env.JWT_REFRESH_EXPIRES_IN || '30d') as SignOptions['expiresIn'];
const refreshShortExpiresIn = '1d' as SignOptions['expiresIn'];

export function generateAccessToken(payload: TokenPayload): string {
  return jwt.sign(payload, config.jwt.secret, { expiresIn: accessExpiresIn });
}

export function generateRefreshToken(payload: TokenPayload, rememberMe = false): string {
  const expiresIn = rememberMe ? refreshExpiresIn : refreshShortExpiresIn;
  return jwt.sign({ ...payload, jti: crypto.randomUUID() }, config.jwt.refreshSecret, {
    expiresIn,
  });
}

export function generateResetToken(userId: string): string {
  return jwt.sign({ id: userId, purpose: 'password_reset' } as ResetTokenPayload, config.jwt.secret, {
    expiresIn: '1h',
  });
}

export function verifyAccessToken(token: string): TokenPayload {
  return jwt.verify(token, config.jwt.secret) as TokenPayload;
}

export function verifyRefreshToken(token: string): TokenPayload & { jti?: string } {
  return jwt.verify(token, config.jwt.refreshSecret) as TokenPayload & { jti?: string };
}

export function verifyResetToken(token: string): ResetTokenPayload {
  const decoded = jwt.verify(token, config.jwt.secret) as ResetTokenPayload;
  if (decoded.purpose !== 'password_reset') {
    throw new Error('Invalid reset token');
  }
  return decoded;
}

export function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}
