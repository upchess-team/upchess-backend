import { Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { z } from 'zod';
import { AccessTokenGuard, CurrentUserId } from '../auth/access-token.guard.js';
import { AdminGuard } from '../auth/admin.guard.js';
import {
  snapshotSchema,
  snapshotDetailSchema,
} from './schemas/snapshot.schema.js';
import { RankSnapshotsService } from './rank-snapshots.service.js';

/** 회원에게 확정 순위를 제공하고 일일 확정은 관리자에게 맡긴다. */
@Controller('rank-snapshots')
@ApiTags('rank-snapshots')
@ApiBearerAuth()
@ApiUnauthorizedResponse({ description: '회원 로그인이 필요합니다.' })
@UseGuards(AccessTokenGuard)
export class RankSnapshotsController {
  constructor(private readonly snapshots: RankSnapshotsService) {}

  @Get()
  @ApiOperation({ summary: '최신 날짜부터 확정 순위 목록 조회' })
  @ApiOkResponse({ standardSchema: z.array(snapshotSchema) })
  list() {
    return this.snapshots.list();
  }

  @Get(':id')
  @ApiOperation({ summary: '확정 당시 선수별 순번 조회' })
  @ApiNotFoundResponse({ description: '존재하지 않는 스냅샷입니다.' })
  @ApiOkResponse({ standardSchema: snapshotDetailSchema })
  detail(@Param('id', { schema: z.uuid() }) id: string) {
    return this.snapshots.detail(id);
  }

  @Post()
  @UseGuards(AdminGuard)
  @ApiOperation({
    summary: '관리자가 오늘의 전체 순위 확정',
    description:
      '한국 날짜 기준 하루 한 번입니다. 이후 경기 정정은 다음 확정 때 순위 변동에 반영됩니다.',
  })
  @ApiCreatedResponse({ standardSchema: snapshotSchema })
  @ApiForbiddenResponse({ description: '관리자 권한이 필요합니다.' })
  @ApiConflictResponse({ description: '오늘의 순위가 이미 확정되었습니다.' })
  confirm(@CurrentUserId() id: string) {
    return this.snapshots.confirm(id);
  }
}
