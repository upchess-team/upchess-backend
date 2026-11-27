import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { AccessTokenGuard, CurrentUserId } from '../auth/access-token.guard.js';
import { AdminGuard } from '../auth/admin.guard.js';
import { MatchesService } from './matches.service.js';
import {
  recordMatchSchema,
  recordedMatchSchema,
  type RecordMatchDto,
  type RecordedMatchDto,
} from './schemas/record-match.schema.js';

/** 경기 운영 요청을 인증된 기록자와 연결한다. */
@ApiTags('matches')
@Controller('matches')
export class MatchesController {
  constructor(private readonly matchesService: MatchesService) {}

  @Post()
  @UseGuards(AccessTokenGuard, AdminGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: '관리자가 일반 경기 한 판의 결과 입력',
    description:
      '백·흑 선수 ID와 경기 날짜(YYYY-MM-DD), 결과를 보냅니다. 저장 후 랭킹을 다시 조회하면 두 선수의 승·무·패에 반영됩니다.',
  })
  @ApiCreatedResponse({
    standardSchema: recordedMatchSchema,
    description: '경기와 기록자 ID를 반환합니다.',
  })
  @ApiBadRequestResponse({
    description: '입력 형식이 잘못되었거나 백과 흑이 같은 선수입니다.',
  })
  @ApiUnauthorizedResponse({
    description: '유효한 회원 액세스 토큰이 필요합니다.',
  })
  @ApiForbiddenResponse({ description: '관리자 권한이 필요합니다.' })
  @ApiNotFoundResponse({
    description: '지정한 선수 중 활성 선수로 조회할 수 없는 선수가 있습니다.',
  })
  record(
    @Body({ schema: recordMatchSchema }) body: RecordMatchDto,
    @CurrentUserId() userId: string,
  ): Promise<RecordedMatchDto> {
    return this.matchesService.record(body, userId);
  }
}
