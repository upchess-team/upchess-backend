import { Controller } from '@nestjs/common';
import { MatchesService } from './matches.service.js';

/** 경기 HTTP 요청의 진입점을 한곳에 둔다. */
@Controller('matches')
export class MatchesController {
  constructor(private readonly matchesService: MatchesService) {}
}
