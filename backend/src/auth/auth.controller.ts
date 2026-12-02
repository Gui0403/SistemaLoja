import { Body, Controller, Get, HttpCode, Post, Req } from '@nestjs/common';
import { SignInDTO, SignUpDTO } from './dtos/auth';
import { AuthService } from './auth.service';
import type { AuthenticatedRequest } from './authenticated-request';
import { Public } from './public.decorator';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post('signup')
  signup(@Body() body: SignUpDTO) {
    return this.authService.signup(body);
  }

  @Public()
  @Post('signin')
  @HttpCode(200)
  signin(@Body() body: SignInDTO) {
    return this.authService.signin(body);
  }

  @Get('me')
  me(@Req() request: AuthenticatedRequest) {
    return request.user;
  }
}
