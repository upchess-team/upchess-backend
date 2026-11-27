import { z } from 'zod';
import {
  renamePlayerSchema,
  type RenamePlayerDto,
} from './schemas/rename-player.schema.js';
import {
  playerListSchema,
  type PlayerListDto,
} from './schemas/list-players.schema.js';
import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  HttpCode,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiOperation,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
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

  @Get()
  @UseGuards(AccessTokenGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: '회원이 활성 선수 목록 조회',
    description:
      '경기 입력 화면에서 백·흑 선수를 선택할 때 사용합니다. 이름이 같은 선수는 id로 구별합니다.',
  })
  @ApiOkResponse({
    standardSchema: playerListSchema,
    description: '이름순으로 정렬한 활성 선수 전체입니다.',
  })
  @ApiUnauthorizedResponse({ description: '회원 로그인이 필요합니다.' })
  list(): Promise<PlayerListDto> {
    return this.playersService.listActive();
  }

  @Delete(':id')
  @UseGuards(AccessTokenGuard, AdminGuard)
  @ApiBearerAuth()
  @HttpCode(204)
  @ApiOperation({
    summary: '관리자가 선수 숨김',
    description:
      '활성 선수 목록과 현재 랭킹에서 제외하고 대국 기록과 확정 순위는 보존합니다.',
  })
  @ApiNoContentResponse({ description: '선수를 숨겼습니다.' })
  @ApiNotFoundResponse({ description: '선수가 없거나 이미 숨겨졌습니다.' })
  @ApiForbiddenResponse({ description: '관리자 권한이 필요합니다.' })
  @ApiUnauthorizedResponse({ description: '회원 로그인이 필요합니다.' })
  hide(@Param('id', { schema: z.uuid() }) id: string) {
    return this.playersService.hide(id);
  }

  @Patch(':id')
  @UseGuards(AccessTokenGuard, AdminGuard)
  @ApiBearerAuth()
  @HttpCode(204)
  @ApiOperation({ summary: '관리자가 선수 이름 수정' })
  @ApiNoContentResponse({
    description: '새 이름은 선수 목록과 전적에 반영됩니다.',
  })
  @ApiBadRequestResponse({
    description: '선수 ID 또는 이름이 올바르지 않습니다.',
  })
  @ApiUnauthorizedResponse({ description: '회원 로그인이 필요합니다.' })
  @ApiForbiddenResponse({ description: '관리자 권한이 필요합니다.' })
  @ApiNotFoundResponse({ description: '선수가 없습니다.' })
  rename(
    @Param('id', { schema: z.uuid() }) id: string,
    @Body({ schema: renamePlayerSchema }) body: RenamePlayerDto,
  ) {
    return this.playersService.rename(id, body.name);
  }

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
