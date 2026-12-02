import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { Prisma } from '../generated/prisma/client';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { TOKEN_TTL_SECONDS } from './auth.constants';
import { SignInDTO, SignUpDTO } from './dtos/auth';

// Match the bcrypt work factor when the email has no account.
const DUMMY_PASSWORD_HASH =
  '$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly config: ConfigService,
  ) {}

  async signup({ name, email, password }: SignUpDTO) {
    if (this.config.get<string>('ENABLE_SIGNUP') !== 'true') {
      throw new ForbiddenException('Cadastro desabilitado');
    }
    if (Buffer.byteLength(password, 'utf8') > 72) {
      throw new BadRequestException('A senha deve ter até 72 bytes');
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    try {
      return await this.prisma.user.create({
        data: { name, email, password: hashedPassword },
        select: { name: true, email: true },
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException('Não foi possível cadastrar o usuário');
      }
      throw error;
    }
  }

  async signin({ email, password }: SignInDTO) {
    const user = await this.prisma.user.findUnique({
      where: { email },
      select: { id: true, password: true },
    });
    const passwordMatch = await bcrypt.compare(
      password,
      user?.password || DUMMY_PASSWORD_HASH,
    );
    if (!user?.password || !passwordMatch) {
      throw new UnauthorizedException('Credenciais inválidas');
    }

    const acesssToken = await this.jwtService.signAsync({ sub: user.id });
    return { acesssToken, expiresIn: TOKEN_TTL_SECONDS };
  }
}
