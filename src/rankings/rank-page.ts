import type { RankingItemDto, RankingsPageDto } from './dto/rankings.dto.js';

/** DB에서 읽은 전적에 응답에서 숨길 정렬용 티어 가중치를 포함한다. */
export type PlayerScore = Omit<RankingItemDto, 'rank'> & { tierWeight: number };

const pageSize = 10;
const korean = new Intl.Collator('ko');

/** 전체 순위를 먼저 계산해 페이지가 바뀌어도 순번이 이어지게 한다. */
export function rankPage(
  players: PlayerScore[],
  page: number,
): RankingsPageDto {
  const sorted = players.toSorted(
    (a, b) =>
      b.tierWeight - a.tierWeight ||
      b.wins - a.wins ||
      b.draws - a.draws ||
      a.losses - b.losses ||
      korean.compare(a.name, b.name) ||
      a.playerId.localeCompare(b.playerId),
  );
  const start = (page - 1) * pageSize;
  const items = sorted.slice(start, start + pageSize).map((player, i) => ({
    rank: start + i + 1,
    playerId: player.playerId,
    name: player.name,
    tierCode: player.tierCode,
    wins: player.wins,
    draws: player.draws,
    losses: player.losses,
  }));
  return { items, total: players.length };
}
