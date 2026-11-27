import { z } from 'zod';
import { playerNameSchema } from './player-name.schema.js';

/** 이름 변경이 계정 연결이나 티어 수정으로 이어지지 않도록 한다. */
export const renamePlayerSchema = z.strictObject({ name: playerNameSchema });

/** 선수명 변경의 검증된 입력 타입이다. */
export type RenamePlayerDto = z.infer<typeof renamePlayerSchema>;
