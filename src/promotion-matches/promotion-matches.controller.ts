import { Controller } from '@nestjs/common';
import { PromotionMatchesService } from './promotion-matches.service.js';

/** 승급전 추첨 HTTP 요청의 진입점을 한곳에 둔다. */
@Controller('promotion-matches')
export class PromotionMatchesController {
  constructor(
    private readonly promotionMatchesService: PromotionMatchesService,
  ) {}
}
