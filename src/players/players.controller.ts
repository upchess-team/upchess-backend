import { Controller } from '@nestjs/common';
import { PlayersService } from './players.service.js';

/** 선수 HTTP 요청의 진입점을 한곳에 둔다. */
@Controller('players')
export class PlayersController {
  constructor(private readonly playersService: PlayersService) {}
}
