import { z } from 'zod';
import { AdminGuard } from '../auth/admin.guard.js';
import {
  drawSchema,
  pairingSchema,
  type DrawDto,
} from './schemas/draw.schema.js';
import { completeSchema, type CompleteDto } from './schemas/complete.schema.js';
import {
  Body,
  Controller,
  Get,
  HttpCode,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBadRequestResponse,
  ApiCreatedResponse,
  ApiConflictResponse,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { AccessTokenGuard, CurrentUserId } from '../auth/access-token.guard.js';
import { candidateListSchema } from './schemas/list-candidates.schema.js';
import { PromotionMatchesService } from './promotion-matches.service.js';

/** 회원에게 승급 대기 티어의 선수 목록을 제공한다. */
@Controller('promotion-matches')
@ApiTags('promotion-matches')
@ApiBearerAuth()
@UseGuards(AccessTokenGuard)
@ApiUnauthorizedResponse({ description: '회원 로그인이 필요합니다.' })
export class PromotionMatchesController {
  constructor(private readonly promotions: PromotionMatchesService) {}
  @Get('candidates')
  @ApiOperation({ summary: '높은 티어부터 승급 대기자 조회' })
  @ApiOkResponse({ standardSchema: candidateListSchema })
  candidates() {
    return this.promotions.candidates();
  }

  @Get()
  @ApiOperation({
    summary: '회원이 저장된 대진 조회',
    description:
      '최신 추첨순입니다. pending은 진행 중, completed는 결과 입력 완료, cancelled는 취소입니다. 완료된 대진의 matchId는 경기 기록 ID입니다.',
  })
  @ApiOkResponse({ standardSchema: z.array(pairingSchema) })
  list() {
    return this.promotions.list();
  }

  @Post()
  @UseGuards(AdminGuard)
  @ApiOperation({
    summary: '관리자가 승급전 추첨',
    description:
      '진행 중 대진이 없는 같은 승급 대기 티어 선수가 3명 이상일 때 2명을 무작위로 골라 저장합니다. A와 B는 추첨 순서입니다.',
  })
  @ApiCreatedResponse({ standardSchema: pairingSchema })
  @ApiConflictResponse({ description: '추첨 가능한 선수가 부족합니다.' })
  @ApiNotFoundResponse({ description: '승급 대기 티어가 아닙니다.' })
  @ApiBadRequestResponse({ description: '티어 코드를 입력하세요.' })
  @ApiForbiddenResponse({ description: '관리자 권한이 필요합니다.' })
  draw(@Body({ schema: drawSchema }) body: DrawDto) {
    return this.promotions.draw(body.tierCode);
  }

  @Post(':id/result')
  @HttpCode(200)
  @UseGuards(AdminGuard)
  @ApiOperation({
    summary: '관리자가 승급전 결과 입력',
    description:
      '실제 백 선수 ID, 날짜, 결과를 보냅니다. 승급전 한 판이 랭킹에 반영되고 티어는 수동으로 변경합니다.',
  })
  @ApiOkResponse({ standardSchema: pairingSchema })
  @ApiNotFoundResponse({ description: '대진이 없습니다.' })
  @ApiConflictResponse({ description: '완료되거나 취소된 대진입니다.' })
  @ApiBadRequestResponse({
    description: '입력값이 잘못되었거나 백 선수가 대진 참가자가 아닙니다.',
  })
  @ApiForbiddenResponse({ description: '관리자 권한이 필요합니다.' })
  complete(
    @Param('id', { schema: z.uuid() }) id: string,
    @Body({ schema: completeSchema }) body: CompleteDto,
    @CurrentUserId() admin: string,
  ) {
    return this.promotions.complete(id, body, admin);
  }

  @Post(':id/cancel')
  @HttpCode(200)
  @UseGuards(AdminGuard)
  @ApiOperation({
    summary: '관리자가 불참 대진 취소',
    description:
      '전적을 추가하지 않고 대진을 종료합니다. 여전히 대기 조건을 만족하는 선수는 다음 추첨에 참여합니다.',
  })
  @ApiOkResponse({ standardSchema: pairingSchema })
  @ApiNotFoundResponse({ description: '대진이 없습니다.' })
  @ApiConflictResponse({ description: '완료되거나 취소된 대진입니다.' })
  @ApiForbiddenResponse({ description: '관리자 권한이 필요합니다.' })
  cancel(@Param('id', { schema: z.uuid() }) id: string) {
    return this.promotions.cancel(id);
  }
}
