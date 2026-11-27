import { expect, it } from 'vitest';
import { rankPage } from './rank-page.js';

it('티어, 승, 무, 패, 가나다순으로 순위를 매긴다', () => {
  const scores = [
    ['조민', 6, 30, 0, 0],
    ['박준', 7, 0, 0, 0],
    ['나연', 7, 1, 0, 0],
    ['다영', 7, 1, 1, 2],
    ['가영', 7, 1, 1, 1],
    ['나영', 7, 1, 1, 1],
  ] as const;
  const players = scores.map(([name, tierWeight, wins, draws, losses]) => ({
    playerId: name,
    name,
    tierCode: tierWeight === 7 ? 'GOLD_III' : 'SILVER_I',
    tierWeight,
    wins,
    draws,
    losses,
  }));
  expect(rankPage(players, 1).items.map((p) => p.name)).toEqual([
    '가영',
    '나영',
    '다영',
    '나연',
    '박준',
    '조민',
  ]);
});

it('동명이인까지 동률이면 ID로 정렬하고 페이지를 넘어도 전체 순위를 유지한다', () => {
  const players = Array.from({ length: 11 }, (_, i) => ({
    playerId: String(11 - i).padStart(2, '0'),
    name: '김준',
    tierCode: 'MASTER',
    tierWeight: 16,
    wins: 0,
    draws: 0,
    losses: 0,
  }));
  expect(rankPage(players, 2)).toMatchObject({
    total: 11,
    items: [{ rank: 11, playerId: '11' }],
  });
  expect(rankPage(players, 3)).toEqual({ total: 11, items: [] });
});

it('실시간 순위가 바뀌어도 변동 값은 직전 두 확정 순위의 차이를 유지한다', () => {
  const player = {
    playerId: 'a',
    name: '준',
    tierCode: 'MASTER',
    tierWeight: 16,
    wins: 0,
    draws: 0,
    losses: 0,
    rankChange: 3,
  };
  expect(rankPage([player], 1).items[0]).toMatchObject({
    rank: 1,
    rankChange: 3,
  });
});
