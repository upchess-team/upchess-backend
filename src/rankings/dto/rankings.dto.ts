import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, Max, Min } from 'class-validator';

/** 페이지 번호의 기본값과 허용 범위를 API 계약과 일치시킨다. */
export class RankingsQueryDto {
  @ApiPropertyOptional({
    type: 'integer',
    default: 1,
    minimum: 1,
    maximum: Number.MAX_SAFE_INTEGER,
  })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(Number.MAX_SAFE_INTEGER)
  page = 1;
}

/** 목록에는 순위 계산 결과와 선수 식별에 필요한 정보만 노출한다. */
export class RankingItemDto {
  @ApiProperty({ example: 1 })
  rank!: number;

  @ApiProperty({
    type: 'integer',
    nullable: true,
    description:
      '직전 두 확정 순위의 차이입니다. 양수는 상승, 음수는 하락, 0은 유지, null은 비교 기록 없음입니다.',
  })
  rankChange!: number | null;

  @ApiProperty({ format: 'uuid' })
  playerId!: string;

  @ApiProperty({ example: '김민수' })
  name!: string;

  @ApiProperty({ example: 'GOLD_III' })
  tierCode!: string;

  @ApiProperty({ example: 2 })
  wins!: number;

  @ApiProperty({ example: 1 })
  draws!: number;

  @ApiProperty({ example: 0 })
  losses!: number;
}

/** 마지막 페이지를 판단할 수 있도록 전체 선수 수를 함께 반환한다. */
export class RankingsPageDto {
  @ApiProperty({ type: [RankingItemDto] })
  items!: RankingItemDto[];

  @ApiProperty({ example: 12 })
  total!: number;
}
