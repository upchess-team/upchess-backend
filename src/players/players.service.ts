import type { PlayerListDto } from './schemas/list-players.schema.js';
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, Repository } from 'typeorm';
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

  listActive(): Promise<PlayerListDto> {
    return this.players.find({
      select: { id: true, name: true, tierCode: true },
      where: { status: 'active' },
      order: { name: 'ASC', id: 'ASC' },
    });
  }

  async hide(id: string) {
    // 선수 행과 외래 키를 남겨 상대 전적과 과거 확정 순위를 보존한다.
    const result = await this.players.softDelete({ id, deletedAt: IsNull() });
    if (!result.affected) throw new NotFoundException('선수가 없습니다.');
  }

  async rename(id: string, name: string) {
    const result = await this.players.update(
      { id, deletedAt: IsNull() },
      { name },
    );
    if (!result.affected) throw new NotFoundException('선수가 없습니다.');
  }

  async register({ name }: RegisterPlayerDto): Promise<RegisteredPlayerDto> {
    const initial = { name, tierCode: 'BRONZE_III', status: 'active' } as const;
    const { id } = await this.players.save({ ...initial, userId: null });
    return { id, ...initial };
  }
}
