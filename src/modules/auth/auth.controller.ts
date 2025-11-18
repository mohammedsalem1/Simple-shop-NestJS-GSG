import { Body, Controller, Get, Post, Req, UsePipes } from '@nestjs/common';
import { AuthService } from './auth.service';
import type{ LoginDto, RegisterDto, UserResponseDto } from './dto/auth.dto';
import type { Request } from 'express';
import { IsPublic } from 'src/decorators/public.decorator';
import { ZodValidationPipe } from 'src/pipes/zod-validation.pipes';
import { registerValidationSchema } from './utils/auth.validation.schema';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}
  @UsePipes(new ZodValidationPipe(registerValidationSchema))
  @IsPublic(true)
  @Post('register')
  register(@Body() registerDto: RegisterDto) {
    return this.authService.register(registerDto);
  }
  @Post('login')
  @IsPublic(true)

  login(@Body() loginDto: LoginDto): Promise<UserResponseDto> {
    return this.authService.login(loginDto);
  }
  // generate new token if user change anything
  @Get('validate')
  validate(@Req() request:Request):UserResponseDto {
    return this.authService.validate(request.user);
  }
}
