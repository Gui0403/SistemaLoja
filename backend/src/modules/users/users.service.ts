import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../../prisma/prisma.service';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async findOne(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!user) {
      throw new NotFoundException('Usuário não encontrado');
    }

    return user;
  }

  async update(id: string, dto: UpdateUserDto) {
    await this.findOne(id);

    const { password, ...profile } = dto;
    if (password !== undefined && Buffer.byteLength(password, 'utf8') > 72) {
      throw new BadRequestException('A senha deve ter até 72 bytes');
    }
    const hashedPassword =
      password === undefined ? undefined : await bcrypt.hash(password, 10);

    return this.prisma.user.update({
      where: { id },
      data: { ...profile, password: hashedPassword },
      omit: { password: true },
    });
  }

  async remove(id: string) {
    await this.findOne(id);

    return this.prisma.user.delete({
      where: { id },
      omit: { password: true },
    });
  }
}
