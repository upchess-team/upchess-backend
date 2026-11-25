import { Column, Entity, PrimaryColumn } from 'typeorm';

/** 선수와 티어 변경 이력이 같은 티어 코드를 참조하도록 기준을 정의한다. */
@Entity('tiers')
export class Tier {
  @PrimaryColumn('text')
  code!: string;

  @Column('integer')
  weight!: number;

  @Column('text', { name: 'tier_group' })
  tierGroup!: string;

  @Column('boolean', { name: 'is_promotion_gate' })
  isPromotionGate!: boolean;
}
