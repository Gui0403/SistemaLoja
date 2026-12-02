import { Body, Controller, Get, Param, Post, Req } from '@nestjs/common';
import type { AuthenticatedRequest } from '../../auth/authenticated-request';
import { SalesService } from './vendas.service';
import { CreateSaleDto } from './dto/create-venda.dto';

@Controller('sales')
export class SalesController {
  constructor(private readonly salesService: SalesService) {}

  @Post()
  create(@Body() dto: CreateSaleDto, @Req() request: AuthenticatedRequest) {
    return this.salesService.create({ ...dto, usuarioId: request.user.id });
  }

  @Get()
  findAll() {
    return this.salesService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.salesService.findOne(id);
  }
}
