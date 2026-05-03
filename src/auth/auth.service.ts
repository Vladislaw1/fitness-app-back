import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { LoginUserDto } from './dto/login-user.dto';
import * as bcrypt from 'bcrypt';
import type { StringValue } from 'ms';
import { PrismaService } from '../../prisma/prisma.service';
import { RegisterUserDto } from './dto/create-user.dto';
import {
  AuthResponse,
  RequestMetadata,
  UserResponse,
} from './interfaces/auth.interfaces';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  private getAccessSecret(): string {
    const secret = this.configService.get<string>('JWT_ACCESS_SECRET');
    if (!secret) {
      throw new Error('JWT_ACCESS_SECRET is not defined');
    }
    return secret;
  }

  private getRefreshSecret(): string {
    const secret = this.configService.get<string>('JWT_REFRESH_SECRET');
    if (!secret) {
      throw new Error('JWT_REFRESH_SECRET is not defined');
    }
    return secret;
  }

  private getAccessExpiresIn(): StringValue {
    return (this.configService.get<string>('JWT_ACCESS_EXPIRES_IN') ??
      '15m') as StringValue;
  }

  private getRefreshExpiresIn(): StringValue {
    return (this.configService.get<string>('JWT_REFRESH_EXPIRES_IN') ??
      '7d') as StringValue;
  }

  private getRefreshExpiresAt(): Date {
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);
    return expiresAt;
  }

  private async generateAccessToken(user: {
    id: string;
    email: string;
    role: string;
    sessionId: string;
  }): Promise<string> {
    return this.jwtService.signAsync(
      {
        sub: user.id,
        email: user.email,
        role: user.role,
        sessionId: user.sessionId,
        type: 'access',
      },
      {
        secret: this.getAccessSecret(),
        expiresIn: this.getAccessExpiresIn(),
      },
    );
  }

  private async generateRefreshToken(payload: {
    userId: string;
    sessionId: string;
  }): Promise<string> {
    return this.jwtService.signAsync(
      {
        sub: payload.userId,
        sessionId: payload.sessionId,
        type: 'refresh',
      },
      {
        secret: this.getRefreshSecret(),
        expiresIn: this.getRefreshExpiresIn(),
      },
    );
  }

  private buildUserResponse(user: {
    id: string;
    email: string;
    firstName: string | null;
    lastName: string | null;
    role: string;
    isActive: boolean;
    emailVerified: boolean;
  }): UserResponse {
    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
      isActive: user.isActive,
      emailVerified: user.emailVerified,
    };
  }

  async validateUser(email: string, password: string) {
    const user = await this.prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      throw new UnauthorizedException('Невірний email або пароль');
    }

    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);

    if (!isPasswordValid) {
      throw new UnauthorizedException('Невірний email або пароль');
    }

    if (!user.isActive) {
      throw new UnauthorizedException('Користувача деактивовано');
    }

    return user;
  }

  async registerUser(
    dto: RegisterUserDto,
    meta?: RequestMetadata,
  ): Promise<AuthResponse> {
    const existingUser = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });

    if (existingUser) {
      throw new ConflictException('Користувач з таким email вже існує');
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);

    const user = await this.prisma.user.create({
      data: {
        email: dto.email,
        passwordHash,
        firstName: dto.firstName,
        lastName: dto.lastName,
      },
    });

    const session = await this.prisma.session.create({
      data: {
        userId: user.id,
        refreshTokenHash: 'temp',
        expiresAt: this.getRefreshExpiresAt(),
        userAgent: meta?.userAgent,
        ipAddress: meta?.ipAddress,
      },
    });

    const accessToken = await this.generateAccessToken({
      id: user.id,
      email: user.email,
      role: user.role,
      sessionId: session.id,
    });

    const refreshToken = await this.generateRefreshToken({
      userId: user.id,
      sessionId: session.id,
    });

    const refreshTokenHash = await bcrypt.hash(refreshToken, 10);

    await this.prisma.session.update({
      where: { id: session.id },
      data: {
        refreshTokenHash,
      },
    });

    return {
      accessToken,
      refreshToken,
      user: this.buildUserResponse(user),
    };
  }

  async loginUser(
    dto: LoginUserDto,
    meta?: RequestMetadata,
  ): Promise<AuthResponse> {
    const user = await this.validateUser(dto.email, dto.password);

    const session = await this.prisma.session.create({
      data: {
        userId: user.id,
        refreshTokenHash: 'temp',
        expiresAt: this.getRefreshExpiresAt(),
        userAgent: meta?.userAgent,
        ipAddress: meta?.ipAddress,
      },
    });

    const accessToken = await this.generateAccessToken({
      id: user.id,
      email: user.email,
      role: user.role,
      sessionId: session.id,
    });

    const refreshToken = await this.generateRefreshToken({
      userId: user.id,
      sessionId: session.id,
    });

    const refreshTokenHash = await bcrypt.hash(refreshToken, 10);

    await this.prisma.session.update({
      where: { id: session.id },
      data: {
        refreshTokenHash,
      },
    });

    return {
      accessToken,
      refreshToken,
      user: this.buildUserResponse(user),
    };
  }

  async refreshTokens(refreshToken: string) {
    let payload: {
      sub: string;
      sessionId: string;
      type: string;
    };

    try {
      payload = await this.jwtService.verifyAsync(refreshToken, {
        secret: this.getRefreshSecret(),
      });
    } catch {
      throw new UnauthorizedException('Недійсний refresh token');
    }

    if (payload.type !== 'refresh') {
      throw new UnauthorizedException('Недійсний refresh token');
    }

    const session = await this.prisma.session.findUnique({
      where: { id: payload.sessionId },
      include: {
        user: true,
      },
    });

    if (!session) {
      throw new UnauthorizedException('Недійсний refresh token');
    }

    if (!session.user.isActive) {
      throw new UnauthorizedException('Користувача деактивовано');
    }

    if (session.revokedAt) {
      throw new UnauthorizedException('Сесію відкликано');
    }

    if (session.expiresAt < new Date()) {
      throw new UnauthorizedException('Refresh token протермінований');
    }

    const isValid = await bcrypt.compare(
      refreshToken,
      session.refreshTokenHash,
    );

    if (!isValid) {
      throw new UnauthorizedException('Недійсний refresh token');
    }

    const newAccessToken = await this.generateAccessToken({
      id: session.user.id,
      email: session.user.email,
      role: session.user.role,
      sessionId: session.id,
    });

    const newRefreshToken = await this.generateRefreshToken({
      userId: session.user.id,
      sessionId: session.id,
    });

    const newRefreshTokenHash = await bcrypt.hash(newRefreshToken, 10);

    await this.prisma.session.update({
      where: { id: session.id },
      data: {
        refreshTokenHash: newRefreshTokenHash,
        expiresAt: this.getRefreshExpiresAt(),
        revokedAt: null,
      },
    });

    return {
      accessToken: newAccessToken,
      refreshToken: newRefreshToken,
      user: this.buildUserResponse(session.user),
    };
  }

  async logout(sessionId: string) {
    await this.prisma.session.update({
      where: { id: sessionId },
      data: {
        revokedAt: new Date(),
      },
    });

    return {
      message: 'Вихід виконано успішно',
    };
  }

  async logoutAll(userId: string) {
    await this.prisma.session.updateMany({
      where: {
        userId,
        revokedAt: null,
      },
      data: {
        revokedAt: new Date(),
      },
    });

    return {
      message: 'Вихід з усіх пристроїв виконано успішно',
    };
  }
}
