import { ConflictException, Injectable } from '@nestjs/common';
import * as argon2 from 'argon2';
import { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { RegisterDto } from './register.dto.js';

@Injectable()
export class AuthService {
  constructor(private readonly prisma: PrismaService) {}

  async register({ phone, fullName, password }: RegisterDto) {
    const passwordHash = await argon2.hash(password);
    try {
      return await this.prisma.user.create({
        data: { phone, fullName, passwordHash },
        select: { id: true, phone: true, fullName: true, role: true },
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException('Ce numero est deja utilise');
      }
      throw error;
    }
  }
}
