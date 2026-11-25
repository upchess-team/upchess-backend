import { Controller, ForbiddenException, Get, Query } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  ApiBadRequestResponse,
  ApiForbiddenResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { RankingsPageDto, RankingsQueryDto } from './dto/rankings.dto.js';
import { RankingsService } from './rankings.service.js';

/** 랭킹 공개가 허용된 환경에서만 선수 이름과 전적을 제공한다. */
@ApiTags('rankings')
@Controller('rankings')
export class RankingsController {
  constructor(
    private readonly rankingsService: RankingsService,
    private readonly config: ConfigService,
  ) {}

  @Get()
  @ApiOperation({ summary: '활성 선수의 현재 랭킹을 페이지당 10명씩 조회' })
  @ApiOkResponse({ type: RankingsPageDto })
  @ApiBadRequestResponse({ description: '페이지는 1 이상의 정수여야 합니다.' })
  @ApiForbiddenResponse({ description: '랭킹 공개가 설정되지 않았습니다.' })
  findPage(@Query() query: RankingsQueryDto): Promise<RankingsPageDto> {
    // 비로그인 공개를 명시적으로 허용한 환경에서만 응답한다.
    if (this.config.get<string>('RANKINGS_PUBLIC') !== 'true') {
      throw new ForbiddenException('랭킹 공개가 설정되지 않았습니다.');
    }
    return this.rankingsService.findPage(query.page);
  }
}
