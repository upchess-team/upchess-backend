import { Controller, UseGuards, Get, Query } from '@nestjs/common';
import { RankingsAccessGuard } from './rankings-access.guard.js';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiUnauthorizedResponse,
  ApiSecurity,
  ApiForbiddenResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { RankingsPageDto, RankingsQueryDto } from './dto/rankings.dto.js';
import { RankingsService } from './rankings.service.js';

/** 회원에게 랭킹을 제공하고 공개 설정에 따라 비회원 조회를 허용한다. */
@ApiTags('rankings')
@Controller('rankings')
export class RankingsController {
  constructor(private readonly rankingsService: RankingsService) {}

  @Get()
  @UseGuards(RankingsAccessGuard)
  @ApiBearerAuth()
  @ApiSecurity({})
  @ApiUnauthorizedResponse({
    description: '비공개 랭킹을 조회할 때 유효한 액세스 토큰이 필요합니다.',
  })
  @ApiOperation({
    summary: '활성 선수의 현재 랭킹을 페이지당 10명씩 조회',
    description: '공개 설정이 꺼져 있으면 회원 액세스 토큰이 필요합니다.',
  })
  @ApiOkResponse({ type: RankingsPageDto })
  @ApiBadRequestResponse({ description: '페이지는 1 이상의 정수여야 합니다.' })
  @ApiForbiddenResponse({ description: '랭킹 공개가 설정되지 않았습니다.' })
  findPage(@Query() query: RankingsQueryDto): Promise<RankingsPageDto> {
    return this.rankingsService.findPage(query.page);
  }
}
