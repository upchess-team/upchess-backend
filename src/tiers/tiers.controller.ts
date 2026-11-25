import { Controller } from '@nestjs/common';
import { TiersService } from './tiers.service.js';

/** 티어 HTTP 요청의 진입점을 한곳에 둔다. */
@Controller('tiers')
export class TiersController {
  constructor(private readonly tiersService: TiersService) {}
}
