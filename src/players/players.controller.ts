import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { AccessTokenGuard } from '../auth/access-token.guard.js';
import { AdminGuard } from '../auth/admin.guard.js';
import { PlayersService } from './players.service.js';
import {
  registeredPlayerSchema,
  registerPlayerSchema,
  type RegisterPlayerDto,
  type RegisteredPlayerDto,
} from './schemas/register-player.schema.js';

/** 클럽 선수 등록 요청의 인증과 권한을 확인한다. */
@ApiTags('players')
@Controller('players')
export class PlayersController {
  constructor(private readonly playersService: PlayersService) {}

  @Post()
  @UseGuards(AccessTokenGuard, AdminGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: '관리자가 클럽 선수 등록',
    description:
      '회원 계정 연결 없이 이름만 입력합니다. 등록한 선수는 다음 랭킹 조회부터 전적 0으로 집계됩니다.',
  })
  @ApiCreatedResponse({
    standardSchema: registeredPlayerSchema,
    description: 'BRONZE_III 티어의 활성 선수로 등록되었습니다.',
  })
  @ApiBadRequestResponse({
    description:
      '앞뒤 공백을 제거한 뒤 한 글자 이상의 이름을 입력하세요. 추가 필드는 허용되지 않습니다.',
  })
  @ApiUnauthorizedResponse({
    description: '유효한 회원 액세스 토큰이 필요합니다.',
  })
  @ApiForbiddenResponse({ description: '관리자 권한이 필요합니다.' })
  register(
    @Body({ schema: registerPlayerSchema }) body: RegisterPlayerDto,
  ): Promise<RegisteredPlayerDto> {
    return this.playersService.register(body);
  }
}
