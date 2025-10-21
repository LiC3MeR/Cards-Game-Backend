import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { EntityManager } from '@mikro-orm/core';
import * as bcrypt from 'bcrypt';
import { User } from '../database/entities';
import { RegisterDto, LoginDto } from './dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly em: EntityManager,
    private jwt: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    // Проверка существующего пользователя
    const existingUser = await this.em.findOne(User, {
      $or: [
        { email: dto.email },
        { username: dto.username },
      ],
    });

    if (existingUser) {
      throw new UnauthorizedException('Email или username уже занят');
    }

    // Хешируем пароль
    const hashedPassword = await bcrypt.hash(dto.password, 10);

    // Создаем пользователя
    const user = this.em.create(User, {
      email: dto.email,
      username: dto.username,
      password: hashedPassword,
      coins: 1000,
      gems: 50,
    });

    await this.em.persistAndFlush(user);

    // Генерируем токен
    const token = await this.signToken(user.id, user.email);

    return {
      user: this.sanitizeUser(user),
      token,
    };
  }

  async login(dto: LoginDto) {
    // Найти пользователя
    const user = await this.em.findOne(User, { email: dto.email });

    if (!user) {
      throw new UnauthorizedException('Неверные данные');
    }

    // Проверить пароль
    const passwordMatch = await bcrypt.compare(dto.password, user.password);
    if (!passwordMatch) {
      throw new UnauthorizedException('Неверные данные');
    }

    // Обновить последний вход
    user.lastLoginAt = new Date();
    await this.em.persistAndFlush(user);

    // Генерируем токен
    const token = await this.signToken(user.id, user.email);

    return {
      user: this.sanitizeUser(user),
      token,
    };
  }

  async validateUser(email: string, password: string) {
    const user = await this.em.findOne(User, { email });

    if (!user) {
      return null;
    }

    const passwordMatch = await bcrypt.compare(password, user.password);
    if (!passwordMatch) {
      return null;
    }

    return this.sanitizeUser(user);
  }

  async signToken(userId: string, email: string): Promise<string> {
    const payload = { sub: userId, email };
    return this.jwt.sign(payload);
  }

  private sanitizeUser(user: any) {
    const { password, ...result } = user;
    return result;
  }
}
