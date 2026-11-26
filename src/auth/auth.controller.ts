import {
  Body,
  Controller,
  Header,
  HttpCode,
  HttpStatus,
  Post,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiOperation,
  ApiOkResponse,
  ApiUnauthorizedResponse,
  ApiTags,
} from '@nestjs/swagger';
import {
  loginSchema,
  loginResponseSchema,
  type LoginDto,
  type LoginResponseDto,
} from './schemas/login.schema.js';
import { AuthService } from './auth.service.js';
import {
  registerSchema,
  registeredUserSchema,
  type RegisterDto,
  type RegisteredUserDto,
} from './schemas/register.schema.js';

/** 이메일과 비밀번호를 사용하는 회원가입과 로그인 요청을 받는다. */
@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @Header('Cache-Control', 'no-store')
  @ApiOperation({ summary: '이메일과 비밀번호로 액세스 토큰 발급' })
  @ApiOkResponse({ standardSchema: loginResponseSchema })
  @ApiUnauthorizedResponse({
    description: '이메일 또는 비밀번호가 올바르지 않습니다.',
  })
  @ApiBadRequestResponse({ description: '로그인 입력값이 올바르지 않습니다.' })
  login(
    @Body({ schema: loginSchema }) body: LoginDto,
  ): Promise<LoginResponseDto> {
    return this.auth.login(body);
  }

  @Post('register')
  @ApiOperation({ summary: '이메일과 비밀번호로 회원가입' })
  @ApiCreatedResponse({ standardSchema: registeredUserSchema })
  @ApiConflictResponse({ description: '이미 사용 중인 이메일입니다.' })
  @ApiBadRequestResponse({ description: '가입 입력값이 올바르지 않습니다.' })
  register(
    @Body({ schema: registerSchema }) body: RegisterDto,
  ): Promise<RegisteredUserDto> {
    return this.auth.register(body);
  }
}
