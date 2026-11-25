import { Controller } from '@nestjs/common';
import { RankSnapshotsService } from './rank-snapshots.service.js';

/** 순위 스냅샷 HTTP 요청의 진입점을 한곳에 둔다. */
@Controller('rank-snapshots')
export class RankSnapshotsController {
  constructor(private readonly rankSnapshotsService: RankSnapshotsService) {}
}
