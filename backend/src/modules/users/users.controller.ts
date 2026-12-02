import {
  Body,
  Controller,
  Delete,
  ForbiddenException,
  Get,
  Param,
  Patch,
  Req,
} from '@nestjs/common';
import type { AuthenticatedRequest } from '../../auth/authenticated-request';
import { UsersService } from './users.service';
import { UpdateUserDto } from './dto/update-user.dto';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  async findAll(@Req() request: AuthenticatedRequest) {
    return [await this.usersService.findOne(request.user.id)];
  }

  @Get(':id')
  findOne(@Req() request: AuthenticatedRequest, @Param('id') id: string) {
    this.requireOwnAccount(request, id);
    return this.usersService.findOne(id);
  }

  @Patch(':id')
  update(
    @Req() request: AuthenticatedRequest,
    @Param('id') id: string,
    @Body() dto: UpdateUserDto,
  ) {
    this.requireOwnAccount(request, id);
    return this.usersService.update(id, dto);
  }

  @Delete(':id')
  remove(@Req() request: AuthenticatedRequest, @Param('id') id: string) {
    this.requireOwnAccount(request, id);
    return this.usersService.remove(id);
  }

  private requireOwnAccount(request: AuthenticatedRequest, id: string) {
    if (request.user.id !== id) {
      throw new ForbiddenException();
    }
  }
}
