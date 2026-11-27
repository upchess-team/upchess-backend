import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiForbiddenResponse,
  ApiConflictResponse,
  ApiNotFoundResponse,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { z } from 'zod';
import { AccessTokenGuard, CurrentUserId } from '../auth/access-token.guard.js';
import { AdminGuard } from '../auth/admin.guard.js';
import { tierListSchema } from './schemas/list-tiers.schema.js';
import {
  changeTierSchema,
  tierHistorySchema,
  type ChangeTierDto,
} from './schemas/change-tier.schema.js';
import { TiersService } from './tiers.service.js';

/** 회원은 단계와 이력을 조회하고 관리자는 선수의 티어를 수동 조정한다. */
@Controller('tiers')
@ApiTags('tiers')
@ApiBearerAuth()
@ApiUnauthorizedResponse({ description: '회원 로그인이 필요합니다.' })
@UseGuards(AccessTokenGuard)
export class TiersController {
  constructor(private readonly tiers: TiersService) {}
  @Get()
  @ApiOperation({ summary: '낮은 단계부터 티어 목록 조회' })
  @ApiOkResponse({ standardSchema: tierListSchema })
  list() {
    return this.tiers.list();
  }

  @Get('players/:id/history')
  @ApiOperation({ summary: '선수의 티어 변경 이력 조회' })
  @ApiOkResponse({ standardSchema: z.array(tierHistorySchema) })
  history(@Param('id', { schema: z.uuid() }) id: string) {
    return this.tiers.history(id);
  }

  @Post('players/:id/history')
  @UseGuards(AdminGuard)
  @ApiOperation({
    summary: '관리자가 한 단계 수동 승급 또는 강등',
    description:
      '목표 티어 코드와 변경 사유를 보내면 현재 티어와 이력을 함께 저장합니다. 누적 전적은 보존됩니다.',
  })
  @ApiCreatedResponse({ standardSchema: tierHistorySchema })
  @ApiConflictResponse({
    description: '현재 단계에 인접한 티어만 지정할 수 있습니다.',
  })
  @ApiForbiddenResponse({ description: '관리자 권한이 필요합니다.' })
  @ApiNotFoundResponse({ description: '활성 선수 또는 목표 티어가 없습니다.' })
  change(
    @Param('id', { schema: z.uuid() }) id: string,
    @Body({ schema: changeTierSchema }) body: ChangeTierDto,
    @CurrentUserId() admin: string,
  ) {
    return this.tiers.change(id, body, admin);
  }
}
