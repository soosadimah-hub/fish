import { Role } from '@prisma/client';
import prisma from '../config/database';
import { AppError } from '../middleware/errorHandler';
import { comparePassword, hashPassword } from '../utils/password';
import {
  generateAccessToken,
  generateRefreshToken,
  generateResetToken,
  hashToken,
  verifyRefreshToken,
  verifyResetToken,
} from '../utils/token';
import {
  ForgotPasswordInput,
  LoginInput,
  RegisterInput,
  ResetPasswordInput,
} from '../validators/auth.validator';
import { config } from '../config';

const userSelect = {
  id: true,
  email: true,
  name: true,
  phone: true,
  role: true,
  isActive: true,
  lastLoginAt: true,
  createdAt: true,
};

export class AuthService {
  static async login(input: LoginInput, ipAddress?: string, userAgent?: string) {
    const { email, password, rememberMe } = input;

    const user = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
    if (!user || !user.isActive) {
      throw new AppError('Invalid email or password', 401);
    }

    const isValid = await comparePassword(password, user.password);
    if (!isValid) {
      throw new AppError('Invalid email or password', 401);
    }

    const tokenPayload = {
      id: user.id,
      email: user.email,
      role: user.role,
      name: user.name,
    };

    const accessToken = generateAccessToken(tokenPayload);
    const refreshToken = generateRefreshToken(tokenPayload, rememberMe);

    await prisma.user.update({
      where: { id: user.id },
      data: {
        lastLoginAt: new Date(),
        rememberToken: rememberMe ? hashToken(refreshToken) : null,
      },
    });

    await prisma.auditLog.create({
      data: {
        userId: user.id,
        action: 'LOGIN',
        entity: 'User',
        entityId: user.id,
        ipAddress,
        userAgent,
      },
    });

    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        phone: user.phone,
        role: user.role,
        isActive: user.isActive,
        createdAt: user.createdAt.toISOString(),
      },
      accessToken,
      refreshToken,
    };
  }

  static async register(input: RegisterInput) {
    const email = input.email.toLowerCase();
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      throw new AppError('Email already registered', 409);
    }

    const hashedPassword = await hashPassword(input.password);

    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        name: input.name,
        phone: input.phone,
        role: Role.CUSTOMER,
        customer: {
          create: {
            name: input.name,
            phone: input.phone,
            whatsapp: input.phone,
          },
        },
      },
      select: userSelect,
    });

    const tokenPayload = {
      id: user.id,
      email: user.email,
      role: user.role,
      name: user.name,
    };

    return {
      user: {
        ...user,
        createdAt: user.createdAt.toISOString(),
        lastLoginAt: user.lastLoginAt?.toISOString(),
      },
      accessToken: generateAccessToken(tokenPayload),
      refreshToken: generateRefreshToken(tokenPayload, false),
    };
  }

  static async forgotPassword(input: ForgotPasswordInput) {
    const user = await prisma.user.findUnique({
      where: { email: input.email.toLowerCase() },
    });

    if (user && user.isActive) {
      const resetToken = generateResetToken(user.id);
      const resetLink = `${config.frontendUrl}/reset-password?token=${resetToken}`;

      await prisma.auditLog.create({
        data: {
          userId: user.id,
          action: 'PASSWORD_RESET_REQUESTED',
          entity: 'User',
          entityId: user.id,
        },
      });

      if (config.nodeEnv === 'development') {
        console.log(`\n📧 Password reset link for ${user.email}:\n   ${resetLink}\n`);
        return {
          message: 'If an account exists, a reset link has been sent',
          resetLink,
        };
      }
    }

    return { message: 'If an account exists, a reset link has been sent' };
  }

  static async resetPassword(input: ResetPasswordInput) {
    let decoded;
    try {
      decoded = verifyResetToken(input.token);
    } catch {
      throw new AppError('Invalid or expired reset token', 400);
    }

    const user = await prisma.user.findUnique({ where: { id: decoded.id } });
    if (!user || !user.isActive) {
      throw new AppError('User not found', 404);
    }

    const hashedPassword = await hashPassword(input.password);

    await prisma.user.update({
      where: { id: user.id },
      data: {
        password: hashedPassword,
        rememberToken: null,
      },
    });

    await prisma.auditLog.create({
      data: {
        userId: user.id,
        action: 'PASSWORD_RESET',
        entity: 'User',
        entityId: user.id,
      },
    });

    return { message: 'Password reset successfully' };
  }

  static async refresh(refreshToken: string) {
    let decoded;
    try {
      decoded = verifyRefreshToken(refreshToken);
    } catch {
      throw new AppError('Invalid or expired refresh token', 401);
    }

    const user = await prisma.user.findUnique({ where: { id: decoded.id } });
    if (!user || !user.isActive) {
      throw new AppError('User not found or inactive', 401);
    }

    if (user.rememberToken) {
      const tokenHash = hashToken(refreshToken);
      if (user.rememberToken !== tokenHash) {
        throw new AppError('Refresh token revoked', 401);
      }
    }

    const tokenPayload = {
      id: user.id,
      email: user.email,
      role: user.role,
      name: user.name,
    };

    return {
      accessToken: generateAccessToken(tokenPayload),
      refreshToken: generateRefreshToken(tokenPayload, !!user.rememberToken),
    };
  }

  static async getMe(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: userSelect,
    });

    if (!user || !user.isActive) {
      throw new AppError('User not found', 404);
    }

    return {
      ...user,
      createdAt: user.createdAt.toISOString(),
      lastLoginAt: user.lastLoginAt?.toISOString(),
    };
  }

  static async logout(userId: string, ipAddress?: string) {
    await prisma.user.update({
      where: { id: userId },
      data: { rememberToken: null },
    });

    await prisma.auditLog.create({
      data: {
        userId,
        action: 'LOGOUT',
        entity: 'User',
        entityId: userId,
        ipAddress,
      },
    });

    return { message: 'Logged out successfully' };
  }
}
