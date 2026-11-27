import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Player } from './entities/player.entity.js';
import type {
  RegisteredPlayerDto,
  RegisterPlayerDto,
} from './schemas/register-player.schema.js';

/** 신규 선수가 첫 경기 전부터 활성 랭킹에 포함되도록 등록한다. */
@Injectable()
export class PlayersService {
  constructor(
    @InjectRepository(Player) private readonly players: Repository<Player>,
  ) {}

  async register({ name }: RegisterPlayerDto): Promise<RegisteredPlayerDto> {
    const initial = { name, tierCode: 'BRONZE_III', status: 'active' } as const;
    const { id } = await this.players.save({ ...initial, userId: null });
    return { id, ...initial };
  }
}
