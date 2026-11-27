import {
  listMatchesSchema,
  matchListSchema,
  type ListMatchesDto,
  type MatchListDto,
} from './schemas/list-matches.schema.js';
import {
  matchIdSchema,
  updateResultSchema,
  type UpdateResultDto,
} from './schemas/update-result.schema.js';
import {
  Body,
  Controller,
  Get,
  Query,
  Patch,
  Param,
  HttpCode,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiOkResponse,
  ApiNoContentResponse,
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiConflictResponse,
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

  @Get()
  @UseGuards(AccessTokenGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: '회원이 경기 기록 조회',
    description:
      '경기일 내림차순으로 페이지당 10건을 반환합니다. page는 1부터 시작하고 hasMore가 true이면 다음 페이지를 조회합니다.',
  })
  @ApiOkResponse({ standardSchema: matchListSchema })
  @ApiUnauthorizedResponse({ description: '회원 로그인이 필요합니다.' })
  @ApiBadRequestResponse({
    description: '페이지는 1 이상 2147483647 이하의 정수입니다.',
  })
  list(
    @Query({ schema: listMatchesSchema }) query: ListMatchesDto,
  ): Promise<MatchListDto> {
    return this.matchesService.list(query.page);
  }

  @Patch(':id/result')
  @HttpCode(204)
  @UseGuards(AccessTokenGuard, AdminGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: '관리자가 일반 경기 결과 정정',
    description:
      '결과만 보냅니다. 204를 받으면 경기 목록과 랭킹을 다시 조회하세요.',
  })
  @ApiNoContentResponse({ description: '기존 경기 결과를 수정했습니다.' })
  @ApiNotFoundResponse({ description: '해당 ID의 일반 경기가 없습니다.' })
  @ApiBadRequestResponse({
    description: '경기 ID 또는 결과 입력이 잘못되었습니다.',
  })
  @ApiForbiddenResponse({ description: '관리자 권한이 필요합니다.' })
  @ApiUnauthorizedResponse({
    description: '유효한 회원 액세스 토큰이 필요합니다.',
  })
  updateResult(
    @Param('id', { schema: matchIdSchema }) id: string,
    @Body({ schema: updateResultSchema }) body: UpdateResultDto,
  ): Promise<void> {
    return this.matchesService.updateResult(id, body);
  }

  @Post()
  @UseGuards(AccessTokenGuard, AdminGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: '관리자가 일반 경기 한 판의 결과 입력',
    description:
      '한 판을 입력할 때 crypto.randomUUID()로 requestId를 한 번 생성해 백·흑 선수 ID, 경기 날짜(YYYY-MM-DD), 결과와 함께 보냅니다. 응답이 끊기면 같은 관리자 계정으로 같은 requestId와 본문을 재전송하세요. 같은 날 같은 두 선수의 다음 판에는 새 requestId를 사용하세요.',
  })
  @ApiCreatedResponse({
    standardSchema: recordedMatchSchema,
    description:
      '최초 저장과 재전송 모두 201과 최초 저장 당시의 경기 정보를 반환합니다. 현재 결과와 전적은 경기 목록과 랭킹에서 조회하세요.',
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
  @ApiConflictResponse({
    description: '이미 사용한 requestId의 입력 내용 또는 기록자가 다릅니다.',
  })
  record(
    @Body({ schema: recordMatchSchema }) body: RecordMatchDto,
    @CurrentUserId() userId: string,
  ): Promise<RecordedMatchDto> {
    return this.matchesService.record(body, userId);
  }
}
