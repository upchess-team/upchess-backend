import {
  Body,
  Controller,
  Header,
  Headers,
  ForbiddenException,
  Res,
  HttpCode,
  HttpStatus,
  Post,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiCookieAuth,
  ApiForbiddenResponse,
  ApiNoContentResponse,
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
import { ConfigService } from '@nestjs/config';
import { parse } from 'cookie';
import type { Response } from 'express';
import { AuthService, sessionLifetimeMs } from './auth.service.js';
import {
  registerSchema,
  registeredUserSchema,
  type RegisterDto,
  type RegisteredUserDto,
} from './schemas/register.schema.js';

const refreshCookieHeaders = {
  'Set-Cookie': {
    description:
      '브라우저에 refresh_token을 30일간 저장합니다. Path=/api/auth, HttpOnly, SameSite=Strict이며 운영 환경에서는 Secure가 적용됩니다.',
    schema: { type: 'string' as const },
  },
};
const forbiddenOrigin = {
  description: '허용되지 않은 출처에서 보낸 요청입니다.',
};

/** 이메일과 비밀번호를 사용하는 회원가입과 로그인 요청을 받는다. */
@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    private readonly config: ConfigService,
  ) {}

  private cookieOptions() {
    return {
      path: '/api/auth',
      httpOnly: true,
      secure: this.config.get('NODE_ENV') === 'production',
      sameSite: 'strict' as const,
    };
  }

  private checkOrigin(origin: string | undefined, response: Response) {
    // 같은 사이트의 다른 서브도메인이 쿠키를 동반한 요청을 보내는 경우도 차단한다.
    if (
      origin &&
      origin !== this.config.getOrThrow('CORS_ORIGIN') &&
      response.req.headers['sec-fetch-site'] !== 'same-origin'
    ) {
      throw new ForbiddenException('허용되지 않은 요청 출처입니다.');
    }
  }

  private sendTokens(
    response: Response,
    tokens: { accessToken: string; refreshToken: string },
  ): LoginResponseDto {
    response.cookie('refresh_token', tokens.refreshToken, {
      ...this.cookieOptions(),
      maxAge: sessionLifetimeMs,
    });
    return { accessToken: tokens.accessToken };
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @Header('Cache-Control', 'no-store')
  @ApiOperation({ summary: '이메일과 비밀번호로 액세스 토큰 발급' })
  @ApiForbiddenResponse(forbiddenOrigin)
  @ApiOkResponse({
    description: '15분간 유효한 액세스 JWT를 반환하고 갱신 쿠키를 설정합니다.',
    headers: refreshCookieHeaders,
    standardSchema: loginResponseSchema,
  })
  @ApiUnauthorizedResponse({
    description: '이메일 또는 비밀번호가 올바르지 않습니다.',
  })
  @ApiBadRequestResponse({ description: '로그인 입력값이 올바르지 않습니다.' })
  async login(
    @Body({ schema: loginSchema }) body: LoginDto,
    @Headers('origin') origin: string | undefined,
    @Res({ passthrough: true }) response: Response,
  ): Promise<LoginResponseDto> {
    this.checkOrigin(origin, response);
    return this.sendTokens(response, await this.auth.login(body));
  }

  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @Header('Cache-Control', 'no-store')
  @ApiCookieAuth('refresh_token')
  @ApiOperation({ summary: '브라우저 세션을 30일 연장하고 토큰 교체' })
  @ApiForbiddenResponse(forbiddenOrigin)
  @ApiOkResponse({
    description:
      '새 액세스 JWT를 반환하고 이전 갱신 쿠키를 교체합니다. 세션 만료 시각은 이 시점부터 30일 뒤입니다.',
    headers: refreshCookieHeaders,
    standardSchema: loginResponseSchema,
  })
  @ApiUnauthorizedResponse({
    description: '세션이 만료되었거나 유효하지 않습니다.',
  })
  async refresh(
    @Headers('cookie') cookie: string | undefined,
    @Headers('origin') origin: string | undefined,
    @Res({ passthrough: true }) response: Response,
  ): Promise<LoginResponseDto> {
    this.checkOrigin(origin, response);
    const tokens = await this.auth.refresh(
      parse(cookie ?? '').refresh_token ?? '',
    );
    return this.sendTokens(response, tokens);
  }

  @Post('logout')
  @HttpCode(HttpStatus.NO_CONTENT)
  @Header('Cache-Control', 'no-store')
  @ApiCookieAuth('refresh_token')
  @ApiOperation({ summary: '현재 브라우저의 로그인 세션 종료' })
  @ApiForbiddenResponse(forbiddenOrigin)
  @ApiNoContentResponse({
    description:
      '응답 본문은 없습니다. 현재 브라우저의 갱신 세션이 종료되므로 프론트에 보관한 액세스 토큰도 삭제하세요. 이미 발급한 JWT는 만료 시각까지 유효합니다.',
    headers: {
      'Set-Cookie': {
        description: 'refresh_token 쿠키를 만료시킵니다.',
        schema: { type: 'string' },
      },
    },
  })
  async logout(
    @Headers('cookie') cookie: string | undefined,
    @Headers('origin') origin: string | undefined,
    @Res({ passthrough: true }) response: Response,
  ) {
    this.checkOrigin(origin, response);
    await this.auth.logout(parse(cookie ?? '').refresh_token ?? '');
    response.clearCookie('refresh_token', this.cookieOptions());
  }

  @Post('register')
  @ApiOperation({ summary: '이메일과 비밀번호로 회원가입' })
  @ApiCreatedResponse({
    description:
      '계정이 생성되었습니다. 로그인하려면 POST /api/auth/login을 호출하세요.',
    standardSchema: registeredUserSchema,
  })
  @ApiConflictResponse({ description: '이미 사용 중인 이메일입니다.' })
  @ApiBadRequestResponse({ description: '가입 입력값이 올바르지 않습니다.' })
  register(
    @Body({ schema: registerSchema }) body: RegisterDto,
  ): Promise<RegisteredUserDto> {
    return this.auth.register(body);
  }
}
