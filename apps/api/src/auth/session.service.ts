import { createHash, randomBytes } from 'node:crypto';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import * as argon2 from 'argon2';
import { PrismaService } from '../prisma/prisma.service.js';
import { LoginDto } from './login.dto.js';

export const SESSION_MS = 7 * 24 * 60 * 60 * 1000;
export const hashToken = (token: string) =>
  createHash('sha256').update(token).digest('hex');

@Injectable()
export class SessionService {
  constructor(private readonly prisma: PrismaService) {}

  async login({ phone, password }: LoginDto) {
    const user = await this.prisma.user.findUnique({ where: { phone } });
    if (!user?.isActive || !(await argon2.verify(user.passwordHash, password))) {
      throw new UnauthorizedException('Identifiants incorrects');
    }
    const token = randomBytes(32).toString('base64url');
    await this.prisma.session.create({
      data: {
        tokenHash: hashToken(token),
        userId: user.id,
        expiresAt: new Date(Date.now() + SESSION_MS),
      },
    });
    return token;
  }

  async findUser(token: string) {
    const session = await this.prisma.session.findUnique({
      where: { tokenHash: hashToken(token) },
      include: { user: true },
    });
    if (!session || session.expiresAt < new Date() || !session.user.isActive) {
      return null;
    }
    const { id, phone, fullName, role } = session.user;
    return { id, phone, fullName, role };
  }

  async logout(token: string) {
    await this.prisma.session.deleteMany({
      where: { tokenHash: hashToken(token) },
    });
  }
}
